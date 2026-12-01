# Bug: Unprotected Kitchen/Owner Routes & Unverified Remote Table Ordering

## Symptoms
1. Customers scanning a table QR code (`/customer?table=X`) could navigate back to `/` via the header logo or home button (`Header.tsx`) and open the **Kitchen KDS** (`/kitchen`) or **Owner / Manager Dashboard** (`/owner`), or directly visit `/kitchen`, `/owner`, `/?staff=kitchen`, or `/?view=owner-dashboard` with no authentication.
2. Anyone outside the restaurant with a table URL (or who edited `?table=X` in the address bar) could add items and place orders for any table without physically being present at that table.

## Why It Happened
1. **Exposed customer navigation in `Header.tsx`:** Clicking the brand logo or the home/switch-table icon navigated to `/`, which rendered `LandingPage` with direct links to Kitchen KDS, Manager Suite, and all table menus.
2. **Missing route guards in `router/index.tsx`:** `/kitchen` and `/owner` (and legacy query params `?staff=kitchen` / `?view=owner-dashboard`) rendered `KitchenPage` and `OwnerPage` directly without any role or PIN verification.
3. **No per-table presence verification in `CustomerPage.tsx`:** `CustomerPage` only checked whether `tableId` existed in `TABLES` (`1`–`12`), allowing anyone anywhere to place orders for any table number.

## How It Was Solved
1. **Per-Table Verification Codes (`services/tableSecurity.ts`, `hooks/useTableSecurity.ts`):**
   - Assigned every table its own unique 4-digit verification code (persisted in `localStorage` and rotatable per-table or for all tables from the Owner Dashboard / Kitchen KDS).
   - Added a **Table Verification Popup** on `CustomerPage` that prompts `"Enter Table Code"` when a customer scans a QR code (`/customer?table=X&qr=1`) or opens an unverified table.
   - Blocked `addToCart` and `handlePlaceOrder` unless the current session holds the matching verification code for that specific `tableId` (rotating a table's code immediately invalidates older sessions).
2. **Locked Customer Navigation & Protected Staff Routes (`Header.tsx`, `router/index.tsx`, `StaffProtectedRoute.tsx`):**
   - Removed navigation links back to `/` from `Header.tsx` (brand click now scrolls smoothly to top; header shows table verification status instead of a Home/Switch Table button).
   - Marked QR customer sessions in `sessionStorage` so visiting `/` redirects back to the customer's table menu unless authenticated as staff.
   - Wrapped `/kitchen` and `/owner` in `StaffProtectedRoute` requiring a Kitchen PIN or Owner PIN (configurable in `OwnerDashboard` → Store Settings), with Lock buttons added to `KitchenDashboard` and `TopNavBar`.
3. **Staff Code Management (`QRCodesPage.tsx`, `KitchenDashboard.tsx`, `OwnerDashboard.tsx`):**
   - Displayed each table's unique 4-digit code with a one-click regenerate button in `QRCodesPage` (plus "Rotate All Codes") and a read/rotate modal in `KitchenDashboard`.
