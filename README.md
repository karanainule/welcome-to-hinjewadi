# Welcome to Hinjewadi

A satirical, responsive React website: an unofficial survival guide for people moving to Hinjewadi, Pune.

## Features
- Responsive dark editorial landing page
- First-visit disclaimer modal
- Nine humorous survival rules, including a health and healthcare-prep reminder
- Interactive 5-question survival quiz with score
- Community poll saved locally in the browser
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

## Notes
This is a frontend-only demo. Poll votes are stored in each visitor's local browser and are not shared across users. To make a real community-wide poll, connect a backend/database (for example Supabase or Firebase). Hinjewadi jokes are satire, not official civic or medical information. The health rule is a reminder to check food and water hygiene and identify nearby care—not a claim that residents will get sick a set number of times. Verify current transport and local service details independently.
