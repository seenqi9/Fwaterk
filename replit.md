# VomClone - Invoice Management System

## Overview

VomClone is a professional invoice and business management application built with a modern full-stack architecture. It provides comprehensive functionality for managing clients, products, invoices, and expenses with a clean, data-dense dashboard interface. The application uses custom username/password authentication and PostgreSQL for data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management and caching
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Forms**: React Hook Form with Zod validation integration
- **Charts**: Recharts for dashboard analytics visualization

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints defined in `shared/routes.ts` with Zod schemas for validation
- **Authentication**: Replit Auth integration with OpenID Connect, Passport.js for session management
- **Session Storage**: PostgreSQL-backed sessions via connect-pg-simple

### Data Layer
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with type-safe schema definitions
- **Schema Location**: `shared/schema.ts` for business entities, `shared/models/auth.ts` for auth tables
- **Migrations**: Drizzle Kit with `db:push` command for schema synchronization

### Project Structure
```
├── client/               # React frontend application
│   └── src/
│       ├── components/   # UI components (shadcn/ui + custom)
│       ├── hooks/        # Custom React hooks for data fetching
│       ├── pages/        # Route page components
│       └── lib/          # Utility functions and query client
├── server/               # Express backend
│   ├── routes.ts         # API route handlers
│   ├── storage.ts        # Database access layer
│   └── replit_integrations/auth/  # Replit Auth integration
└── shared/               # Shared code between client/server
    ├── schema.ts         # Drizzle database schemas
    ├── routes.ts         # API route definitions with Zod schemas
    └── models/auth.ts    # Auth-related database tables
```

### Build System
- **Development**: Vite dev server with HMR, tsx for server execution
- **Production**: Vite builds frontend to `dist/public`, esbuild bundles server to `dist/index.cjs`
- **Path Aliases**: `@/` maps to client/src, `@shared/` maps to shared directory

### Authentication Flow
- Custom username/password authentication with scrypt password hashing
- Sessions stored in PostgreSQL `sessions` table
- Admin creates user accounts via /users page (no public registration)
- Default admin credentials: username "admin", password "admin123"
- All API routes protected by `requireAuth` middleware
- User management endpoints additionally require `users` permission

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **Required Tables**: `sessions` (mandatory for Replit Auth), `users` (mandatory for Replit Auth), plus business tables (clients, products, invoices, invoice_items, expenses)

### Authentication
- **Custom Auth**: Username/password with scrypt hashing
- **Required Environment Variables**: `DATABASE_URL`, `SESSION_SECRET`

### Third-Party Libraries
- **UI**: Radix UI primitives, Lucide icons, class-variance-authority
- **Forms**: react-hook-form, @hookform/resolvers, zod
- **Data Visualization**: recharts
- **Date Handling**: date-fns
- **Internationalization**: react-i18next for bilingual support (Arabic/English)
- **Fonts**: Cairo (display), Inter (body) via Google Fonts

### Internationalization (i18n)
- **Library**: react-i18next with i18next
- **Translation Files**: `client/src/locales/ar.json` (Arabic), `client/src/locales/en.json` (English)
- **Configuration**: `client/src/lib/i18n.ts` - initializes i18n with language detection
- **Language Switcher**: `client/src/components/LanguageSwitcher.tsx` - dropdown to switch languages
- **Direction Handling**: Automatic RTL/LTR switching based on selected language
- **Storage**: Language preference persisted in localStorage (`i18nextLng` key)
- **Usage**: Import `useTranslation` hook and call `t('key')` for translations
- **Partially Translated Pages**: Layout, auth-page, Dashboard (other pages still use hardcoded Arabic)

## Recent Changes

### January 2026 - Internationalization (i18n) Update
- **Bilingual Support**: Added Arabic and English language support using react-i18next
- **Language Switcher**: Dropdown component in sidebar and mobile header to switch languages
- **Dynamic RTL/LTR**: Automatic text direction switching based on selected language
- **Translation Files**: Comprehensive translation keys for navigation, dashboard, auth, invoices, clients, products, expenses, and reports
- **Persistence**: Language preference saved in localStorage and restored on app load
- **Translated Pages**: Layout (navigation), auth-page (login), Dashboard (partial)

### February 2026 - ZATCA Phase 1 Compliance & WhatsApp Integration
- **Invoice Number Protection**: Auto-generated server-side only (INV-XXXX for invoices, QT-XXXX for quotes), non-editable, sequential, continuous
- **Shared INV- Sequence**: B2C and B2B invoices share a single continuous INV-XXXX numbering sequence; Quotes use separate QT-XXXX sequence
- **Numbering Based on MAX**: Uses MAX existing number (not COUNT) to prevent number reuse after deletions
- **Server Date/Time**: All invoice dates and times set server-side using Asia/Riyadh (UTC+3) timezone; `invoiceTime` field added to schema; date field removed from all create forms
- **Seller Data Auto-Load**: Seller fields removed from forms; auto-loaded from localStorage settings and displayed as read-only
- **Inline Client/Product Creation**: B2C invoice form allows selecting existing or creating new clients/products inline
- **Discount Feature**: All invoice types support discountType (fixed/percentage) and discountAmount; discount applied before VAT calculation; shown in PDF totals
- **PDF Templates Redesigned**: Centered company name header, info grid (number, date, time, branch, client), items table, totals with discount line, QR code placeholder, ZATCA footer
- **WhatsApp PDF Delivery**: WhatsApp button generates PDF, uploads to server, includes public download link in message; PDFs stored permanently per tenant with unguessable tokens; public URLs at `/public/invoices/` and `/public/quotations/`
- **PDF Storage API**: `POST /api/pdfs/upload` (multipart, auth required), `POST /api/pdfs/check` (check existing), `GET /public/:type/:filename` (public access)
- **Toggle Switch Fix**: Fixed RTL layout issue where toggle knob moved outside container
- **Phone Number Normalization**: All phone numbers normalized to 9665xxxxxxxx format on server (clients and companies)
- **Phone Input Formats Accepted**: 05xxxxxxxx, 5xxxxxxxx, +9665xxxxxxxx, 00966xxxxxxxx

### January 2026 - ZATCA Compliance Update
- **Three Invoice Types (ZATCA Compliant)**:
  - **Quotes (عروض الأسعار)**: Price quotations for clients/companies, accessible at `/quotes`
  - **Invoices (الفواتير)**: Simplified tax invoices for consumer sales (B2C), accessible at `/invoices-b2c`
  - **Company Invoices (فواتير الشركات)**: Full tax invoices for business clients (B2B) with complete seller/buyer details, accessible at `/invoices-b2b`
- **Navigation Updated**: Invoices menu now has collapsible submenu with three invoice type options
- **Quote to Invoice Conversion**: Quotes can be converted to either B2C or B2B invoices with a single click, copying all items and details
- **VAT Calculation**: Automatic 15% VAT calculation (Saudi standard rate) with subtotal, VAT amount, and total breakdown
- **ZATCA Fields Added to Schema**: sellerName, sellerVatNumber, sellerAddress, buyerName, buyerVatNumber, buyerAddress, vatRate, vatAmount, subtotal
- **PDF Generation**: ZATCA-compliant invoice format with Arabic and English labels

### Earlier January 2026
- **Partial Payment Feature**: Fixed partial payment functionality to properly save and display paid amounts
  - Updated API route schema to accept `paidAmount` parameter alongside `status`
  - Frontend now displays previously paid amount and remaining balance in payment dialog
  - Status automatically updates to PAID when full amount is paid, PARTIAL otherwise
- **Invoice Status Values**: DRAFT, SENT, PAID, PARTIAL, OVERDUE, CANCELLED
- **Role-Based Access Control**: Navigation menu filters based on user permissions (invoices, products, clients, expenses, users)
- **Inventory Tracking System**: Products can be marked as inventory-tracked (physical products) or services
  - Toggle `isInventoryTracked` field to enable/disable stock tracking per product
  - Stock quantity input only visible when inventory tracking is enabled
  - Automatic stock deduction when creating invoices (only for tracked products)
  - Visual indicators in product list: "منتج مجرود" (tracked product) with Box icon vs "خدمة" (service) with Wrench icon
  - Security: Stock updates verify product ownership via userId to prevent cross-tenant access
  - Data integrity: Stock quantities cannot go negative using GREATEST(0, ...) function
- **Invoice Totals**: Server-side calculation of invoice totals during creation
- **Admin-Only User Management**: Removed public registration; only admin can create user accounts
  - Auth page now only shows login form (no registration tab)
  - Users page at /users allows admin to create new users with username/password
  - API endpoints protected with permission checks (users permission required)
  - Default admin: username "admin", password "admin123"
- **Multi-Tenant User System**: Each admin has their own isolated set of employees
  - `ownerId` field links employees to their admin
  - Admin sees only their own employees in Users page
  - Employees (sub-users) share data with their admin via userId inheritance
  - Users without ownerId are displayed as "مدير" (admin)
  - Users with ownerId are displayed as "موظف" (employee)
  - Sub-users can only be deleted by their owner admin