create extension if not exists pgcrypto with schema extensions;

create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  service text not null check (service in ('medical', 'counselling', 'shelter', 'legal', 'police')),
  place text not null
);

create table public.stories (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  owner uuid references auth.users (id) on delete set null,
  language text not null default 'am' check (language in ('en', 'am')),
  priority text not null default 'routine' check (priority in ('urgent', 'high', 'routine')),
  contact jsonb not null default '{"mode":"none"}',
  closed boolean not null default false,
  sample boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.story_secrets (
  story_id uuid primary key references public.stories (id) on delete cascade,
  pin_hash text not null,
  failed_attempts int not null default 0,
  locked_until timestamptz
);

create table public.story_sections (
  story_id uuid not null references public.stories (id) on delete cascade,
  section text not null check (section in ('what', 'when', 'injuries', 'children', 'safety', 'needs', 'evidence')),
  body text not null default '',
  primary key (story_id, section)
);

create table public.grants (
  story_id uuid not null references public.stories (id) on delete cascade,
  service text not null check (service in ('medical', 'counselling', 'shelter', 'legal', 'police')),
  section text not null check (section in ('what', 'when', 'injuries', 'children', 'safety', 'needs', 'evidence')),
  primary key (story_id, service, section)
);

create table public.openings (
  story_id uuid not null references public.stories (id) on delete cascade,
  staff_id uuid not null references auth.users (id) on delete cascade,
  opened_at timestamptz not null default now(),
  primary key (story_id, staff_id)
);

create table public.access_log (
  id bigint generated always as identity primary key,
  story_id uuid not null references public.stories (id) on delete cascade,
  staff_id uuid references auth.users (id) on delete set null,
  staff_name text not null,
  service text not null,
  place text not null,
  sections text[] not null default '{}',
  reason text not null,
  at timestamptz not null default now()
);

create table public.access_requests (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories (id) on delete cascade,
  staff_id uuid references auth.users (id) on delete set null,
  staff_name text not null,
  service text not null,
  section text not null check (section in ('what', 'when', 'injuries', 'children', 'safety', 'needs', 'evidence')),
  reason text not null,
  status text not null default 'pending' check (status in ('pending', 'allowed', 'denied')),
  at timestamptz not null default now()
);

create table public.notes (
  id bigint generated always as identity primary key,
  story_id uuid not null references public.stories (id) on delete cascade,
  staff_id uuid references auth.users (id) on delete set null,
  staff_name text not null,
  service text not null,
  body text not null,
  at timestamptz not null default now()
);

create index on public.access_log (story_id, at desc);
create index on public.access_requests (story_id, at desc);
create index on public.notes (story_id, at desc);

create function public.my_service() returns text
language sql stable security definer set search_path = '' as $$
  select service from public.staff where user_id = auth.uid()
$$;

create function public.is_owner(p_story uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.stories where id = p_story and owner = auth.uid())
$$;

create function public.shared_with_me(p_story uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.grants g
    join public.stories s on s.id = g.story_id
    where g.story_id = p_story and not s.closed and g.service = public.my_service()
  )
$$;

create function public.opened_by_me(p_story uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.openings
    where story_id = p_story and staff_id = auth.uid() and opened_at > now() - interval '12 hours'
  )
$$;

alter table public.staff enable row level security;
alter table public.stories enable row level security;
alter table public.story_secrets enable row level security;
alter table public.story_sections enable row level security;
alter table public.grants enable row level security;
alter table public.openings enable row level security;
alter table public.access_log enable row level security;
alter table public.access_requests enable row level security;
alter table public.notes enable row level security;

create policy "staff read own row" on public.staff
  for select to authenticated using (user_id = auth.uid());

create policy "owner reads story" on public.stories
  for select to authenticated using (owner = auth.uid());

create policy "service reads shared story" on public.stories
  for select to authenticated using (public.shared_with_me(id));

create policy "owner reads sections" on public.story_sections
  for select to authenticated using (public.is_owner(story_id));

create policy "service reads granted sections after opening" on public.story_sections
  for select to authenticated using (
    public.shared_with_me(story_id)
    and public.opened_by_me(story_id)
    and exists (
      select 1 from public.grants g
      where g.story_id = story_sections.story_id
        and g.section = story_sections.section
        and g.service = public.my_service()
    )
  );

create policy "owner reads grants" on public.grants
  for select to authenticated using (public.is_owner(story_id));

create policy "service reads its grants" on public.grants
  for select to authenticated using (service = public.my_service() and public.shared_with_me(story_id));

create policy "staff reads own openings" on public.openings
  for select to authenticated using (staff_id = auth.uid());

create policy "owner reads access log" on public.access_log
  for select to authenticated using (public.is_owner(story_id));

create policy "staff reads own log rows" on public.access_log
  for select to authenticated using (staff_id = auth.uid());

create policy "owner reads requests" on public.access_requests
  for select to authenticated using (public.is_owner(story_id));

create policy "service reads its requests" on public.access_requests
  for select to authenticated using (service = public.my_service() and public.shared_with_me(story_id));

create policy "owner reads notes" on public.notes
  for select to authenticated using (public.is_owner(story_id));

create policy "service reads its notes" on public.notes
  for select to authenticated using (service = public.my_service() and public.shared_with_me(story_id));

create function public.create_story(
  p_code text,
  p_pin text,
  p_language text,
  p_priority text,
  p_contact jsonb,
  p_sections jsonb,
  p_access jsonb
) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  if p_pin !~ '^[0-9]{4}$' then
    raise exception 'PIN must be 4 digits';
  end if;

  insert into public.stories (code, owner, language, priority, contact)
  values (upper(p_code), auth.uid(), p_language, p_priority, coalesce(p_contact, '{"mode":"none"}'))
  returning id into v_id;

  insert into public.story_secrets (story_id, pin_hash)
  values (v_id, extensions.crypt(p_pin, extensions.gen_salt('bf')));

  insert into public.story_sections (story_id, section, body)
  select v_id, key, value from jsonb_each_text(coalesce(p_sections, '{}'));

  insert into public.grants (story_id, service, section)
  select v_id, a.key, jsonb_array_elements_text(a.value)
  from jsonb_each(coalesce(p_access, '{}')) a;

  return upper(p_code);
end;
$$;

create function public.set_access(p_code text, p_access jsonb, p_contact jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  select id into v_id from public.stories where code = upper(p_code) and owner = auth.uid();
  if v_id is null then
    raise exception 'not your story';
  end if;

  delete from public.grants where story_id = v_id;
  insert into public.grants (story_id, service, section)
  select v_id, a.key, jsonb_array_elements_text(a.value)
  from jsonb_each(coalesce(p_access, '{}')) a;

  update public.stories set contact = coalesce(p_contact, contact) where id = v_id;
end;
$$;

create function public.answer_request(p_request uuid, p_allow boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  r public.access_requests;
begin
  select q.* into r
  from public.access_requests q
  join public.stories s on s.id = q.story_id
  where q.id = p_request and s.owner = auth.uid();
  if r.id is null then
    raise exception 'not your request';
  end if;

  update public.access_requests
  set status = case when p_allow then 'allowed' else 'denied' end
  where id = r.id;

  if p_allow then
    insert into public.grants (story_id, service, section)
    values (r.story_id, r.service, r.section)
    on conflict do nothing;
  end if;
end;
$$;

create function public.close_story(p_code text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.stories set closed = true where code = upper(p_code) and owner = auth.uid();
  if not found then
    raise exception 'not your story';
  end if;
end;
$$;

create function public.log_opening(p_story uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me public.staff;
begin
  select * into me from public.staff where user_id = auth.uid();

  insert into public.access_log (story_id, staff_id, staff_name, service, place, sections, reason)
  values (
    p_story, me.user_id, me.name, me.service, me.place,
    coalesce((select array_agg(section) from public.grants where story_id = p_story and service = me.service), '{}'),
    p_reason
  );

  insert into public.openings (story_id, staff_id) values (p_story, me.user_id)
  on conflict (story_id, staff_id) do update set opened_at = now();
end;
$$;

revoke execute on function public.log_opening(uuid, text) from public, anon, authenticated;

create function public.open_story(p_code text, p_pin text, p_reason text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_story public.stories;
  v_secret public.story_secrets;
begin
  if public.my_service() is null then
    raise exception 'staff only';
  end if;

  select * into v_story from public.stories where code = upper(trim(p_code)) and not closed;
  if v_story.id is null then
    return null;
  end if;

  select * into v_secret from public.story_secrets where story_id = v_story.id;
  if v_secret.locked_until is not null and v_secret.locked_until > now() then
    return null;
  end if;

  if extensions.crypt(trim(p_pin), v_secret.pin_hash) <> v_secret.pin_hash then
    update public.story_secrets
    set failed_attempts = failed_attempts + 1,
        locked_until = case when failed_attempts + 1 >= 5 then now() + interval '15 minutes' else locked_until end
    where story_id = v_story.id;
    return null;
  end if;

  update public.story_secrets set failed_attempts = 0, locked_until = null where story_id = v_story.id;
  perform public.log_opening(v_story.id, coalesce(nullif(trim(p_reason), ''), 'No reason given'));
  return v_story.code;
end;
$$;

create function public.open_referral(p_code text, p_reason text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  select id into v_id from public.stories where code = upper(trim(p_code));
  if v_id is null or not public.shared_with_me(v_id) then
    return false;
  end if;
  perform public.log_opening(v_id, coalesce(nullif(trim(p_reason), ''), 'Referral follow-up'));
  return true;
end;
$$;

create function public.add_note(p_code text, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  me public.staff;
begin
  select * into me from public.staff where user_id = auth.uid();
  select id into v_id from public.stories where code = upper(trim(p_code));
  if me.user_id is null or v_id is null or not public.opened_by_me(v_id) or not public.shared_with_me(v_id) then
    raise exception 'open the story first';
  end if;
  insert into public.notes (story_id, staff_id, staff_name, service, body)
  values (v_id, me.user_id, me.name, me.service, left(trim(p_body), 1000));
end;
$$;

create function public.request_access(p_code text, p_section text, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  me public.staff;
begin
  select * into me from public.staff where user_id = auth.uid();
  select id into v_id from public.stories where code = upper(trim(p_code));
  if me.user_id is null or v_id is null or not public.opened_by_me(v_id) or not public.shared_with_me(v_id) then
    raise exception 'open the story first';
  end if;
  insert into public.access_requests (story_id, staff_id, staff_name, service, section, reason)
  values (v_id, me.user_id, me.name, me.service, p_section, left(trim(p_reason), 300));
end;
$$;

alter publication supabase_realtime add table public.stories, public.grants, public.access_log, public.access_requests, public.notes;
