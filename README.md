# Welcome to Hinjewadi

A satirical, responsive React website: an unofficial survival guide for people moving to Hinjewadi, Pune.

## Features
- Responsive dark editorial landing page
- First-visit disclaimer modal
- Nine humorous survival rules, including a health and healthcare-prep reminder
- Interactive 5-question survival quiz with score
- Shared community poll with anonymous voting, undo and live Supabase results
- Survival kit checklist saved locally
- Mobile navigation and responsive layouts

## Run locally
```bash
npm install
npm run dev
```

## Build for production
```bash
npm run build
npm run preview
```

## Deploy
Import this folder/repository into Vercel. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.

## Community poll setup

The rest of the guide works without Supabase. The poll shows an unavailable message until configured.

### Supabase dashboard

Keep **Data API** on, **Grant API access to new tables automatically** off and **Enable RLS on new tables automatically** on. The migration explicitly enables RLS and grants access. No manual grants or extra policies are needed. The absence of policies on `poll_votes` is intentional. Never add a read policy for voter rows.

1. Create a **test project** at [Supabase](https://supabase.com/dashboard). Save the database password in a password manager. The app never needs it.
2. Open **Authentication → Sign In / Providers**. Enable **Allow anonymous sign-ins** and save. A visitor gets a persistent anonymous session only when first voting. Reading results requires no account.
3. Open **SQL Editor → New query**. Copy the entire [migration](supabase/migrations/20261214000000_community_poll.sql), check the project name and run it once on the empty test project. It expects Supabase Auth, the standard API roles and the default Realtime publication. If using an existing migration pipeline, apply the same file through that pipeline instead of also pasting it. Get explicit approval before any production migration.
4. In **Table Editor**, verify six rows with zero counts in `poll_options` and no rows in `poll_votes`. Both tables must have RLS enabled. Leave the public schema available through the Data API for the poll functions.
5. In **Database → Publications → supabase_realtime**, confirm `poll_options` is enabled and **leave poll_votes disabled**. The migration adds the options table. The client listens for [Postgres Changes](https://supabase.com/docs/guides/realtime/postgres-changes) updates. No custom broadcast channel setup is needed.
6. Use **Connect** for the project URL and **Settings → API Keys** for the [publishable key](https://supabase.com/docs/guides/api/api-keys) beginning with `sb_publishable_`. Copy `.env.example` to `.env.local` in the repository root. Replace the two placeholders with your project URL in `VITE_SUPABASE_URL` and publishable key in `VITE_SUPABASE_PUBLISHABLE_KEY`. Restart Vite or rebuild the preview. All Vite client values are public. Never put a database password, service role key or secret key here.
7. Complete the checks below before connecting a production project.

### How voting works

The Supabase JS client restores the browser session. The public `poll_results()` RPC returns six counts and a selected flag per option for the caller. The UI computes totals, percentages and ranking. It refreshes after changes, subscription joins, focus and reconnect, with a periodic reconciliation while visible. The live indicator requires a subscribed channel and valid results.

Anonymous sign-ins receive the authenticated role. Only that role can call `cast_poll_vote(p_option)` and `undo_poll_vote()`, which verify the anonymous JWT claim and use the caller's ID. The voter primary key makes repeated casts harmless until undo. A trigger adjusts counts in the same transaction. Deleting an Auth user also removes their vote. Browser roles can read option totals and cannot access vote rows or write tables. Definer functions use an empty search path and explicit grants. Leave historical device votes untouched. The checklist still uses local storage.

### Before public launch

- [Anonymous sign-in](https://supabase.com/docs/guides/auth/auth-anonymous) limits voting to one active vote per account. Clearing site data or using a different profile can create another account and lose undo access. This does **not** guarantee one vote per person.
- Integrate [CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha) such as Turnstile in the voting flow and pass a fresh token via `signInAnonymously({ options: { captchaToken } })`. Configure the provider secret only in Supabase Auth bot protection. This client does not yet collect tokens. Enabling enforcement alone will block new voters.
- Review **Authentication → Rate Limits** for anonymous sign-ins. Add server-enforced throttling for vote/undo churn separately, including direct RPC traffic. Monitor signup spikes, database size and Realtime usage. Review retention before removing anonymous users because their votes cascade. UI click locks only prevent accidental repeats.
- In Vercel **Project → Settings → Environment Variables**, add both public variables above, using test values for Preview and the approved production project for Production. Values are embedded at build time. An approved new build/deployment is required after changes. Keep the existing Vite preset, `npm run build` and `dist`.

### Verification on the test project

1. Open a normal browser and an independent private window. Confirm zero total, six 0% rows, no Auth users created on load and a live indicator in both.
2. Rapidly click an option in A. Expect one vote, 100%, disabled choices and undo only in A. B should update without reloading. Refresh A and confirm its selection survives.
3. Vote for a different option in B. Expect two votes and 50% each in both. Undo in A, verify B remains selected with 100%, then undo in B to return to zero.
4. Verify permissions in SQL Editor using each statement below **separately** with its role switch in the same transaction. Each should fail with permission denied. A normal editor session runs as an administrator and bypasses RLS.

```sql
begin; set local role anon; select public.cast_poll_vote('water'); rollback;
begin; set local role authenticated; select * from public.poll_votes; rollback;
begin; set local role authenticated; delete from public.poll_votes; rollback;
begin; set local role authenticated; update public.poll_options set vote_count = 1; rollback;
```

5. Inspect Realtime frames for option data only. Take A offline, vote in B, restore A and verify recovery and the latest count. Block the results RPC and reload to check unavailable and Retry. Unblock and retry. Block the cast or undo RPC to confirm an error and no invented result.
6. Check 320px, 390px, tablet and desktop widths. Use Tab and Enter to vote and undo. Check wrapping, focus, totals and checklist persistence across reloads.

## Notes
Hinjewadi jokes are satire, not official civic or medical information. The health rule is a reminder to check food and water hygiene and identify nearby care—not a claim that residents will get sick a set number of times. Verify current transport and local service details independently.
