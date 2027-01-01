# Hurghada Go

Bilingual (Arabic / English) travel discovery, instant booking, and custom Machine Learning recommendation platform for Hurghada and the Red Sea coast.

## Features

- **Curated Local Directory:** 75 Hurghada destinations across 7 categories (hotels, restaurants, chalets, beaches, diving, safari, and day tours) with bilingual descriptions, pricing, photos, and contact details.
- **Custom Bilingual ML Engine:** Trained from scratch on Egyptian Arabic, Modern Standard Arabic, English, and Franco-Arab text — powering sentiment analysis, 10-vibe multi-label classification, 15-class conversational intent & hard-exclusion filtering, K-Means++ clustering, Hybrid Cosine KNN, Pairwise RankNet ranking, and 5-Fold CV fair-price estimation.
- **Hara Local Concierge:** Instant client-side conversational planner supporting budget-aware itineraries, direct booking quotes, payment/cancellation/policy Q&A, and hard exclusions (such as adults-only and non-swimmer requests).
- **Authentication, Bookings & RBAC Admin:** Email/Password & Google Auth, instant reservations, visitor reviews with Firestore security rules, favorites sync, and role-based admin dashboards.
- **Responsive Bilingual UI:** Full RTL/LTR switching (`Cairo` + `Plus Jakarta Sans`), desktop navbar, and adaptive mobile bottom navigation.

## Tech Stack

- **Frontend:** React 19, React Router v7, Vite 8, Tailwind CSS v4, Lucide Icons
- **Backend / BaaS:** Firebase Authentication, Cloud Firestore, Firebase Storage, Vercel SPA Hosting
- **Machine Learning & NLP:** Pure ESM from-scratch training pipeline (`ml/src/train.mjs`), sparse in-browser inference (`mlEngine.js`), and separate Arabic & English `scikit-learn` Google Colab notebooks (`ml/colab/`)

## Environment Setup

Copy `.env.example` to `.env` and fill in your Firebase Web configuration keys:

```bash
cp .env.example .env
```

## Scripts

```bash
npm install
npm run dev         # Start local dev server
npm run ml:dataset  # Build cleaned CSV datasets & seed reviews
npm run ml:colab    # Generate self-contained Arabic & English Colab notebooks
npm run ml:train    # Train all ML models from scratch & export client weights
npm run ml:qa       # Run 95 unseen edge-case QA tests
npm run lint        # Run oxlint checks
npm run build       # Build production bundle
```
