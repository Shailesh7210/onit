# Phase 4 — Testing & Vercel Deployment

## Objective
Validate end-to-end flows, secure endpoints, and deploy on Vercel with production environment variables.

## Testing Checklist
- Responsive layout verification (Mobile 375px, Tablet 768px, Desktop 1280px+).
- Booking flow & dynamic form validation across all 9 categories.
- Role-based access control verification across all 5 dashboards.
- Razorpay test-mode payment + webhook verification.
- Gemini chatbot fallback & rate-limit validation.

## Vercel Deployment Structure
- `vercel.json` routing `/api/*` to the Node.js Express serverless entry and `/*` to the React Vite SPA build (`client/dist`).
- Production environment variables configured in Vercel Project Settings from `server/.env` and `client/.env`.
- Production QR code automatically points to `window.location.origin + '/book'` (or `VITE_PUBLIC_SITE_URL`).
