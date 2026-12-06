# Hurghada Go

Bilingual (Arabic / English) travel discovery, booking, and AI trip-planning platform for Hurghada and the Red Sea coast.

## Features

- **Curated Local Directory:** 75 Hurghada destinations across 7 categories (hotels, restaurants, chalets, beaches, diving, safari, and day tours) with bilingual descriptions, pricing, photos, and contact details.
- **Hara AI Concierge:** Budget-aware conversational advisor and itinerary planner powered by Google Gemini with a local scoring/matching fallback engine.
- **Authentication & User Profiles:** Email/Password, Google OAuth, password reset, protected profile routes, favorites sync, and booking history via Firebase Auth and Firestore.
- **Responsive Bilingual UI:** Full RTL/LTR switching (`Cairo` + `Plus Jakarta Sans`), desktop navbar, and adaptive mobile bottom navigation dock.

## Tech Stack

- **Frontend:** React 19, React Router v7, Vite, Tailwind CSS v4, Lucide Icons
- **Backend / BaaS:** Firebase Authentication, Cloud Firestore, Firebase Storage, Vercel SPA Hosting
- **AI Engine:** Google Gemini REST API (`generativelanguage.googleapis.com`) + local Arabic/English NLP heuristic matcher

## Environment Setup

Copy `.env.example` to `.env` and fill in your Firebase and Gemini configuration keys:

```bash
cp .env.example .env
```

## Scripts

```bash
npm install
npm run dev      # Start local dev server
npm run lint     # Run oxlint checks
npm run build    # Build production bundle
```
