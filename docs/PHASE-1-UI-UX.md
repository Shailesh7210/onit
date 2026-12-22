# Phase 1 — UI/UX Design & Interactive Prototype

## Objective
Deliver the complete, mobile-first ReactJS + Tailwind CSS UI/UX prototype for user approval before starting Phase 2 backend development.

## Visual Design System
- **Primary Dark:** `#09090B` (Black)
- **Primary Light:** `#FFFFFF` (White) & `#F8FAFC` (Subtle surface)
- **Primary Accent:** `#0891B2` (Cyan 600) & `#0D9488` (Teal 600)
- **Borders:** `#E2E8F0` (Light) / `#27272A` (Dark)
- **Typography:** Inter / System Sans-serif, crisp hierarchy, zero decorative bloat.
- **Logo:** `onit-logo.jpg` rendered intact (`object-contain`, zero crop).

## Screens & Flows Included in Phase 1
1. **Homepage (`/`):**
   - Header with ONIT Logo, Navigation (`Home`, `Our Services`, `About Us`, `Customer Reviews`, `ONIT Vlogs`, `Contact Us`, `Scan QR to Book`, `Login / Register`).
   - Top QR Code Booking Banner (`"Scan the QR to Book the Service"` / `"Scan the QR code, select the service and book your ticket."`) with live scannable QR code.
   - Main Heading (`"Ab har kaam bahut asaan."`) + PIN Code Service Search (displays technician count, service categories, Name, Skill, Rating, Availability — hides personal contact details).
   - All 9 Services Grid (Electrician, Plumber, Carpenter, RO Services, Kitchen Appliances, AC Services, CCTV, Digital Lock, Pick & Drop) -> triggers Dynamic Booking Form.
   - Customer Ratings & Reviews (Verified customer name, 1–5 stars, message, date, category).
   - ONIT Vlogs Section (Category tabs, thumbnails, direct YouTube redirect).
   - About ONIT + Terms & Conditions + Privacy Policy modals/pages.
   - Contact Us & Footer (`GC52, Aditya Gold Crest, Indirapuram, Ghaziabad - 201014 (UP)`, `9148236080, 7204027477`, `services.onit@gmail.com`).
   - Floating AI Chatbot Drawer (interactive PIN check, booking help, ticket lookup, complaint & support handoff).
2. **Dynamic Service Booking Flow (`/book` & Modal):**
   - No Mobile OTP.
   - Dynamic sub-services, appliance details, and brand selectors per selected category.
   - Instant Booking Ticket ID generation (`ONIT-YYYY-XXXX`).
3. **Login / Register Portal (`/login`):**
   - 4 Role Options: Customer, Client (B2B), OEM & Manufacturer, Service Provider (+ Super Admin access).
   - 1-click Demo Access in Phase 1 to preview each dashboard.
4. **5 Interactive Dashboard Prototypes:**
   - `/dashboard/customer`
   - `/dashboard/client`
   - `/dashboard/oem`
   - `/dashboard/provider`
   - `/dashboard/admin`

## Phase 1 Approval Gate
Once you review and approve the UI/UX screens, layout, and flows in Phase 1, we proceed to Phase 2 (Node.js + Express + MongoDB backend integration).
