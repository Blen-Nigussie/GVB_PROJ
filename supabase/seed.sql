do $$
declare
  u record;
begin
  for u in
    select * from (values
      ('11111111-1111-4111-8111-111111111111'::uuid, 'nurse@ehete.test', 'Nurse Meseret', 'medical', 'One-stop centre, Lideta'),
      ('22222222-2222-4222-8222-222222222222'::uuid, 'counsellor@ehete.test', 'Counsellor Hanna', 'counselling', '7711 helpline'),
      ('33333333-3333-4333-8333-333333333333'::uuid, 'lawyer@ehete.test', 'Lawyer Selam', 'legal', 'Legal aid office, Bole'),
      ('44444444-4444-4444-8444-444444444444'::uuid, 'shelter@ehete.test', 'Officer Tigist', 'shelter', 'Safe house, Addis Ababa')
    ) as t (id, email, name, service, place)
  loop
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email,
      extensions.crypt('Ehete-demo-2026', extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
    ) on conflict (id) do nothing;

    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (
      gen_random_uuid(), u.id, u.id::text,
      jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
      'email', now(), now(), now()
    ) on conflict do nothing;

    insert into public.staff (user_id, name, service, place)
    values (u.id, u.name, u.service, u.place)
    on conflict (user_id) do nothing;
  end loop;
end;
$$;

do $$
declare
  v_id uuid;
begin
  insert into public.stories (code, language, priority, contact, sample, created_at)
  values ('M-9HTA', 'en', 'high', '{"mode":"none"}', true, now() - interval '14 hours')
  returning id into v_id;
  insert into public.story_secrets (story_id, pin_hash) values (v_id, extensions.crypt('2731', extensions.gen_salt('bf')));
  insert into public.story_sections (story_id, section, body) values
    (v_id, 'what', 'Ex-partner shares my private photos in a Telegram group and asks for money to stop.'),
    (v_id, 'when', 'Since last month'),
    (v_id, 'safety', 'Safe at home'),
    (v_id, 'needs', 'Photos removed, legal advice'),
    (v_id, 'evidence', '12 screenshots, locked');
  insert into public.grants (story_id, service, section) values
    (v_id, 'counselling', 'what'), (v_id, 'counselling', 'when'), (v_id, 'counselling', 'needs'),
    (v_id, 'legal', 'what'), (v_id, 'legal', 'when'), (v_id, 'legal', 'needs'), (v_id, 'legal', 'evidence');

  insert into public.stories (code, language, priority, contact, sample, created_at)
  values ('M-2C7D', 'am', 'routine', '{"mode":"call","time":"morning","cover":"school"}', true, now() - interval '30 hours')
  returning id into v_id;
  insert into public.story_secrets (story_id, pin_hash) values (v_id, extensions.crypt('5180', extensions.gen_salt('bf')));
  insert into public.story_sections (story_id, section, body) values
    (v_id, 'what', 'ባሌ ገንዘቤን ይቆጣጠራል፤ ከጓደኞቼ ጋር እንዳልገናኝ ይከለክለኛል። (He controls my money and stops me seeing friends.)'),
    (v_id, 'when', 'For two years'),
    (v_id, 'children', 'One child, 3 years old'),
    (v_id, 'safety', 'Safe right now'),
    (v_id, 'needs', 'A woman counsellor to talk to');
  insert into public.grants (story_id, service, section) values
    (v_id, 'counselling', 'what'), (v_id, 'counselling', 'when'), (v_id, 'counselling', 'children'),
    (v_id, 'counselling', 'safety'), (v_id, 'counselling', 'needs');
end;
$$;
