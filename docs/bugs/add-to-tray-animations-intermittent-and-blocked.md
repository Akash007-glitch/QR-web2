# Bug: Intermittent "Add to Tray" Animations, Button Scaling Glitch, Occluded Tray Bar, and Render Loop

## Symptoms
1. Clicking **"Add to Tray"** sometimes animated the button into a `scale(0)` shrink on first press instead of pressing smoothly from `1` to `0.97`, while working normally on subsequent swaps.
2. Under `prefers-reduced-motion: reduce`, newly mounted `Button` controls inside the stepper briefly animated `transform` from `scale(0)` to `scale(1)` when `animate` was left active while `Button` omitted `initial`.
3. The **Floating Bottom Tray Bar** appeared to fail to pop up, and **"Add to Tray"** clicks on right-column menu cards intermittently failed to trigger modals or cart additions.
4. `CustomerPage` logged `Maximum update depth exceeded` console errors on mount/updates, disrupting React commits and concurrent Motion animations.

## Why It Happened
1. **`AnimatePresence initial={false}` suppressed `Button`'s initial transform (`components/CustomerPage.tsx`):**
   - `@animate-ui/react`'s `Button` sets `initial={{ transform: 'scale(1)' }}` and `whileTap={{ transform: 'scale(0.97)' }}` without an `animate` prop.
   - Inside `<AnimatePresence mode="popLayout" initial={false}>`, Motion propagates `initial={false}` via `PresenceContext` on first mount, skipping `Button`'s `initial` transform. Pressing the button caused Motion's WAAPI driver to interpolate `whileTap` from a fallback `scale(0)` to `scale(0.97)`.
   - Conversely, passing `animate={{ transform: 'scale(1)' }}` unconditionally when `prefers-reduced-motion: reduce` is active caused Motion to animate `scale(0)` → `scale(1)` on mount because `Button` sets `initial={undefined}` under reduced motion.
2. **Toast container overlapped the Floating Tray Bar and intercepted clicks (`components/common/Toast.tsx`):**
   - `ToastProvider` rendered `<ol>` at `fixed bottom-6 right-6 z-[100]` with `pointer-events-auto` on each toast item, directly on top of the Floating Tray Bar (`fixed bottom-6 right-6 z-40`) and covering right-column menu action buttons as toasts stacked upward.
3. **Unconditional security event loop (`services/tableSecurity.ts`, `hooks/useTableSecurity.ts`, `components/CustomerPage.tsx`):**
   - `CustomerPageContent` called `setQrCustomerLock(tableId)` inside a `useEffect` depending on `tables`.
   - `setQrCustomerLock` unconditionally dispatched `SECURITY_CHANGE_EVENT` even when `QR_CUSTOMER_LOCK_KEY` already matched `tableId`, causing `useTableSecurity`'s `syncFromStorage()` to call `setTables(getTables())` with a new array reference and re-trigger the `useEffect` in an infinite loop until React threw `Maximum update depth exceeded`.

## How It Was Solved
1. **Guard `Button` resting transform (`components/CustomerPage.tsx`):**
   - Defined `RESTING_BUTTON_TRANSFORM = { transform: 'scale(1)' } as const` and passed `animate={reduce ? undefined : RESTING_BUTTON_TRANSFORM}` to `Button` instances, ensuring a valid `scale(1)` rest transform inside `AnimatePresence initial={false}` while keeping reduced-motion presses transform-free.
   - Added `pointerEvents: 'none'` on exiting `MenuCardAction` wrappers and modal overlay exits so exiting elements cannot intercept clicks.
2. **Reposition and cap toasts (`components/common/Toast.tsx`):**
   - Moved the toast list to `fixed top-20 right-4 sm:right-6 z-[100]` below the sticky header, mirrored its entrance/exit for top-edge motion (`y: '-100%'`, `originY: 0`), capped visible toasts (`prev.slice(-1)`), and shortened auto-dismissal to `2600ms` so toasts never overlap the bottom Floating Tray Bar or block menu cards.
3. **Break the `useTableSecurity` re-render loop (`services/tableSecurity.ts`, `hooks/useTableSecurity.ts`):**
   - Made `setQrCustomerLock(tableId)` a no-op when `sessionStorage.getItem(QR_CUSTOMER_LOCK_KEY) === tableId`.
   - Updated `syncFromStorage` in `useTableSecurity.ts` to preserve the existing `tables` array reference when its elements have not changed.
