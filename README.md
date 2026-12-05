
# Ehete (እህቴ) + Tell It Once

BRUH-Enat 2026 · Track 01: Reporting GBV and accessing support.

**Ehete** ("my sister") is an AI big sister hidden inside an ordinary app. Each girl chooses what the app looks like, and each disguise is a real, working app:

| Disguise | Good for | Secret that opens Ehete | Silent SOS looks like |
| --- | --- | --- | --- |
| 💰 Equb book | Women in savings groups | Type the secret amount in **Add payment** | "Remind members" |
| ✅ To-do list | Students | Add a task with the secret word | "Share list" |
| 📝 Notes | Anyone | Type the secret word in search | "Back up" |
| 💱 Currency converter | Traders, workers | Convert the secret amount | "Rate alert" |
| 📅 Calendar | Anyone | Tap the secret date 3 times quickly | "Share my day" |

She chooses the disguise and her own secret when she first opens the app. She can change both later, but only from inside Ehete. after she opens it, the private space lets her:

- talk to Ehete by voice or text, in Amharic or English
- save money nobody knows about in a "Freedom Fund"
- send a "silent SOS" that looks like a normal action of the disguise
- "share her story once": she tells Ehete one time, chooses who can read each part, and shows a "secret code" to the nurse, counsellor or lawyer, so she never has to repeat it

Services such as clinics, helplines, legal aid and shelters use the "service portal". They see only what she shared with them. She sees every time someone reads her story.

> All data in this prototype is synthetic.

## Run it

```bash
npm install
npm run dev
```

| Page | URL |
| --- | --- |
| Survivor app (phone) | http://localhost:5173/ |
| Service portal | http://localhost:5173/portal.html |

Other commands: `npm run typecheck`, `npm run build`, `npm run preview`.

## Backend: local demo or Supabase

The app chooses its backend by itself:

| `.env` | Backend | Portal sign-in |
| --- | --- | --- |
| No Supabase keys | Local demo: data in the browser, synced between tabs | Staff switcher |
| `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set | Supabase: real database, live updates | Email and password |

### Connect a hosted Supabase project
1. Create a project at supabase.com.
2. **Authentication → Sign In / Providers:** turn on **Allow anonymous sign-ins**. Survivors never create an account.
3. **SQL Editor:** run `supabase/migrations/20261205000000_tell_it_once.sql`, then `supabase/seed.sql`.
4. Copy `.env.example` to `.env` and fill in the project URL and the anon (public) key from **Project Settings → API**.
5. Restart `npm run dev`. The portal header now says **live**.

### Or run Supabase locally (needs Docker Desktop running)
```bash
npm run db:start
npm run db:reset
```
`db:start` prints a local URL and anon key; put them in `.env`.

### Demo staff accounts (seed data, synthetic)
| Email | Service |
| --- | --- |
| nurse@ehete.test | Medical |
| counsellor@ehete.test | Counselling |
| lawyer@ehete.test | Legal |
| shelter@ehete.test | Shelter |

The password for all four is `Ehete-demo-2026`. Change it before any real use.

The sample stories are `M-9HTA` (PIN `2731`) and `M-2C7D` (PIN `5180`).

### What lives where
| On her phone only | In Supabase |
| --- | --- |
| Chat, locked notes, Freedom Fund, disguise and secret, her code and PIN | Only the story parts she chose to share, who may read them, the access log, requests and helper messages |

### How the database protects her
- **Row Level Security:** a service can read only the sections she ticked for it, and only after a logged opening. The rule is enforced by the database, not only by the screens.
- **PIN storage:** the PIN is stored as a bcrypt hash. After 5 wrong PINs, the story locks for 15 minutes.
- **Server-side writes:** every write (create, share, open, note, request, allow) goes through a server function that checks who is calling.
- **Survivor accounts:** survivors sign in anonymously, with no name, email or phone number.

## Demo script (3 minutes)

1. **Choose a disguise.** Open the survivor app. On first run it asks how the app should look. Pick **To-do list** and keep the secret word **sunflower**. The app now looks like a student's task list.
2. **Open Ehete.** Type **sunflower** in "Add a task" and press **Add**. Ehete opens. Any other task is added as a normal task.
3. **Talk.** Switch to አማ. Type or speak, for example *"ባሌ ትናንት ማታ መታኝ። አፍራለሁ"* ("my husband hit me last night, I am ashamed").
   - Ehete answers the shame first: "it is not your fault".
   - It then gives medical advice.
   - Tap **Why I said this** to see which words it matched.
   - Tap 🔊 to hear the answer.
4. **Tell it once.**
   - Ehete shows three simple steps. Tap **Yes, let's do it**. Ehete has filled in the parts of her story; edit anything you like.
   - Tick who can read what. Police start with nothing ticked.
   - Choose a contact preference and a cover story, then tap **Get my secret code**. You get a QR code, a code and a PIN.
5. **The service side.** Open the portal in a second tab, signed in as Nurse Meseret.
   - Type the code, the PIN and a reason. The nurse sees only the medical parts, plus an AI summary of them.
   - Tap **Ask her** on a locked part.
6. **Back on the phone**, open **My secret code**:
   - "Nurse Meseret read it" appears under **Who read my story**, live.
   - The request appears; she taps **Allow** or **No**.
7. **Quick exit.** Press **Exit**, or **Esc**, or switch tabs. The to-do list is back and the chat is wiped.
8. **Silent SOS.** On the to-do list, tap **Share list**, then **Send**.
9. **Change the disguise.** Open Ehete again, tap **⚙ Settings**, and choose **Calendar** with date **25**. Press **Exit**: the app is now a calendar, and the browser tab title changes to match. Tap **25** three times to open Ehete.

## Project structure

```
index.html            survivor app entry (tab title follows the disguise)
portal.html           service portal entry
supabase/
  migrations/         tables, Row Level Security, server functions
  seed.sql            demo staff accounts and sample stories
  config.toml         local Supabase settings (anonymous sign-in on)
src/
  shared/             used by both apps
    types.ts          Passport, AccessMatrix, StaffMember ...
    catalog.ts        sections, services, helplines (en + am)
    lib/              ids, formatting, Amharic spelling normaliser
    ai/
      triage.ts       understands what she says (categories, urgency, replies)
      storyDraft.ts   chat -> story draft, suggested access
      summary.ts      staff summary from visible sections only
    api/
      backend.ts      the Backend interface every page uses
      index.ts        picks Supabase if .env has keys, else the local demo
      mockBackend.ts  local demo backend (localStorage, syncs across tabs)
      supabaseBackend.ts  real backend (Supabase, live updates)
      live.ts         React hooks that reload on every change
    styles/           tokens.css, base.css
  app/                survivor app
    App.tsx           routes (MemoryRouter: nothing in the address bar)
    store.tsx         app state
    i18n.ts           every word, English + Amharic
    config.ts         QR lifetime, calendar tap rules
    hooks/useSpeech.ts  speech-to-text + text-to-speech
    components/       header with Exit, quick exit, language toggle, guard, disguise picker
    disguises/
      registry.ts     the 5 disguises: name, colour, secret type, SOS wording
      useDisguise.ts  current disguise + unlock check
      DisguiseHome.tsx  shows the chosen disguise (or first-run setup)
      DisguiseFrame.tsx, SosButton.tsx, SosDone.tsx, Keypad.tsx, TabDisguise.tsx
      equb/ todo/ notes/ currency/ calendar/   one working app each
    pages/setup/      first-run: choose disguise and secret
    pages/ehete/      Chat, Story, Share, MyCode, Fund, Help, Settings
    styles/app.css
  portal/             service portal
    App.tsx           routes (HashRouter)
    session.tsx       signed-in staff, logged openings
    staff.ts          synthetic staff accounts
    pages/            OpenPassport, Inbox, CaseView
    styles/portal.css
```

## Safety and privacy by design

| Risk | What the app does |
| --- | --- |
| Someone checks her phone | The app looks like the disguise she chose. The tab title and colours follow the disguise, and the address bar never changes. |
| Someone learns "Ehete hides in an equb app" | There are 5 disguises and each girl sets her own secret, so there is no single thing to look for. The settings live only inside Ehete. |
| Someone walks in | Exit, Esc, or leaving the app locks it and wipes the chat and drafts. |
| Services see too much | Each service sees only the sections she ticked. The AI summary is built from those sections only. |
| Reading her story without her knowing | Every opening needs a logged reason, and the log is shown to her live. More access needs her approval. |
| Old QR codes | The QR expires after 10 minutes, and she can stop sharing at any time. |
| A call outs her | Each service sees her contact preference and the cover story to use ("say you are from the school"). |
| AI makes mistakes | Every rule-based reply is written in advance and shows "why". She confirms voice text before it is sent. Ehete suggests; she decides. |
| Shame | Ehete answers shame first ("this is not your fault"). |

## What is mocked, and the production path

| Prototype | Production |
| --- | --- |
| Supabase (or the local demo backend) with Row Level Security | Self-hosted Supabase on an Ethiopian server. Story sections are also encrypted on the phone, so each service can decrypt only its own sections. |
| Rule-based triage, using keywords and Amharic normalisation | A classifier fine-tuned on Amharic (for example EthioLLM), with the same `detect` interface and reviewed by GBV experts |
| Template summary | A language model summarises and translates the visible sections only |
| Browser speech (am-ET) | The Meta MMS speech server, `mela/speech_server.py` |
| Silent SOS shows a demo note | A coded SMS to a trusted contact, which works offline |
| Staff switcher | Real staff logins |
| English and Amharic | Afaan Oromoo and Tigrinya: add one object in `i18n.ts` |
| Web app | Android app with a USSD fallback (`*7711#`) for feature phones |
