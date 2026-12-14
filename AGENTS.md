# Welcome to Hinjewadi

These instructions apply to the entire repository.

## Project and audience

[Welcome to Hinjewadi](https://welcome-to-hinjewadi.vercel.app/) is an unofficial,
satirical guide for engineers, freshers and IT professionals moving to Hinjewadi,
Pune. Pair friendly Hinglish humour with useful relocation tips. Keep fictional
stories and satire clearly labelled. Verify changing local details and avoid
presenting jokes as official civic or medical guidance.

## Permanent development rules

- Preserve working functionality, saved user progress and the current visual identity.
- Prioritize mobile responsiveness. Check narrow screens before desktop layouts.
- Keep changes focused. Reuse existing components, CSS and browser APIs. Avoid
  unnecessary dependencies and explain any new dependency.
- Never expose secrets or API keys in code, logs, browser storage, assets or Git.
  Treat all client code and Vite `VITE_*` values as public. Keep private
  credentials outside the frontend, even when using ignored environment files.
- Run `npm run build` after every change, including documentation changes.
- Never commit, push or deploy without the owner's explicit approval for that
  action. A push may trigger a Vercel deployment. Check the integration first.
- Explain important changes, technical decisions, verification results and
  remaining issues when handing work back to the owner.

## Stack and project structure

This is a client-rendered, single-page React 18 app using JavaScript, JSX,
ES modules, npm and Vite 6. Navigation uses hash links. There is no application
server in this repo, router or shared state library. Supabase hosts the poll database.

| Path | Responsibility |
| --- | --- |
| `index.html` | Root element, module entry, Google Fonts, canonical URL, theme and social metadata |
| `src/main.jsx` | Imports global CSS and mounts `App` with React DOM's `createRoot` and `StrictMode` |
| `src/App.jsx` | Page composition, content arrays, function components, interaction logic, browser storage and Vercel Analytics |
| `src/lib/supabase.js`, `src/lib/useCommunityPoll.js` | Shared Supabase JS client, anonymous sessions, poll RPCs and Realtime lifecycle |
| `supabase/migrations/` | Versioned PostgreSQL schema, RLS, grants, triggers, functions and publication |
| `src/styles.css` | Global styles, custom properties, CSS skyline, animations and responsive overrides |
| `public/` | Root assets including `favicon.svg`, 1200 × 630 `og-image.png`, `robots.txt` and `sitemap.xml` |
| `package.json`, `package-lock.json` | Scripts, dependencies and locked npm versions |
| `README.md`, `CONTRIBUTING.md`, `LICENSE` | Setup and hosting notes, contribution process and MIT license |

Use `lucide-react` for interface icons and `@vercel/analytics/react` for the
existing `<Analytics />` mount. `@vitejs/plugin-react` is a dev dependency.
There is no checked-in Vite config that explicitly registers it.

Keep the canonical link, Open Graph URL, social image URLs and crawl files
aligned with `https://welcome-to-hinjewadi.vercel.app/`. List only the root
page in the sitemap while the site uses same-page hash links. Reference the
sitemap from `robots.txt` and preserve both social image descriptions.

## Features and state

- `DisclaimerModal` opens until either dismissal button sets
  `sessionStorage['hinjewadi-entered']` to `yes` for the tab session.
- `Header` provides sticky navigation, a collapsible menu and a GitHub link.
  Preserve `#top`, `#rules`, `#quiz`, `#poll` and `#kit` across layout changes.
- `Hero` and the introduction lead into nine `RuleCard` entries with risk
  badges and practical tips. Keep the heading count derived from `rules.length`.
- `Quiz` keeps answers in memory, requires a selection to advance, shows
  progress and a score out of 100, and supports retakes. Question counts,
  the final button label, score multiplier and result thresholds assume five
  questions. Review them together if changing the question set.
- `Poll` ranks six shared options and supports undo. Keep IDs and labels in
  sync with the migration. Never import or fall back to old device votes.
- `Kit` tracks nine items, completion progress and reset. `Stories` displays
  three fictional accounts. The closing section and footer link back to the top.

Preserve checklist wording and storage. Leave legacy poll keys untouched.

| Key | Value |
| --- | --- |
| `hinjewadi-votes`, `hinjewadi-my-vote` | Retired device counts and selection, ignored |
| `hinjewadi-kit` | JSON array of checked item labels, removed on reset |

## Supabase poll

Follow the README dashboard and verification steps. In a fresh Supabase test
project enable anonymous sign-ins under Authentication, run
`supabase/migrations/20261214000000_community_poll.sql` once in SQL Editor and
verify only `poll_options` of the two tables is in `supabase_realtime`.
Never run production migrations without explicit approval. Use new migrations
for changes to an applied schema.

Copy `.env.example` to ignored `.env.local`. Set `VITE_SUPABASE_URL` and
`VITE_SUPABASE_PUBLISHABLE_KEY` with the public project URL and publishable
key only. Configure the same names per Vercel environment before an approved
build. Isolate Preview from Production. Never expose privileged credentials.

Use the SDK for persistent sessions and sign in anonymously only on first vote.
Read `poll_results` for counts and the caller's selection. Reconcile after
Realtime joins and changes. Clean up subscriptions. Keep RLS and grants locked
down, vote rows private and counts trigger-managed. Only anonymous authenticated
callers may cast or undo via validated RPCs using auth.uid(). Keep definer search
paths empty. One vote per account cannot enforce one per human. Before launch,
integrate CAPTCHA tokens and enable Auth bot protection, configure signup limits,
throttle writes server-side and monitor abuse. See README for outstanding work.

## Design and coding conventions

- Retain the dark editorial layout, orange H. mark, illustrated skyline,
  bordered cards, emoji, compact labels and subtle motion. Reuse `:root`
  variables, especially `--bg` (`#101114`) and `--orange` (`#ff6b35`).
- Use Space Grotesk for headings, DM Sans for body copy and DM Mono for
  labels. Reuse `SectionLabel`, `.section-wrap` and `.btn` variants.
- Respect the CSS cascade. The final header overrides switch to the menu at
  1080px. Rules drop from three columns to two at 1050px and one at 390px.
  At 720px the header shrinks and quiz, poll, kit and stories stack.
- Use PascalCase function components, camelCase state and handlers, single
  quotes for JS strings, two-space indentation and kebab-case CSS classes.
  Keep diffs small in the densely formatted JSX and CSS.
- Keep repeated content in arrays and render with stable keys. Keep state
  local with hooks, update it immutably and derive totals from current data.
  Reuse `readStore` for JSON reads with fallbacks.
- Use links for navigation, buttons for actions and labelled native inputs.
  Keep controls keyboard accessible and touch friendly.

## Development, testing and deployment

Start with `git status --short --branch` and preserve unrelated edits. Follow
the fork, feature branch and pull request workflow in `CONTRIBUTING.md` for
contributions, subject to the approval rules above.

Run these commands from the repository root with Node.js and npm.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install locked dependencies in a fresh checkout |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Produce the required production build in `dist/` |
| `npm run preview` | Serve the latest production build locally |

There are no configured test or lint scripts. For UI changes, smoke-test the
production preview in a fresh browser session.

1. Check narrow phones, tablet and desktop widths around the breakpoints.
   Look for overflow, clipped headings, obscured anchors and unreachable controls.
2. Dismiss the modal and reload in the same tab. Check menu opening, link
   selection, menu closing and back-to-top navigation.
3. Complete the quiz, verify scoring and retake it. With the current data,
   selecting the second answer each time should yield 100/100.
4. Run the README two-session and permission checks on a configured test
   project. Without configuration verify the unavailable state. Toggle kit
   items, reload, complete the list and reset. Check for console errors.

For SEO changes, verify the built metadata and all four root assets in
`dist/`. Check that the rules heading matches the rendered card count.

With Vite 6 and `@vercel/analytics` 2.0.1, Rollup warns that it ignores
`"use client"` in the React entry point. The whole app already runs on the
client. Leave warnings visible and verify that the production bundle requests
`/_vercel/insights/script.js`. Vite preview does not host Vercel's endpoint.

Review the final diff and status. Keep generated `dist/` and `node_modules/`
out of version control. The README specifies Vercel's Vite preset, build
command `npm run build` and output directory `dist`. No `vercel.json` or CI
workflow is tracked. Confirm project settings before an approved release.
After deployment, verify the live page, static assets and interactions.
