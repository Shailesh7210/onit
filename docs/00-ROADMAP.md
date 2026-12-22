# ONIT Services — Master Development Roadmap

**Brand Tagline:** Ab har kaam bahut asaan.  
**Reference:** `Website Document - Onit.pdf`

---

## 1. Approved Tech Stack & Hosting
| Layer | Technology |
| :--- | :--- |
| Frontend | ReactJS (Vite), Tailwind CSS, React Router, Lucide Icons, `qrcode.react` |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose ODM) |
| Hosting | Vercel (Frontend + Serverless/API Backend) |
| Payments | Razorpay |
| AI Chatbot | Google Gemini API |
| Messaging / Alerts | WhatsApp Business API, SMTP / Email (configured via `.env`) |

---

## 2. Scope & Key Decisions
1. **Logo & Colors:** Use the exact extracted ONIT logo (`onit-logo.jpg`) without cropping or modification. Strict palette: **Black (`#09090B`)**, **White (`#FFFFFF`)**, **Cyan/Teal (`#0891B2` / `#0D9488`)**.
2. **UI Copy Rule:** Minimal, functional interface with zero filler or unnecessary marketing text.
3. **Authentication (No Mobile OTP):** Mobile OTP verification is removed from booking and login flows. Authentication uses Mobile Number / Email + Password (JWT + RBAC in Phase 2).
4. **Vlogs Section:** Cards with thumbnails, categories, and direct external redirection to YouTube.
5. **Environment-Driven Integrations:** All third-party credentials (MongoDB, Gemini, Razorpay, WhatsApp, Email, Google Maps, Cloudinary) live in `.env` so keys can be plugged in incrementally.

---

## 3. Phase-by-Phase Execution Plan

| Phase | Focus | Key Deliverables | Status |
| :--- | :--- | :--- | :--- |
| **Phase 1** | UI/UX Design & Interactive Prototype | Design system, Homepage, QR & PIN search, Dynamic Booking Flow (9 services), 4 Login portals, 5 Dashboard prototypes, AI Chatbot UI | **In Progress** |
| **Phase 2** | Core Backend & Database | Node.js + Express API, MongoDB schemas, JWT + RBAC auth, Live booking CRUD, PIN/Technician matching, Dashboard APIs | Planned |
| **Phase 3** | Advanced Integrations | Gemini AI Chatbot integration, Razorpay Checkout & Invoices, WhatsApp & Email alerts, Vlogs & Review moderation, Media uploads | Planned |
| **Phase 4** | Testing & Vercel Deployment | Responsive/E2E testing, Security hardening, Production `.env` setup, Vercel deployment, Final handover | Planned |
