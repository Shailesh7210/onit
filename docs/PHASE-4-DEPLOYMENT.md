# Phase 4 — Testing & Render Deployment

## Objective
Validate end-to-end flows and deploy ONIT Services as a single unified **Render Web Service** (serving both the Node.js API + ReactJS `client/dist` frontend).

---

## Render Deployment Configuration
A [render.yaml](file:///c:/Users/shailesh/Desktop/onit/render.yaml) blueprint is included at the repository root:

- **Service Type:** Web Service (Node)
- **Build Command:** `npm run render:build`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/v1/health`

### Required Environment Variables in Render Dashboard
Copy these from `server/.env` into **Render → Service → Environment**:
- `NODE_ENV=production`
- `MONGO_URL` (your MongoDB Atlas URI)
- `JWT_SECRET` (strong random secret)
- `GEMINI_API_KEY`
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `CLIENT_URL` (your Render URL, e.g., `https://onit-services.onrender.com`)

### MongoDB Atlas Network Access
In MongoDB Atlas → **Network Access**, allow Render outbound IPs (or add `0.0.0.0/0` so Render containers can connect to `onit_services`).

### WhatsApp Web (`whatsapp-web.js`) Note on Render
- `whatsapp-web.js` runs Chromium via Puppeteer. On Render's free/starter plans, ensure `puppeteer` installs Chromium (`npx --prefix server puppeteer browsers install chrome` if needed) or use a Starter+ instance with sufficient RAM (512 MB+ recommended).
- Super Admin logs in at `/login`, opens **WhatsApp QR**, clicks **Connect & Generate QR**, and scans from WhatsApp → Linked Devices.
