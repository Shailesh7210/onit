# Phase 2 — Core Backend & Database Architecture

## Objective
Build the centralized Node.js + Express + MongoDB backend powering all 4 user portals, the Super Admin dashboard, PIN-code matching, and booking lifecycle.

## MongoDB Collections (Mongoose Models)
1. `User`: `role` (`customer | client | oem | provider | admin`), `name`, `email`, `mobile`, `passwordHash`, `companyDetails`, `savedAddresses`, `rbacPermissions`, `isActive`.
2. `ServiceCategory`: `slug`, `name`, `subServices[]`, `requiresApplianceDetails`, `requiresBrand`, `brands[]`, `baseCharge`, `isActive`.
3. `ServiceArea` (PIN Codes): `pinCode`, `city`, `state`, `activeServiceSlugs[]`, `isServiceable`.
4. `ProviderProfile`: `userId`, `skills[]`, `pinCodes[]`, `kycDocs[]`, `kycStatus`, `rating`, `availabilityStatus`.
5. `Booking`: `ticketId`, `customerId`, `clientId`, `oemId`, `providerId`, `serviceCategory`, `serviceRequired`, `applianceDetails`, `brandName`, `problemDescription`, `pinCode`, `address`, `preferredDateTime`, `images[]`, `beforeImages[]`, `afterImages[]`, `warrantyType`, `partsDetails[]`, `status`, `amount`, `paymentStatus`.
6. `Review`: `bookingId`, `customerId`, `serviceCategory`, `rating`, `comment`, `approvalStatus` (`pending | approved | rejected`).
7. `Vlog`: `title`, `category`, `description`, `youtubeUrl`, `thumbnailUrl`, `videoUrl`, `isPublished`.
8. `Complaint`: `ticketId`, `bookingId`, `raisedBy`, `subject`, `description`, `status`.
9. `CmsContent`: `heroBanners[]`, `aboutText`, `faqItems[]`.

## Core API Modules (`/api/v1`)
- `/auth` — Register, Login (Password-based, JWT + HTTP-only cookie/Bearer), Profile
- `/services` — Public categories & Admin CRUD
- `/pincodes` — Public technician availability search (masked contact) & Admin CRUD
- `/bookings` — Create booking, Ticket lookup, Re-book, Status transitions, Admin/Provider assignment
- `/dashboards` — Role-scoped queries for Customer, Client (B2B bulk), OEM (warranty/TAT/MIS), Provider (accept/reject/complete), Super Admin (metrics, RBAC)
