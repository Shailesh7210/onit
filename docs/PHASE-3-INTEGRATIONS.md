# Phase 3 — Advanced Integrations & Ecosystem Features

## Objective
Connect third-party APIs via `.env` variables without hardcoding secrets.

## Planned Integrations
1. **Google Gemini AI Chatbot (`/api/v1/chatbot`):**
   - Uses `GEMINI_API_KEY` from `.env`.
   - Function-calling / context-grounded against MongoDB `ServiceCategory`, `ServiceArea` (PIN code lookup), `Booking` (ticket status / cancel / reschedule), and `Complaint` creation.
2. **Razorpay Payment Gateway (`/api/v1/payments`):**
   - Uses `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` from `.env`.
   - Supports Customer booking checkout, B2B/OEM invoice settlement, and webhook signature verification.
3. **WhatsApp & Email Notifications (`/api/v1/whatsapp`, `/api/v1/notifications`):**
   - Uses `whatsapp-web.js` (`LocalAuth`) via Super Admin QR scan login in the Admin Dashboard (no WhatsApp Cloud API keys required), plus `SMTP_*` variables from `.env`.
   - Triggers alerts on Booking Created, Technician Assigned, Job Started, Job Completed, and Cancelled.
4. **Vlogs & Reviews Management:**
   - YouTube URL metadata/thumbnail helper + direct external YouTube redirect.
   - Verified-booking-only review eligibility + Super Admin moderation queue.
5. **Media Storage:**
   - Uses `CLOUDINARY_*` (or S3) from `.env` for KYC documents, customer issue photos, and before/after service images.
