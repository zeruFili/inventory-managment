# AGENT.md — Developer Handoff & Project Guide

> **What this file is:** the central handoff document for AI agents and developers working on this repository. Read it before exploring the codebase. It documents only what is **actually implemented** in the current code (branch `update/first-feedback`, commit `0f421f5`).
>
> **Related docs:**
> - `AGENTS.md` — tooling/Figma Make runtime instructions (dev server, project structure, formatting rules). `CLAUDE.md` just contains `@AGENTS.md`.
> - `AGENT.md` (this file) — product/architecture/implementation handoff. Keep it updated whenever significant code changes are made.
> - `docs/` — client-facing specifications and analysis HTML/JS. **These are partly aspirational and do NOT match the current implementation** (see §6.7).
>
> **Last reviewed:** 2026-12-29 (branch `update/first-feedback`; working tree includes the Category Management feature described in §4.2 item 12, uncommitted at time of writing).

---

## 1. Project Overview

### 1.1 What the project is
A **frontend-only Single Page Application (SPA)** for event-equipment **stock / inventory management and dry-hire rental operations**. The UI is branded "Stock Management — Event Operations Suite" (logo `public/doqa-logo.webp`; client docs call it "Doqa Operations Suite"; mock accounts use `@eventtrail.com` emails).

It is an internal operations dashboard prototype/demo covering:
- Inventory catalog (categories → equipment models → physical individual units)
- Rentals, date-based availability, calendar, extensions, overdue resolution
- Material rental request & approval workflow (GM/Admin submit → Accountant review → Stock Manager issuance → inventory deduction and return tracking)
- Customers and suppliers directories and customer 360° profile
- Direct sales orders and fulfillment
- Billing, invoices, payments, security deposits (escrow vault)
- Damage reports, repair work orders, return check-in and restock
- Executive/operational dashboards and reports
- Category management for administrators and general management (create, update, delete categories; add/edit/remove materials in each category)
- Users, roles, RBAC simulation and audit logging
- (Partly built but not wired into navigation) delivery logistics, standalone audit log and settings screens

There is **no backend, no REST/GraphQL API, no database, no authentication service, no router library and no persistence**. All data lives in React state initialized from `src/data/mockData.ts`; a browser refresh resets everything.

### 1.2 Architecture
```
index.html → src/main.tsx → src/App.tsx
                                 └── AppProvider (src/context/AppContext.tsx)
                                        ├── in-memory state (14 collections + currentUser + toast)
                                        └── AppContent
                                              ├── Sidebar (module nav)
                                              ├── Topbar (search, role switcher, notifications)
                                              ├── <main> active module view (conditional rendering)
                                              ├── global modals (MaterialModal, RentalReservationModal)
                                              └── Toast
```
- `AppContent` keeps `activeModule: string` (default `"Dashboard"`). Navigation is just `setActiveModule("...")`; there is no URL routing.
- All business logic and mutations are functions exposed by `AppContext` via `useApp()`. UI components never mutate collections directly.
- Most mutations call `logAudit(...)` (prepends to `auditLogs`) and `showToast(...)` (3.2 second auto-dismiss toast).
- Permit checks use `can(permission)` from `AppContext`; some screens additionally branch on `currentUser.role`.

### 1.3 Technology stack
| Concern | Technology |
|---|---|
| Runtime / UI | React 19 (`react`, `react-dom`) with TypeScript 5.7 |
| Build / dev | Vite 8 (`@vitejs/plugin-react`, custom Figma Make plugins in `vite.config.ts`) |
| Styling | Tailwind CSS v4 via `@tailwindcss/vite`; global CSS in `src/index.css` |
| Fonts | Google Fonts: `DM Sans` (body) and `Manrope` (`font-display` class) |
| Icons | Hand-rolled inline SVG icon component (`src/components/common/Icons.tsx`) — no icon library |
| Formatting | `oxfmt` (`npm run format`) |
| State | React Context + `useState`/`useMemo` (no Redux/Zustand/React Query) |
| Persistence / network | None (no `fetch`, `axios`, `localStorage`, cookies, or env usage in `src/`) |

### 1.4 Main modules (as visible in the app)
`Dashboard`, `Inventory`, `Rentals`, `Rental Requests` (role-adaptive: request desk for GM/Admin, "Rental Approvals" for the Accountant, approved stock-processing queue for the Stock Manager), `Customers`, `Suppliers`, `Sales`, `Billing`, `Maintenance`, `Reports`, `Users`, `Categories` (administrators & general management, "Category Management").
> `Logistics`, `AuditLog`, `Settings`, and the combined `CustomersSuppliersView` exist in `src/components/` but are **not imported or reachable** from `App.tsx`/`Sidebar` (see §6.3).

---

## 2. Code Structure

```
.
├── AGENTS.md                    # Figma Make tooling instructions (not product docs)
├── AGENT.md                     # This handoff document
├── CLAUDE.md                    # "@AGENTS.md"
├── package.json                 # deps + scripts: dev, build, preview, format
├── package-lock.json / pnpm-lock.yaml
├── tsconfig.json                # strict TS config, "@/*" -> "./src/*" path alias
├── vite.config.ts               # Vite + Figma Make plugins; port 8443; base "./" fallback
├── index.html                   # Vite shell; title/lang injected from .figma/make/site.json
├── .mise.toml                   # Node 22, pnpm 10.34.3
├── .figma/make/                 # Figma Make site config + helper scripts (not app runtime)
├── .github/workflows/deploy.yml # GitHub Pages deploy on push to main (`npm install && npm run build`)
├── public/
│   ├── doqa-logo.webp           # Sidebar/Topbar brand logo
│   ├── favicon.svg / favicon.webp
│   ├── 404.html                 # GitHub Pages SPA redirect shim (redirects to repo root)
│   └── .nojekyll
├── docs/
│   ├── CLIENT_SYSTEM_DOCUMENTATION.md     # Client spec (partly aspirational; not source of truth)
│   ├── client-system-documentation.html   # HTML rendering of the above
│   └── stock-management-analysis/         # Static analysis site (index.html, module pages, app.js, styles.css)
├── dist/                        # Existing production build output (generated; git-ignored via `dist/`)
└── src/
    ├── main.tsx                 # React entrypoint; imports index.css; mounts <App/> into #root
    ├── App.tsx                  # App shell: Sidebar/Topbar/module switch/global modals/Toast + AppProvider
    ├── index.css                # Tailwind import, fonts, CSS variables, animations, scrollbar
    ├── vite-env.d.ts
    ├── types/
    │   └── index.ts             # All domain TypeScript types/interfaces (single shared types file)
    ├── data/
    │   └── mockData.ts          # 14 seed collections (69 materials, users, rentals, rental requests, etc.)
    ├── utils/
    │   ├── inventoryUtils.ts    # Per-model unit generation, condition breakdown, price history, financial analytics
    │   └── rentalRequestUtils.ts # Rental request status tones, history action tones, role/initials formatting
    ├── context/
    │   └── AppContext.tsx       # Central state store + all business logic + RBAC + audit log
    └── components/
        ├── common/              # Shared primitives + reusable material picker/selector
        ├── dashboard/           # DashboardView, ReportsView
        ├── inventory/           # InventoryView, CategoryBrowser, MaterialModal, IndividualUnitsView, ModelGroupOverviewModal, CategoryManagementView, CategoryModal, AddMaterialsToCategoryModal
        ├── rentals/             # RentalsView, RentalReservationModal, RentalCalendar, RentalExtensionModal, OverdueResolutionModal, MaterialPickerModal (re-export), RentalRequestsView, RentalRequestModal, RentalRequestReviewModal, RentalRequestDetailDrawer
        ├── maintenance/         # MaintenanceView, ReturnCheckInModal, DamageReportModal, WorkOrderModal, BackToInventoryModal
        ├── logistics/           # LogisticsView, DeliveryTaskModal, ProofOfDeliveryModal (currently orphaned)
        ├── customers/           # CustomersView, SuppliersView, CustomerModal, SupplierModal, CustomerProfileDrawer, CustomersSuppliersView (orphaned)
        ├── sales/               # SalesView, SalesOrderModal
        ├── billing/             # BillingView + Create/Edit Invoice & Deposit modals + PaymentModal
        └── admin/               # UsersRolesView, UserModal, AuditLogView (orphaned), SettingsView (orphaned)
```

### 2.1 File size / ownership at a glance
| Area | Key file(s) |
|---|---|
| Business logic & state | `src/context/AppContext.tsx` (~3000+ lines) |
| Seed data | `src/data/mockData.ts` (~4380 lines) |
| Types | `src/types/index.ts` |
| Derived inventory analytics | `src/utils/inventoryUtils.ts` |
| Reusable selection UI | `src/components/common/MaterialSelectorSection.tsx`, `MaterialPickerModal.tsx` |
| Main app shell | `src/App.tsx` |
| Biggest feature screens | `BillingView`, `MaintenanceView`, `DashboardView`, `ModelGroupOverviewModal`, `IndividualUnitsView`, `InventoryView`, `UserModal` |

---

## 3. File Responsibilities

### 3.1 Entry point, shell and global wiring
| File | Responsibility |
|---|---|
| `src/main.tsx` | Mounts `<App/>` with `React.StrictMode`; imports global CSS. |
| `src/App.tsx` | Wraps app in `AppProvider`; `AppContent` renders `Sidebar`, `Topbar`, active view by string key, global `MaterialModal` (Add Material from Dashboard), global `RentalReservationModal` (Topbar/ Dashboard "New Rental"), `Toast`. Holds `globalSearch` (state is set but **not consumed** by any view — see §6.4). Blocks `stock_manager` from restricted modules via `useEffect` (restricted: Customers, Suppliers, Sales, Billing, Maintenance, Reports, Users) and conditional renders. |
| `src/components/common/Sidebar.tsx` | Desktop fixed sidebar + mobile slide-over drawer. Nav groups: WORKSPACE (Dashboard, Inventory & Stock, Rentals & Calendar, Rental Requests — labeled "Rental Approvals" for the Accountant, Customers, Suppliers), BUSINESS OPERATIONS (Sales & Orders, Billing & Deposits, Maintenance & Care, Executive Reports), ADMINISTRATION (Users & Roles). For `stock_manager`, hides Customers/Suppliers, all BUSINESS OPERATIONS and ADMINISTRATION. Shows live badges: low-stock material count on Inventory, overdue rental count on Rentals, and Rental Requests notification count (admin/GM: requests with unread updates; accountant: pending approval count; stock_manager: approved requests awaiting issuance). Footer shows current user identity. |
| `src/components/common/Topbar.tsx` | Global search input (visual; calls `onSearch` which sets unused `globalSearch`), role-switcher dropdown (only `admin`, `general_management`, `stock_manager`, `accountant` via `switchUserRole`), notifications dropdown computed from overdue rentals + low-stock materials + rental-request updates/pending queue (with an optional `onNavigate` link to `RentalRequests`), mobile hamburger, user avatar/name. |
| `src/components/common/Modal.tsx` | Generic centered modal (backdrop click closes, Escape closes, body scroll lock, header with title/subtitle/badge, sizes `sm`…`6xl`/`full`, configurable `zIndex`). |
| `src/components/common/Drawer.tsx` | Generic right-side slide-over panel (sizes `md`/`lg`/`xl`/`2xl`; Escape + scroll lock). |
| `src/components/common/Toast.tsx` | Renders `toast` from context in bottom corner; 4 variants (success/warning/error/info). |
| `src/components/common/Badge.tsx` | Pill badge with tone colors (`green`, `lime`, `yellow`, `amber`, `red`, `gray`, `blue`, `purple`), optional dot, size. |
| `src/components/common/StatCard.tsx` | KPI card with icon, trend, tone, optional click handler. |
| `src/components/common/Icons.tsx` | `Icon` component backed by inline SVG map; `IconName` union of 39 names. Adding an icon requires updating both the type and `iconMap`. |
| `src/components/common/MaterialSelectorSection.tsx` | Reusable "selected materials" section embedded in Rental Reservation, Sales Order, Create Invoice, Deposit deduction, Damage Report and Work Order forms. Props: `mode` (`rental`/`sales`/`billing`/`maintenance`), multi-select `items`/`onItemsChange`, or `singleSelection` + `selectedMaterialId`/`onSelectMaterial`. Shows per-line availability (rental date check / physical stock for sales / total owned for billing-maintenance), quantity stepper, removal, computed line totals, and opens embedded `MaterialPickerModal`. Hides prices for `stock_manager`. |
| `src/components/common/MaterialPickerModal.tsx` | Large searchable/filterable catalog picker modal used by `MaterialSelectorSection` (also re-exported from `src/components/rentals/MaterialPickerModal.tsx` for backwards compatibility). Modes: `rental` (availability via `checkMaterialAvailability(startDate, expectedReturnDate)`), `sales` (available = `physicallyAvailable`), `billing` (valuation = `replacementValue || purchaseCost`), `maintenance` (single select). Filters: status tabs, category (derived from context `categories`), warehouse, text search over name/code/category/brand/model/warehouse/storageLocation, table/grid view. Multi-select temp quantities with min/max clamping; bottom summary bar applies selection via `onApplySelection(selectedItems)`. Hides monetary columns for `stock_manager`. |

### 3.2 Types — `src/types/index.ts`
Defines every entity used by context and UI (no runtime logic):
- `UserRole` (`admin`, `general_management`, `stock_manager`, `driver`, `courier`, `accountant`), `User` (`id`, `name`, `email`, `role`, `avatar` initials, `branch`; optional `phone`, `department`, `jobTitle`, `status` `"Active" | "Pending" | "Suspended"`, `password`, `notes`, `createdAt`).
- `MaterialCondition` (`New`, `Excellent`, `Good`, `Fair`, `Damaged`, `Beyond Repair`, `Decommissioned`), `MaterialOperationalStatus` (`Available`, `Rented`, `Reserved`, `Inspection Hold`, `Under Repair`, `Retired`), `IndividuallyTrackedItem`, `PriceHistoryRecord`.
- `MaterialCategory`: catalog category record — `id`, `name`, `description`, optional `isSystem` (protected fallback category), `createdAt`, `createdBy`, optional `updatedAt`, `updatedBy`.
- `Material`: catalog model with `category: string` (references `MaterialCategory.name`; categories are dynamic, managed via `categories` state), pricing (`purchaseCost`, `sellingPrice`, `rentalPriceDaily`, `rentalPriceWeekly`, `replacementValue`), stock counters (`totalOwned`, `physicallyAvailable`, `reserved`, `rentedOut`, `awaitingInspection`, `underRepair`, `retiredQuantity`), thresholds, location, supplier snapshot, `trackedItems?`, `priceHistory?`, `isArchived`, audit fields (`createdBy/At`, `modifiedBy/At`).
- `StockMovementType` and `StockMovement` (movement ledger fields including previous/new available).
- `Customer` (type/status, contacts, balance fields), `Supplier`.
- `RentalStatus`, `PaymentStatus`, `DepositStatus`, `RentalItemLine` (includes optional `unitIds` of linked individual inventory items), `RentalReservation` (dates, items, totals, deposit/payment fields, delivery/driver, warehouse, contract, notes, overdue flags, `extensionHistory`, optional `rentalRequestId`).
- `RentalRequestStatus` (`Pending Approval`, `Under Review`, `Approved`, `Rejected`, `Returned`), `RentalRequestMaterialLine` (materialId/code/name/category, quantity, dailyRate, `unitIds`), `RentalRequestHistoryEvent` (id, timestamp, actorName, actorRole, action, from/to status, comment), `RentalRequest` (request id, status, requester, customer, purpose, rental period/duration, materials, `actualPrice`, `quotedPrice`, notes, reviewer + reviewComment, `hasUnreadUpdate`, last update metadata, linked rental refs, issued/returned metadata, history).
- `DeliveryStatus`, `DeliveryTask` (type, rental ref, customer, schedule, assignee Driver/Courier, vehicle, materials manifest, status, `proofOfDelivery`, delay note).
- `SalesOrder` (order/invoice numbers, items with unit price/purchase cost/line total, subtotal/discount/tax/total/grossProfit, payment/order status, dates).
- `Invoice` (relatedType `"Rental" | "Sales" | "Billing" | "Maintenance" | "Damage Assessment" | string`, relatedReference, amounts, payments[] array, `isVerbalAgreement`, `verbalAgreementDetails`).
- `SecurityDepositRecord` (rentalReference, received/deducted/refunded, remainingLiability, status, deductions info).
- `DamageReport` (report number, rental ref, material/customer, severity, photos, cause/responsibility, costs, dispute status).
- `RepairWorkOrder` (repairability, technician, priority, status, dates, workPerformed, parts/labor/total cost, inspection flag, postRepairCondition).
- `AuditLog` (timestamp, user, role, action, module — now includes `"Rental Requests"` — recordId/description, optional previous/new value, plus optional `categoryName` and `affectedMaterials` metadata used for category history details).

### 3.3 Seed data — `src/data/mockData.ts`
Exports 14 typed arrays consumed by `AppProvider`:
| Export | Count (approx.) | Notes |
|---|---|---|
| `initialUsers` | 6 | One user per role; ids `usr-01`…`usr-06` (Maya Chen `usr-03` is the default current user; Eric James `usr-04` driver; Sam Swift `usr-05` courier). |
| `initialCategories` | 11 | 10 catalog categories (`CAT-01`…`CAT-10`: Seating, Tables, Lighting, Audio & Sound, Visual & Displays, Structures & Tents, Staging & Truss, Power & Climate, Tableware, Decor & Drapery) plus protected system category `CAT-SYS-UNCAT` "Uncategorized" (`isSystem: true`). |
| `initialMaterials` | 69 | 10 categories (Seating 10, Tables 9, Lighting 8, Audio & Sound 8, Visual & Displays 6, Structures & Tents 7, Staging & Truss 8, Power & Climate 7, Tableware 7, Decor & Drapery 8); warehouses: Central Warehouse 46, East Branch Depot 18, North Hub 9; 23 models flagged `isIndividuallyTracked` with partial `trackedItems` arrays; 0 archived; stock fields populated independently (not always summing to `totalOwned`). |
| `initialCustomers` | 5 | Statuses include VIP, Active, Under Review, Restricted. |
| `initialSuppliers` | 6 | Ids `SUP-01`…`SUP-06`. |
| `initialRentals` | 4 | Statuses: Active (`RNT-1048`), Confirmed (`RNT-1047`, `RNT-1052`), Overdue (`RNT-1028`, `isOverdue: true`). Dates fixed in June 2025. |
| `initialRentalRequests` | 5 | `REQ-2025-001`…`005` covering Pending Approval, Under Review (unread review request), Approved (unread approval, awaiting Stock Manager), Rejected, and Returned (linked to historic rental `RNT-1042`). Lines include linked material IDs and individual unit IDs. Built via local `unitIdsFor` / `rentalRequestLine` helpers. |
| `initialDeliveryTasks` | 5 | Statuses: In Transit, Assigned, Ready for Dispatch, Delivery Failed, Completed. |
| `initialSalesOrders` | 3 | Mix of statuses (e.g. Fulfilled/Confirmed); fixed numbers `SO-2025-0084` etc. |
| `initialInvoices` | 3 | 2 Sales + 1 Rental; ids `INV-4098`, `INV-4092`, `INV-4087`. |
| `initialSecurityDeposits` | 3 | All `Held`. |
| `initialDamageReports` | 2 | `DMG-0419`, `DMG-0418`. |
| `initialWorkOrders` | 2 | `WO-0384` In Progress, `WO-0376` Awaiting Parts. |
| `initialStockMovements` | 3 | Seed only; no UI creates more. |
| `initialAuditLogs` | 7 | 4 general seed logs + 3 category-history seed logs (`CREATE_CATEGORY`, `UPDATE_CATEGORY`, `ASSIGN_MATERIALS_TO_CATEGORY`); new logs prepended at runtime. |

Most seed dates cluster around **June 2025** (the UI frequently presents "today" as 18 June 2025). Images are remote Unsplash URLs.

### 3.4 Derived inventory analytics — `src/utils/inventoryUtils.ts`
Pure helper functions, used by `IndividualUnitsView` and `ModelGroupOverviewModal`:
- `getIndividualItemsForModel(mat, rentals)` — returns exactly `max(totalOwned, trackedItems.length, 1)` individual unit rows. Existing `trackedItems` are used first (with generated defaults for missing fields); missing units are **deterministically generated** (serial `BASE-001`, barcode, condition/status distributed to match `rentedOut`/`underRepair`/`awaitingInspection`/`retiredQuantity`; rented units reference active/confirmed rentals where possible).
- `calculateModelConditionBreakdown(items)` — counts per condition for condition-breakdown UI.
- `getModelPriceHistory(mat)` — returns `mat.priceHistory` if present, otherwise synthesizes 3 historical price records from current rates/purchase date.
- `calculateModelFinancialAnalytics(mat, rentals, workOrders)` — computes purchase cost (`totalOwned * purchaseCost`), maintenance cost (non-cancelled work orders for model), rental revenue/company summaries from rental lines, net profit, ROI, and timeline; applies fallback baseline values when direct rental data is sparse. Used only in `ModelGroupOverviewModal` (financials tab is admin/financial-permission gated).

### 3.5 Central state & business logic — `src/context/AppContext.tsx`
Exports `AppProvider`, `useApp()`, `AppContext` default, and `Permission` type.
**State (all `useState`, initialized from `mockData`):** `users`, `currentUser` (initially first user with role `stock_manager`, else `users[0]`), `categories`, `materials`, `stockMovements`, `customers`, `suppliers`, `rentals`, `rentalRequests`, `deliveryTasks`, `salesOrders`, `invoices`, `securityDeposits`, `damageReports`, `workOrders`, `auditLogs`, `toast`. Exposed through a `useMemo` value.

#### Permissions / "authentication"
There is **no real auth**. `Permission` union:
`view_all`, `manage_users`, `manage_inventory`, `approve_write_offs`, `view_financials`, `manage_billing`, `record_verbal_agreement`, `driver_portal`, `courier_portal`, `manage_rentals`, `manage_sales`, `manage_maintenance`, `manage_categories`, `manage_rental_requests`, `review_rental_requests`, `issue_rental_requests`, `view_executive_dashboard`.
`can(permission)` logic:
| Role | Allowed permissions |
|---|---|
| `admin` | all → `true` |
| `general_management` | all except `manage_users`, `review_rental_requests`, `issue_rental_requests`; includes `manage_categories` and `manage_rental_requests` |
| `stock_manager` | `manage_inventory`, `manage_rentals`, `issue_rental_requests` only |
| `accountant` | `view_all`, `view_financials`, `manage_billing`, `manage_sales`, `review_rental_requests` |
| `driver` | `driver_portal` |
| `courier` | `courier_portal` |

User/role functions:
- `switchUserRole(role)` — switches `currentUser` to first `users` entry with that role (or synthetic fallback user); toast.
- `assumeUser(userId)` — impersonate an existing user; toast.
- `addUser(userData)` — creates `usr-${users.length+1 padded 2}`, computes avatar initials, stores password as `"••••••••"` (never plaintext), defaults status Active, `createdAt` date, logs audit `CREATE_USER`, toast, returns new user.
- `deleteUser(userId)` — refuses deleting the active `currentUser`; removes user; audit + toast.

#### Audit & toast
- `showToast(message, type = "success")` sets toast and clears after 3200 ms.
- `logAudit(action, module, recordId, recordDescription, previousValue?, newValue?, extra?: { categoryName?, affectedMaterials? })` prepends an `AuditLog` with `id: AUD-<last4 of Date.now()>`, timestamp (`YYYY-MM-DD HH:mm:ss`), current user name/role. All mutation functions below call it; some also set before/after values. Category functions pass the optional `extra` metadata so the Category History detail view can show the category and materials involved.

#### Inventory functions
- `addMaterial(data)` — prepends a `Material` with id `MAT-2025-<materials.length+1 padded 2>`, timestamps, current user; audit + toast. **Note:** does not set `trackedItems` automatically.
- `updateMaterial(id, updates)` — merges updates, refreshes `modifiedAt/By`; audit `UPDATE_MATERIAL`; toast. (If `updates.isArchived === false`, will effectively unarchive — see `MaterialModal` payload.)
- `archiveMaterial(id)` — soft delete: sets `isArchived: true, operationalStatus: "Retired"`; audit + toast.
- `addCategory(data: { name, description? })` — **admin & general management** (`can("manage_categories")`, else error toast + `null`). Trims/validates unique name (case-insensitive), generates next `CAT-xx` id from max existing numeric suffix, appends `MaterialCategory`; audit `CREATE_CATEGORY` (module Inventory) + toast; returns the new category or `null`.
- `updateCategory(categoryId, { name?, description? })` — admin & general management; blocks system category; validates non-empty unique name; updates record with `updatedAt/By`; if renamed, cascades the new name to every material with the old category and to supplier `suppliedCategories`; audit `UPDATE_CATEGORY` + toast; returns `boolean`.
- `deleteCategory(categoryId)` — admin & general management; blocks system category; moves all materials in the category to the system category (`Uncategorized`), removes the category record, removes the old name from suppliers' `suppliedCategories`; audit `DELETE_CATEGORY` + toast; returns `boolean`.
- `assignMaterialsToCategory(materialIds, categoryName)` — admin & general management; validates target category; moves selected materials that are not already in it (updates `category`, `modifiedAt/By`); single audit `ASSIGN_MATERIALS_TO_CATEGORY` + toast; returns number moved.
- `removeMaterialFromCategory(materialId)` — admin & general management; moves one material to the system `Uncategorized` category; audit `REMOVE_MATERIAL_FROM_CATEGORY` (previous/new category) + toast; returns `boolean`.
- `updateIndividualItem(materialId, serialNumber, updates)` — maps `m.trackedItems` and merges updates on matching serial; logs audit + toast. **Only affects stored `trackedItems`**, not generated units (see §6.4).
- `recordStockMovement(materialId, movementType, quantity, fromLoc?, toLoc?, referenceId?, notes?)` — updates stock counters by type (`Purchase Receipt` +total/+available; `Rental Issue` -available; `Rental Return` +available; `Sales Fulfillment` and `Damage Write-off` -total/-available; `Repair Release` -underRepair/+available; `Warehouse Transfer`/`Audit Adjustment` currently leave counters unchanged) and prepends a `StockMovement`; audit + toast. **No UI currently calls this.**
- `checkMaterialAvailability(materialId, startDate, endDate, requestedQty, excludeRentalId?)` — availability engine:
  - `serviceableStock = totalOwned - underRepair - awaitingInspection - retiredQuantity`
  - sums `item.quantity` for every overlapping rental whose status is not `Cancelled`, `Returned` or `Draft` (overlap: `reqStart <= rEnd && reqEnd >= rStart`), excluding `excludeRentalId`.
  - `maxAvailable = max(0, serviceableStock - overlappingReserved)`; `available = maxAvailable >= requestedQty`; returns `{ available, maxAvailable, conflictingRentals }`.
  - Does not consider partial returns or multi-window peaks.

#### Customer & supplier functions
- `addCustomer(data)` — id `CUS-<customers.length+1 padded 4>`, zeroes counters/balances, `createdAt` date; audit + toast.
- `updateCustomer(id, updates)` — merge; audit + toast.
- `addSupplier(data)` — id `SUP-<suppliers.length+1 padded 2>`, zeroes totals; audit + toast.
- `updateSupplier(id, updates)` — merge; audit + toast.
- No delete functions for customers/suppliers.

#### Rental functions
- `createRentalReservation(reservationData)` — returns `boolean`:
  1. Validates availability for every item via `checkMaterialAvailability`; on failure shows error toast and returns `false`.
  2. Creates rental with id `RNT-${1050 + rentals.length}`, reservationNumber `RES-2025-${420 + rentals.length}`.
  3. For each booked material: `reserved += qty`, `physicallyAvailable -= qty` (floored 0).
  4. Creates matching Invoice (`relatedType: "Rental"`, `relatedReference: rentalId`, transport fee 150 if `deliveryType` includes `"Delivery"`, initial payment entry if `amountPaid > 0`, due date = start date date-part).
  5. If `depositAmount > 0`, creates a `SecurityDepositRecord` (`Held`, `remainingLiability = depositAmount`).
  6. If `deliveryType` includes `"Delivery"`, creates an `Assigned` DeliveryTask (`DEL-${500+deliveryTasks.length}`, `TASK-2025-${500+deliveryTasks.length}`, default driver fallback `usr-04`/Eric James, vehicle `"Mercedes Sprinter VAN-04"`).
  7. Audit `CREATE_RESERVATION`, success toast, returns `true`.
- `updateRentalStatus(rentalId, newStatus)` — when setting `"Active"` from a non-active state, moves each booked quantity from `reserved` to `rentedOut` on materials; updates rental status; audit + toast. UI only uses this for Confirmed → Active ("Dispatch").
- `extendRental(rentalId, newReturnDate, reason, allowOverride?)` — checks availability of each item over `expectedReturnDate → newReturnDate` (excluding itself); if conflict and `!allowOverride`, returns `{ success: false, conflictMessage }`. On success appends `extensionHistory` record and updates `expectedReturnDate`; audit + toast. Does not recalculate rental pricing/invoice.
- `resolveOverdueRental(rentalId, cause, lateFee, waived, notes)` — appends resolution details to rental `notes`; if not waived and `lateFee > 0`, adds fee to matching invoices (`relatedReference === rentalId`) `lateFees`, `totalAmount`, `outstandingBalance`; audit + toast. Does **not** change `status`/`isOverdue`.
- `processReturnCheckIn(rentalId, returnedItems[], condition, notes)` — for each matched material: `rentedOut -= returnedQty + missingQty` (floored), `physicallyAvailable += max(0, returnedQty - damagedQty)`, `underRepair += damagedQty`, `retiredQuantity += missingQty` (missing written off), updates model `physicalCondition` to selected condition and sets `operationalStatus: "Available"`. Rental status becomes `"Returned"` only if every line has `returnedQty + missingQty >= ordered quantity`, else stays `"Active"`; sets `actualReturnDate`, `isOverdue: false`, appends notes. Audit + toast. Does not create damage reports, invoices, deposit deductions, or update line `returnedQuantity` fields.
- `restockRentalToInventory(rentalId, condition, notes)` — simpler blanket restock: for each item on rental `rentedOut -= item.quantity`, `physicallyAvailable += item.quantity`, sets physical condition + operational status Available; marks rental `Returned`, `actualReturnDate`, `isOverdue: false`, appends notes; audit `RESTOCK_TO_INVENTORY` (module Maintenance) + toast. Used by "Back to Inventory" on maintained rental orders.

#### Rental request & approval workflow functions
- `checkRentalRequestAvailability(materialId, startDate, endDate, requestedQty, excludeRequestId?)` — combines `checkMaterialAvailability` (overlapping active/confirmed rentals + serviceable stock) with open rental requests (`Pending Approval`, `Under Review`, `Approved`): overlapping request quantities and their linked `unitIds` are excluded. Individual units come from `getIndividualItemsForModel` filtered to `operationalStatus === "Available"`; returns `{ available, maxAvailable, availableUnitIds, conflictingRequestIds }`. Used by the create/resubmit form preview and by `issueRentalRequest`.
- `createRentalRequest(data)` — GM/Admin only (`manage_rental_requests`). Validates customer, purpose, dates, non-negative prices, and availability per selected material (via `resolveRequestItems`, which links the first N available individual unit IDs for each line). Generates next unique `REQ-2025-<nnn>` (max numeric suffix + 1), status `Pending Approval`, initial history event `Submitted`; audit `CREATE_RENTAL_REQUEST` (module `Rental Requests`) + toast; returns the new request or `null`.
- `reviewRentalRequest(requestId, decision, comment)` — Accountant (and admin; `review_rental_requests`). Accepts `Pending Approval` / `Under Review` requests only. `decision` is `"Approved"`, `"Under Review"` (Request Review) or `"Rejected"`; comments required for Request Review and Reject. Updates status, reviewer fields (`reviewedByName/Role/At`, `reviewComment`), sets `hasUnreadUpdate: true` + `lastUpdateByRole/Message`, appends history event (`Approved` / `Review Requested` / `Rejected`), audit (`APPROVE_RENTAL_REQUEST` / `REQUEST_RENTAL_REQUEST_REVIEW` / `REJECT_RENTAL_REQUEST`) + toast.
- `resubmitRentalRequest(requestId, data, comment?)` — GM/Admin; only for requests in `Under Review`. Re-validates availability excluding the request itself, rebuilds lines/unit IDs, sets status `Pending Approval`, clears `hasUnreadUpdate`, appends `Resubmitted` history event; audit `RESUBMIT_RENTAL_REQUEST` + toast.
- `issueRentalRequest(requestId)` — Stock Manager (`issue_rental_requests`); only status `Approved` without `linkedRentalId`. Re-validates availability/unit IDs (excluding itself), creates an active `RentalReservation` (`RNT-<max+1>`, `RES-2025-<max+1>`) carrying `rentalRequestId` and per-line `unitIds`, distributes the request's `quotedPrice` across lines, creates an Unpaid rental `Invoice` (no tax/transport/deposit), deducts `physicallyAvailable`, increments `rentedOut` and sets `modifiedBy/At`, materializes stored `trackedItems` when needed and marks linked units `Rented` (with rental id/customer/location). Updates the request with `linkedRentalId`, `linkedReservationNumber`, `issuedByName/At`, unread update + `Rental Issued` history; audit `ISSUE_RENTAL_REQUEST` + toast.
- `markRentalRequestRead(requestId)` — clears `hasUnreadUpdate`; called by GM/Admin when opening a highlighted request card/detail drawer.
- Return sync: `processReturnCheckIn` (when every line is fully returned) and `restockRentalToInventory` call `syncRentalRequestOnReturn`, setting the linked request to `Returned` with `returnedAt`, unread update + `Returned` history event; linked tracked units are reset to `Available` via `releaseRequestUnits`.

#### Logistics functions
- `createDeliveryTask(taskData)` — id `TSK-<last4 Date.now()>`, taskNumber `TASK-2025-<last4>`, prepends; audit + toast.
- `updateDeliveryTaskStatus(taskId, status, proof?, delayReason?)` — updates status, proofOfDelivery, delayReason, and sets `completedDateTime` when status `"Completed"`; audit + toast. No inventory effect.

#### Sales functions
- `createSalesOrder(orderData)` — creates order (`SO-${2085+salesOrders.length}`, `SO-2025-${85+salesOrders.length}`, invoice number `INV-2025-${4120+invoices.length}`) and a matching Invoice (`relatedType: "Sales"`, due in 14 days, payment entry if `amountPaid > 0`); audit + toast. Does not deduct stock.
- `fulfillSalesOrder(orderId)` — permanently deducts each ordered quantity from `totalOwned` and `physicallyAvailable` (floored 0); sets order `Fulfilled` + `fulfillmentDate`; audit + toast.

#### Billing functions
- `createInvoice(invoiceData)` — id `INV-${4120+invoices.length}`, invoiceNumber `INV-2025-<n>`; prepends; audit + toast.
- `updateInvoice(invoiceId, updates)` — merges and recomputes `outstandingBalance = max(0, totalAmount - amountPaid)` and `paymentStatus` (Paid/Partial/Unpaid) unless `updates.paymentStatus` explicitly passed; audit + toast.
- `deleteInvoice(invoiceId)` — removes; audit + toast.
- `recordInvoicePayment(invoiceId, amount, method, reference)` — adds to `amountPaid`, recomputes balance/status (Paid when 0, else Partial), appends payment record with id `PAY-<last4>`, timestamp, current user; audit + toast.
- `recordVerbalAgreement(invoiceId, agreedTerms, promisedDate, notes)` — sets `isVerbalAgreement` + `verbalAgreementDetails` (authorizedBy includes current user + role, agreement date); audit + toast. **No UI currently calls this.**
- `createSecurityDeposit(depositData)` — id `DEP-<len+1 padded 2>`; computes `remainingLiability = max(0, received - deducted - refunded)` and derives status if not provided; audit + toast.
- `updateSecurityDeposit(depositId, updates)` — merges, recomputes remainingLiability and (unless explicitly provided) status; audit + toast.
- `deleteSecurityDeposit(depositId)` — removes; audit + toast.
- `recordDepositDeduction(depositId, deductionAmount, explanation, deductedItems?)` — increments `deductedAmount`, reduces `remainingLiability` (floored 0), sets status `"Deducted"` if liability hits 0 else `"Partially Deducted"`, stores explanation/items; audit + toast.
- `recordDepositRefund(depositId, refundAmount)` — increments `refundedAmount`, reduces `remainingLiability`, sets status `"Refunded"`; audit + toast.

#### Maintenance functions
- `createDamageReport(reportData)` — id `DMG-${420+damageReports.length}`, reportNumber `DMG-2025-<last3>`; sets date/current user; prepends report; increments material `underRepair` by 1 and sets `operationalStatus: "Under Repair"`; increments matching customer `openDamageClaims` by 1; audit + toast. Does not decrement `physicallyAvailable`.
- `createWorkOrder(orderData)` — id `WO-${385+workOrders.length}`, number `WO-2025-<last3>`; prepends; audit + toast. Does **not** touch stock counters.
- `updateWorkOrderStatus(orderId, status, inspectionPassed?, postCondition?, notes?)` — updates work order fields and `actualCompletionDate` when Completed; **if `status === "Completed" && inspectionPassed`** then material `underRepair -= 1` (floored), `physicallyAvailable += 1`, physicalCondition = postCondition || "Good", operationalStatus = "Available"; audit + specialized toast. Otherwise audit update + toast. Always assumes 1 unit.

### 3.6 UI components by feature

#### Dashboard & reports
| File | Responsibility |
|---|---|
| `src/components/dashboard/DashboardView.tsx` | Two modes: **Operational** (default) and **CEO Executive** (default for `general_management`; toggle visible to admin/GM). Operational: welcome, KPI cards (total inventory, available, currently rented, overdue), Revenue Overview card + simple bar chart (only hidden for stock_manager), Client Reservations list (first 4 rentals), Inventory Snapshot table (first 6 materials), Needs Attention panel (overdue, low stock, inspection count). Executive: asset valuation/gross margin banner, 4 KPIs (rental revenue = sum `amountPaid` of Rental invoices; direct sales revenue = sum `amountPaid` of Sales invoices; outstanding receivables; deposit liability = sum remainingLiability), hardcoded Gross Profit by Category bars, fleet utilization/maintenance metrics, top 3 materials by list order, CSV export button (toast only). Uses props `onNavigate`, `onOpenAddMaterial`, `onOpenNewRental`. Some displayed figures/dates are hardcoded. |
| `src/components/dashboard/ReportsView.tsx` | Tabs: Financial Statement (P&L), Inventory Valuation by Category, Damage & Loss Reconciliation; period selector. KPIs use live sums (`materials`, `invoices`, `workOrders`, `salesOrders`); table rows and some figures are hardcoded. Export CSV/Print PDF only show a toast. |

#### Inventory
| File | Responsibility |
|---|---|
| `src/components/inventory/InventoryView.tsx` | Accepts optional `onNavigate` prop from `App`. 3-level drill-down: `categories` → `models` → `units`. Level 1 renders `CategoryBrowser` with category records from context. Level 2: breadcrumb, status tabs (All, Available, Low Stock, Under Repair, Archived), table/grid toggle, search, category dropdown/chips derived from context `categories`, warehouse dropdown, per-model Info (`ModelGroupOverviewModal`), Units (`IndividualUnitsView`), Edit, Archive (confirm; `can("manage_inventory")`), Add Material. Header shows a "Manage Categories" button for administrators and general management (`can("manage_categories")`) that navigates to the `Categories` module. Filters combine tab/category/warehouse/search; archived excluded except Archived tab. |
| `src/components/inventory/CategoryBrowser.tsx` | Category cards grid driven by `MaterialCategory[]` from context (`categoryRecords`); system category (`Uncategorized`) is only shown when it has non-archived materials. Uses static `CATEGORY_META` for image/highlights fallback (matched by category name) and shows the category record's own description when present; generic fallback for newly created categories. Shows model/unit counts and available/rented/repair bar. Clicking a card calls `onSelectCategory(name)`. |
| `src/components/inventory/MaterialModal.tsx` | Add/Edit material form (name, SKU code, category select populated from context `categories`, brand, model, unitOfMeasure, description, warehouse, storageLocation, totalOwned, physicallyAvailable, lowStockThreshold, minimumStock, physicalCondition, operationalStatus, daily/weekly rental, sellingPrice, replacementValue, supplier select, purchaseDate, purchaseCost, imageUrl, individually tracked checkbox). Optional `defaultCategory` prop pre-selects the category for new materials (used by Category Management "New Material"); editing hydrates all fields including category. On add generates `SKU-<last4 timestamp>` code, sends payload to `addMaterial`/`updateMaterial`. Fields like `reserved`, `rentedOut`, `awaitingInspection`, `underRepair`, `retiredQuantity` are preserved from edited material (0 for new) — no validation reconciling quantities. |
| `src/components/inventory/CategoryManagementView.tsx` | **Administrators & general management only** (`can("manage_categories")`; renders an access-restricted card otherwise). Header badge "ADMIN & GENERAL MANAGEMENT" with "New Category" action and two tabs: **Categories & Materials** and **Category History** (with record count badge). Categories tab: KPI cards (non-system categories, total materials, uncategorized materials, empty categories); master-detail layout: left searchable category list (non-system first, system `Uncategorized` last; material counts; System badge), right selected-category panel (name, description, created/updated metadata, system badge, Edit/Delete for non-system categories) with material count, "Add Materials to This Category." and "New Material" buttons, searchable materials table (material identity/archived badge, brand/location, stock, condition, Edit and Remove actions; Remove hidden for system category). Remove uses `window.confirm` then `removeMaterialFromCategory` (moves to `Uncategorized`); delete opens confirmation modal explaining material reassignment. History tab: filters `auditLogs` to category actions (`CREATE_CATEGORY`, `UPDATE_CATEGORY`, `DELETE_CATEGORY`, `ASSIGN_MATERIALS_TO_CATEGORY`, `REMOVE_MATERIAL_FROM_CATEGORY`), sorts newest first, searchable. Each record renders as its own clickable card showing action badge, timestamp, description, category/material chips, and the performing user's name/initials/role; clicking opens a detail `Modal` ("Category History Details") showing what changed, performed by (name/role), date/time, previous vs updated values, category involved, affected materials list, and log/record ids. Hosts `CategoryModal`, `AddMaterialsToCategoryModal`, `MaterialModal` (with `defaultCategory`), delete confirmation, and history detail modal. |
| `src/components/inventory/CategoryModal.tsx` | Create/edit category modal: name (required), description, inline error when context validation fails; on edit shows note that renaming cascades to materials and supplier tags; calls `addCategory` / `updateCategory`; closes only on success. |
| `src/components/inventory/AddMaterialsToCategoryModal.tsx` | Admin modal to add existing materials to a category: searchable checklist of materials not already in the target category (shows current category, brand, warehouse, stock, archived badge), checkboxes, "Select All Visible"/"Clear Visible", selected count, "Move to <category>" submit calling `assignMaterialsToCategory`. |
| `src/components/inventory/IndividualUnitsView.tsx` | Renders individual units for a model using `getIndividualItemsForModel(material, rentals)`. Breadcrumb/back, model banner with KPI strip (total, available, rented, repair, daily rate), Group Info button, search/status/condition filters, table/grid view. Table shows unit tag/serial, click-to-copy barcode, status badge, condition badge, location/client, rental count/last rented, last inspection, notes. "Update" (only `can("manage_inventory")`) opens edit modal for condition, operational status, location, notes (writes via `updateIndividualItem` + sets lastInspectionDate); `copyToClipboard` toast. |
| `src/components/inventory/ModelGroupOverviewModal.tsx` | Tabs: **Group Inventory & Availability** (KPI strip, deployment meter, condition breakdown from generated units, metadata); **Rental & Company History** (hidden for stock_manager; bookings/days/units stats + company summary table from `calculateModelFinancialAnalytics`); **Damage & Maintenance** (associated work orders + damage reports); **Admin Financial Analytics** (only if `can("view_financials") || admin`; purchase cost, rental revenue, maintenance cost, net profitability/ROI, price history table, financial timeline). "View All physical items" button calls `onViewIndividualItems`. |

#### Rentals
| File | Responsibility |
|---|---|
| `src/components/rentals/RentalsView.tsx` | Header + "New Rental Reservation" (`can("manage_rentals")`), tabs All/Active/Confirmed/Overdue (with overdue count badge), search, List/Calendar toggle. List columns: reservation #, customer, rental window/duration, item summary, cost & deposit and payment (both hidden for stock_manager), status, actions (Dispatch for Confirmed if `can("manage_rentals")`, Extend icon, Resolve Overdue when overdue, View). Detail `Drawer`: contract/status banner, materials list, billing & deposits block (hidden for stock_manager), delivery address, internal notes. Hosts `RentalReservationModal`, `RentalExtensionModal`, `OverdueResolutionModal`. |
| `src/components/rentals/RentalReservationModal.tsx` | Reservation builder: customer, start/return `datetime-local`, computed duration days, embedded `MaterialSelectorSection mode="rental"` (live availability), fulfillment mode (delivery adds $150; pickup), address, assigned driver/courier select, financial block (deposit, advance payment, estimated total — hidden for stock_manager but defaults still submitted), notes. Computes subtotal (daily rate × qty × days), 8.5% tax after discount, transport, total, balance, payment status. Calls `createRentalReservation`; closes only if returns `true`. |
| `src/components/rentals/RentalCalendar.tsx` | Calendar/list of rentals with Day/Week/Month/Year views, previous/next/Today navigation, category (derived from context `categories`)/status/warehouse filters; click a rental calls parent `onSelectRental`. Uses fixed reference date June 18 2025; month view hardcodes `2025-06-${day}` strings; week view only shows June 16–22; year view shows hardcoded event counts; day view lists all filtered rentals. |
| `src/components/rentals/RentalExtensionModal.tsx` | Extension form (new return datetime, reason, summary); calls `extendRental`; shows conflict alert with "General Management Authorization" override checkbox that re-submits with `managerOverride = true`. Blocks financial summary for stock_manager. |
| `src/components/rentals/OverdueResolutionModal.tsx` | Root-cause select (company transport/courier/customer/force majeure/dispute), contact attempts, promised return date, late fee amount, waive checkbox (stock_manager always waives), investigation notes. Calls `resolveOverdueRental`. |
| `src/components/rentals/MaterialPickerModal.tsx` | 2-line re-export of `../common/MaterialPickerModal` (legacy import compatibility). |
| `src/components/rentals/RentalRequestsView.tsx` | Role-adaptive module `RentalRequests` (all roles; stock manager allowed). Header + role-specific KPI cards + tabs + search + request cards grid. Admin/GM: Updated / Pending / Under Review / Approved tabs, unread updates sorted first and highlighted (amber ring + UPDATED + bell callout), "New Rental Request", "Edit & Resubmit" for `Under Review`, unread sidebar/banner count. Accountant ("Rental Approvals"): defaults to `Pending Approval`, "Review" action on pending/under-review cards, sees all requests incl. comment callouts. Stock Manager: sees only `Approved` requests with tabs All Approved / Awaiting Issue / Issued Rentals, "Process Rental" confirmation modal (shows quantities + linked unit IDs, deducts stock via `issueRentalRequest`), finance hidden on cards/KPI. Hosts create/resubmit modal, review modal, issue confirmation modal and detail drawer. Search spans id, customer, purpose, requester, notes, material names/codes/IDs, unit IDs and linked rental. |
| `src/components/rentals/RentalRequestModal.tsx` | Create/edit-resubmit request form: customer, purpose, rental start/return datetimes with computed duration, actual price + quoted price (auto-suggested catalog estimate until manually edited, computed margin), embedded `MaterialSelectorSection mode="rental"`, and an "Individual Unit Linkage & Request Availability" preview using `checkRentalRequestAvailability` showing per-line availability and unit ID chips. Notes; resubmission note when editing; calls `createRentalRequest` / `resubmitRentalRequest`. |
| `src/components/rentals/RentalRequestReviewModal.tsx` | Accountant review modal showing request summary (customer, period, materials, actual/quoted/margin) and three decision options (Approve / Confirm, Request Review, Reject); comment/reason required for Request Review & Reject; calls `reviewRentalRequest`. |
| `src/components/rentals/RentalRequestDetailDrawer.tsx` | Read-only drawer: status/update banner (+ inline Review / Edit & Resubmit / Process Rental actions when handlers passed), request metadata (customer, period, requester, reviewer, purpose), materials with linked individual unit IDs, pricing snapshot (hidden for stock manager), notes, linked rental block (id, reservation #, issued by/at, returned at, Open in Rentals) and complete chronological history timeline (actor, role, action badge, status transition, comment, timestamp). |

#### Maintenance / returns
| File | Responsibility |
|---|---|
| `src/components/maintenance/MaintenanceView.tsx` | Header actions "File Damage Report" + "New Work Order" (`can("manage_maintenance")`). KPI strip: items under repair, active (non-completed) work orders, damage reports count, maintained orders awaiting restock. Tabs: **Repair Work Orders** (table with material, technician, priority, cost, final inspection, status, actions: "Back to Inventory" for non-completed → `BackToInventoryModal`; "Update" → `WorkOrderModal` with order; completed rows show "Restocked"), **Damage Reports** (cards), **Maintained Orders** (Active/Overdue/Returned rentals; All/Awaiting/Restocked filter + search; actions Back to Inventory or Checklist → `ReturnCheckInModal`). Hosts all maintenance modals. |
| `src/components/maintenance/ReturnCheckInModal.tsx` | Per-item returned/missing/damaged quantity inputs, overall condition select, read-only receiving inspector, notes; calls `processReturnCheckIn`. |
| `src/components/maintenance/DamageReportModal.tsx` | Single-select damaged equipment (`MaterialSelectorSection mode="maintenance"`), related rental, read-only customer, severity, suspected cause, responsibility assessment, description, estimated repair cost, proposed customer charge (auto-set as ~40%/35% of replacement/purchase value when material changes), handler name defaults. Calls `createDamageReport`. (Dispute status state exists but no visible input; defaults "Agreed".) |
| `src/components/maintenance/WorkOrderModal.tsx` | Create or update repair work order: single-select equipment (disabled when updating), technician/shop, priority, status (Draft, In Progress, Awaiting Parts, Ready for Inspection, Completed), work performed, parts/labor cost + total, final inspection checkbox (auto-sets Completed) + post-repair condition. Create calls `createWorkOrder`; update calls `updateWorkOrderStatus(orderId, status, finalInspectionPassed, postCondition, workPerformed)`. |
| `src/components/maintenance/BackToInventoryModal.tsx` | Shared restock flow for either a work order or a rental order (`rentalOrder` takes precedence if both). Shows items, condition selector (New/Excellent/Good/Fair), inspection notes. Rental: calls `restockRentalToInventory`; Work order: calls `updateWorkOrderStatus(id, "Completed", true, condition, notes)`. |

#### Customers & suppliers
| File | Responsibility |
|---|---|
| `src/components/customers/CustomersView.tsx` | KPI cards (total customers, VIP count, sum of `currentBalance`, sum of `securityDepositHeld`), filter tabs All/Companies/Individuals/VIP, search, table/grid modes, Add Customer (`can("manage_inventory")`), row actions view 360° (`CustomerProfileDrawer`) / edit (`CustomerModal`). Uses `CustomerModal` + `CustomerProfileDrawer`. |
| `src/components/customers/CustomerModal.tsx` | Add/edit customer: name, type (Company/Individual), contactPerson, VAT/tax ID, phone, email, address, status (Active/VIP/Under Review/Restricted), contractSigned checkbox, notes. Calls `addCustomer`/`updateCustomer`. |
| `src/components/customers/CustomerProfileDrawer.tsx` | 360° drawer: contact/VAT/outstanding/deposit header, tabs Rentals / Sales Orders / Invoices & Payments / Damage Claims filtered from context collections by `customerId`, plus address/notes. Computes outstanding and deposit totals from invoice/deposit records (not the customer static fields). |
| `src/components/customers/SuppliersView.tsx` | Supplier KPIs (count, supplied categories count — static "10" KPI value, total purchases, outstanding), search, category filter derived from context `categories`, table/grid modes, Add Supplier (`can("manage_inventory")`), edit. |
| `src/components/customers/SupplierModal.tsx` | Add/edit supplier: companyName, contactPerson, phone, email, address, `suppliedCategories` (comma-separated string → array), warrantyTerms, notes. Calls `addSupplier`/`updateSupplier`; new suppliers get `isArchived: false`. |
| `src/components/customers/CustomersSuppliersView.tsx` | **Orphaned (not imported anywhere).** Combined tab/section view for customers and suppliers using the same modals/drawer. Kept from earlier iteration. |

#### Sales
| File | Responsibility |
|---|---|
| `src/components/sales/SalesView.tsx` | KPI strip (total sales revenue = sum `totalAmount`, accumulated gross profit = sum `grossProfit`, open fulfillment count = orders with status Confirmed), tabs All/Confirmed/Quotations/Fulfilled, search, sales order table with items, total, gross profit, payment badge, order status, Fulfill Order action for Confirmed (`can("manage_sales")`), "Completed" text otherwise. "New Sales Order" (`can("manage_sales")`). |
| `src/components/sales/SalesOrderModal.tsx` | Customer select, order status (Confirmed/Quotation/Fulfilled), `MaterialSelectorSection mode="sales"` (availability = `physicallyAvailable`), payment method, amount paid, computed subtotal, discount, 8.5% tax, gross profit (subtotal − discount − purchase cost basis), payment status, notes. Calls `createSalesOrder` (invoice auto-created). Does not itself deduct stock; fulfillment happens separately. |

#### Billing & deposits
| File | Responsibility |
|---|---|
| `src/components/billing/BillingView.tsx` | KPIs (receivables = sum outstandingBalance, collected = sum amountPaid, deposit liability = sum remainingLiability, overdue invoices relative to fixed date 2025-06-18). Tabs All Invoices / Unpaid / Partially Paid / Paid / Security Deposits Vault. Invoice table with Record Pay, Edit, Delete (all `can("manage_billing")`). Deposit vault table with Deduct, Refund, Edit, Delete (all gated). Inline delete confirmation `Modal`s. Inline deposit action modal: deduct uses embedded `MaterialSelectorSection mode="billing"` to pick damaged materials and auto-calculates deduction = min(remaining liability, sum replacement/purchase values × qty); refund shows amount input. Hosts all billing modals. |
| `src/components/billing/PaymentModal.tsx` | Payment amount (defaults to outstanding balance), method (Bank Transfer/Credit Card/Cash/Mobile Payment), reference; calls `recordInvoicePayment`. |
| `src/components/billing/CreateInvoiceModal.tsx` | Customer, relatedType (Damage Assessment, Rental Surcharge, Consumables & Materials, Service & Labor, General Billing), related reference, due date, `MaterialSelectorSection mode="billing"` lines valued at replacement/purchase cost, damage/late/transport fees, discount, 5% VAT, payment status toggle (Unpaid/Partial/Paid auto-fills amount), method, amount paid, notes. Calls `createInvoice`. |
| `src/components/billing/EditInvoiceModal.tsx` | Edits customer, related type/reference, due date, total amount, amount paid, payment status, notes; recomputes status from totals; calls `updateInvoice`. |
| `src/components/billing/CreateDepositModal.tsx` | Adds deposit record: customer (auto-matches a rental reference), rental reference, received amount/date, status, already deducted/refunded, explanation; shows computed remaining liability; calls `createSecurityDeposit`. |
| `src/components/billing/EditDepositModal.tsx` | Edits deposit customer, rental ref, amounts, status, received date, explanation; shows computed remaining; calls `updateSecurityDeposit`. |

#### Admin / users
| File | Responsibility |
|---|---|
| `src/components/admin/UsersRolesView.tsx` | Role definition cards for all 6 roles with "Switch Role" actions; team user accounts table with search (name/email/branch/id/phone/jobTitle/department), role filter, Add User button (always visible), view profile dossier modal, "Assume User" (current user highlighted), delete (disabled for active user via context check). |
| `src/components/admin/UserModal.tsx` | Full user provisioning form: live identity badge preview with custom initials, name, work email, phone, job title, department (presets + custom input), role cards (6 roles), branch preset/custom, status Active/Pending/Suspended, password + confirm + show/hide + generate 12-char random + strength meter, notes, "auto switch to this user" checkbox. Validation: name required, email must include `@`, password ≥6 chars and matching. Calls `addUser`, optionally `assumeUser`, resets and closes. |
| `src/components/admin/AuditLogView.tsx` | **Orphaned.** Search + module filter over `auditLogs`, table rendering user/role/action/module/description/timestamps. |
| `src/components/admin/SettingsView.tsx` | **Orphaned.** Local-only settings screen (grace period, default tax, alerts, deposit policy, warehouses list); Save shows toast only. No context state. |

#### Logistics (orphaned UI)
| File | Responsibility |
|---|---|
| `src/components/logistics/LogisticsView.tsx` | **Orphaned** (not rendered in `App.tsx`, no sidebar item). Would list delivery tasks (filtered to current user if driver/courier), tabs All/Assigned/In Transit/Completed/Failed & Disputed, search, task cards with cargo manifest, POD/delay display, status actions (`Assigned → In Transit`, `In Transit → Complete & Sign POD`, `Report Failed`), schedule task button (`!isDriverOrCourier && can("manage_rentals")`). |
| `src/components/logistics/DeliveryTaskModal.tsx` | Create delivery/collection task: type, rental reference (pre-fills customer/address), destination, carrier type (Driver/Courier) with preset assignee/vehicle, schedule datetime, instructions. Calls `createDeliveryTask`; **manifest materials are hardcoded** to two items. |
| `src/components/logistics/ProofOfDeliveryModal.tsx` | Recipient name, notes, transit-damage checkbox + discrepancy text, timestamp; calls `updateDeliveryTaskStatus(task.id, "Completed", proof, delayReason)`. |

### 3.7 "API endpoints / database / authentication" — where they actually are
- **API / database:** none. The equivalent of a data layer is `src/context/AppContext.tsx` state + functions and `src/data/mockData.ts`. If a backend is introduced, the natural seam is replacing context function bodies and initial state with API calls while keeping the `AppContextType` surface stable.
- **Authentication / authorization:** simulated entirely in `AppContext` (`currentUser`, `switchUserRole`, `assumeUser`, `can`) and UI gating (`can(...)`, `currentUser.role` checks in `App.tsx`, `Sidebar.tsx`, `Topbar.tsx`, dashboards, modals). Passwords are never verified; stored as a mask string.

---

## 4. Implemented Changes (history & behavior)

### 4.1 Git history summary (branch `update/first-feedback`)
| Commit | Summary of change |
|---|---|
| `0f421f5` | Added client documentation and HTML/analysis docs under `docs/` (no app code changed). |
| `5e4acd1` | Responsive UI pass across ~46 src files: mobile drawer sidebar, Topbar hamburger, responsive grids/tables, modal sizing, Icons additions (`menu`, `userCheck`, `mapPin`, `fileText`, etc.). |
| `a544fe1` | Major template consolidation: added `CreateDepositModal`, `EditDepositModal`, `EditInvoiceModal`; removed `StockHistoryDrawer`, `StockMovementModal`, `VerbalAgreementModal`; reworked `BillingView`, `DashboardView`, `MaintenanceView`, `BackToInventoryModal`, `RentalsView`/modals, `AppContext` (deposit CRUD, etc.), GitHub Pages deploy workflow, public logo/404. |
| `e687ad4` | Comprehensive user provisioning: `UserModal` (618 lines), expanded `UsersRolesView` (searchable table, profile dossier, impersonation), `addUser`/`deleteUser`/`assumeUser` in context, extended `User` type + mock users, audit logging for user creation/deletion. |
| `b45d1a3` | Maintenance "Back to Inventory" action with condition selection (`BackToInventoryModal` rewrite), `restockRentalToInventory`, Maintenance "Maintained Orders" tab, cleanup of returned rentals. |
| `f3b038f` | Reusable material selection across modules: `MaterialSelectorSection` + expanded `MaterialPickerModal`; integrated into Rental Reservation, Sales Order, Create Invoice, Billing deposit deduction, Damage Report, Work Order; `App.tsx` / UI cleanup. |
| `62072cd` | Expanded inventory catalog to 69 materials across 10 categories with pricing, category filters, combined search, warehouse filter, date-based availability checks. |

### 4.2 Features implemented in the current code
1. **Inventory 3-level browser** (`InventoryView` → `CategoryBrowser` → model table/grid → `IndividualUnitsView`), model info/analytics modal, add/edit/archive material, per-model derived units with edit condition/status/location/notes, barcode copy.
2. **Rental booking with conflict prevention**: `RentalReservationModal` uses `checkMaterialAvailability`; `createRentalReservation` rejects unavailable quantities, reserves stock, creates invoice/deposit/delivery task; `RentalsView` list/calendar, drawer details, Dispatch, Extension with collision warning + manager override, Overdue resolution with late-fee posting.
3. **Reusable material picker/selector** for rental, sales, billing, maintenance modes with live availability/stock, filters, search, quantity clamping, price hiding for stock managers.
4. **Customer & supplier management** with add/edit, KPIs, search/filter, customer 360° drawer (rentals, sales, invoices, claims).
5. **Sales orders** creation with auto-invoice and gross-profit calculation; fulfillment deducts stock.
6. **Billing & invoices**: create/edit/delete, payment recording with payment history, status recomputation, security deposit vault CRUD, deposit deduction (based on selected damaged materials) and refund.
7. **Maintenance**: repair work orders create/update, final inspection release; damage reports create/list; return check-in checklist with per-item quantities; "Back to Inventory" restock with condition selection for both work orders and active rental orders; maintained-orders filters.
8. **Dashboards & reports**: operational vs executive dashboard modes, live KPI computations from state, reports tabs with live KPI sums and static tables.
9. **RBAC & users**: 6 role definitions, `can()` permission checks throughout, Topbar role switch, users table with search/filter, user creation with validation/password generator/avatar preview/status/branch/department, impersonation (`assumeUser`), delete guard, audit log entries.
10. **Cross-cutting**: toast notifications, in-memory audit log for all mutations, responsive layout (mobile drawer sidebar, hamburger, responsive tables/grids), global quick-action modals from App.
11. **Build/deploy**: Vite build, GitHub Pages workflow (push to `main`), `public/404.html` redirect.
12. **Category Management for administrators & general management**: dynamic `categories` collection in `AppContext` (`MaterialCategory[]`, seeded with the 10 catalog categories + protected system `Uncategorized`), `manage_categories` permission (allowed for `admin` and `general_management`), context functions `addCategory`/`updateCategory`/`deleteCategory`/`assignMaterialsToCategory`/`removeMaterialFromCategory` with validation, rename cascade to materials + supplier tags, deletion reassignment to `Uncategorized`, audit logging and toasts. New `Categories` ("Category Management") screen for administrators and general management, reachable from the ADMINISTRATION sidebar group and from a "Manage Categories" button in `InventoryView`; left category list + right category detail panel with assigned materials and add/edit/remove material actions. Category event audit records now include timestamp, user name/role, action, description, previous/new values and optional `categoryName`/`affectedMaterials` metadata; Category Management has a **Category History** tab with one clickable card per record and a detail modal showing what changed, who made the change, date/time, previous/updated values, category and materials involved. New modals `CategoryModal`, `AddMaterialsToCategoryModal`; `MaterialModal` got dynamic category options and `defaultCategory`. All category dropdowns/chips/filters now derive from context categories (`InventoryView`, `CategoryBrowser`, `MaterialPickerModal`, `RentalCalendar`, `SuppliersView`). `Material.category` widened from a union to `string`; `Icons.tsx` gained a `tag` icon used for Category Management navigation/UI.

13. **Material Rental Request & Approval Workflow** (new in this change): added `rentalRequests` state + seed data; permissions `manage_rental_requests` (admin/GM), `review_rental_requests` (accountant, admin), `issue_rental_requests` (stock manager, admin); GM/Admin submit requests with purpose, rental period, customer, actual price, quoted price, notes and material lines linked to existing `materialId`s and individual `unitIds`; requests get unique `REQ-2025-nnn` IDs and statuses Pending Approval → Under Review / Approved / Rejected → Returned; Accountant review modal supports Approve/Confirm, Request Review (with comments back to GM/Admin, who can Edit & Resubmit) and Reject (with reason); full per-request history timeline (submitter, reviewer, decisions, comments, timestamps); unread-update notification count on Sidebar (`Rental Requests` / `Rental Approvals`) and Topbar bell, highlighted amber request cards with sorted unread-first ordering; Stock Manager sees only Accountant-approved requests and processes them (`issueRentalRequest`) which creates an active rental + Unpaid invoice, deducts `physicallyAvailable`, increments `rentedOut`, materializes/marks linked tracked units `Rented`, and marks the request issued; return check-in/restock flows mark the linked request `Returned` and release units. New module `RentalRequests` wired in `App.tsx`, `Sidebar.tsx`, `Topbar.tsx`; new files `RentalRequestsView`, `RentalRequestModal`, `RentalRequestReviewModal`, `RentalRequestDetailDrawer`, `src/utils/rentalRequestUtils.ts`.

### 4.3 Removed/legacy items to be aware of
- `StockMovementModal`, `StockHistoryDrawer` and `VerbalAgreementModal` were removed in `a544fe1`; the corresponding context functions `recordStockMovement` and `recordVerbalAgreement` remain but have **no UI entry point**.
- `components/rentals/MaterialPickerModal.tsx` is only a re-export shim for imports that used to live under `rentals/`.
- Orphaned views listed in §6.3 are still present and compile.

---

## 5. Development Guidelines

### 5.1 Commands (Windows PowerShell friendly)
- Dev server: Vite is already expected to run in Figma Make on `$PORT` (default `8443`); locally `npm run dev` / `pnpm dev`.
- Build: `npm run build` (runs `vite build`; there is no `tsc` step in the build script).
- Type check manually: `npx tsc --noEmit` (tsconfig is `strict`, `noEmit`).
- Format: `npm run format` (oxfmt).
- Preview: `npm run preview`.
- Package managers: `.mise.toml` pins Node 22 + pnpm 10.34.3 and `pnpm-lock.yaml` exists; `package-lock.json` also exists and CI (`.github/workflows/deploy.yml`) uses `npm install`. Be consistent with whichever you use and avoid changing lockfiles unnecessarily.
- There is **no lint script and no test suite** configured.

### 5.2 Code conventions
- **Components:** one component per file; `export const ComponentName: React.FC<Props> = (...) => { ... };` followed by `export default ComponentName;` (existing pattern). Props interfaces are declared in the same file (except shared picker types). Use `React.FC` and explicit prop interfaces.
- **Imports:** existing code uses relative imports (`../../context/AppContext`, `../common/Modal`). The `@/*` alias exists in `tsconfig.json`/`vite.config.ts` but is currently unused — prefer relative imports for consistency.
- **Access to state:** always `const { ... } = useApp();` inside components rendered under `AppProvider`. Never mutate arrays/objects in place; context functions create new objects/arrays.
- **Side effects / feedback:** context mutation functions own audit logging (`logAudit`) and toasts (`showToast`). Components may add extra `showToast` for UI validation (e.g., empty selection) or clipboard events.
- **No comments:** `AGENTS.md` says do not add comments unless asked. Match existing style.
- **Strings with apostrophes:** use double quotes (or escape) as required by `AGENTS.md`.
- **Styling:** Tailwind v4 utilities inline in JSX. Recurring visual language:
  - Page background `#f8faf7`, text `#18352b`, sidebar `#123d32`, primary buttons `bg-emerald-950 hover:bg-emerald-900`, accent amber (`bg-amber-400`, `text-amber-400`), cards `bg-white rounded-2xl border border-gray-200 shadow-2xs p-4/6`.
  - Most text is small: `text-xs`, `text-[10px]`/`text-[11px]` labels; headings use `font-display`.
  - Tables: wrapper `bg-white rounded-2xl border ... overflow-hidden`, inner `overflow-x-auto`, `min-w-[...]` tables, `thead` `bg-gray-50/80 text-[10px] uppercase font-bold text-gray-500`, rows `divide-y divide-gray-100`.
  - Use shared `Badge`, `StatCard`, `Modal`, `Drawer`, `Icon`, `Toast` primitives rather than creating new primitives.
- **Icons:** add new names to `IconName` union and an SVG entry in `iconMap` in `src/components/common/Icons.tsx`.
- **Styling additions:** global CSS/keyframes go in `src/index.css` (CSS `@import` lines must stay first; Tailwind first then font-face/custom CSS).
- **Dates/identifiers:** the app's demo world is fixed around June 2025. New seed/mock records should follow those formats (`YYYY-MM-DD`, `YYYY-MM-DDTHH:mm`, ids like `MAT-2025-xx`, `RNT-xxxx`, `RES-2025-xxxx`). Note many UI strings are intentionally static.
- **IDs generated in context** use length-based counters (e.g., `MAT-2025-${materials.length + 1}`, `INV-${4120 + invoices.length}`). If you add create functions, follow the same pattern or improve carefully (see collision caveat §6.4).

### 5.3 Business rules & invariants to preserve
- **Stock accounting (per material):** `totalOwned` includes all owned units; `physicallyAvailable` = ready-to-dispatch; `reserved` = confirmed bookings not yet dispatched; `rentedOut` = dispatched units; `awaitingInspection` = post-rental hold; `underRepair` = workshop; `retiredQuantity` = written-off/decommissioned. Existing mutations:
  - Reservation creation: `reserved += qty`, `physicallyAvailable -= qty`.
  - Dispatch (status → Active): `reserved -= qty`, `rentedOut += qty`.
  - Return check-in: `rentedOut -= (returned + missing)`, `physicallyAvailable += (returned - damaged)`, `underRepair += damaged`, `retiredQuantity += missing`.
  - Restock rental: `rentedOut -= qty`, `physicallyAvailable += qty`.
  - Sales fulfillment: `totalOwned -= qty`, `physicallyAvailable -= qty`.
  - Damage report: `underRepair += 1`, operationalStatus "Under Repair".
  - Work order completed + inspection passed: `underRepair -= 1`, `physicallyAvailable += 1` (1 unit per work order).
  - Availability = `(totalOwned - underRepair - awaitingInspection - retiredQuantity) - sum(quantity of overlapping non-Cancelled/Returned/Draft rentals)`.
- **Permission gating:** use `can("...")` for action buttons; `Permission` already includes `approve_write_offs`, `record_verbal_agreement`, `view_executive_dashboard`, `view_all`, `driver_portal`, `courier_portal` which are rarely/never checked in current UI. Avoid adding new role literals; extend `can()` if a new capability is needed. If adding a role or permission, update `UserRole`/`Permission` in `types` + `AppContext`, the role cards in `UsersRolesView`, `UserModal`, and possibly the Topbar roles list.
- **Stock manager (and role) restrictions:** `stock_manager` is blocked from modules in `App.tsx` and filtered in `Sidebar.tsx`; financial amounts are hidden in Rentals, MaterialPicker/Selector, Model overview rentals tab, dashboard revenue section, etc. Preserve these conditional hides on new financial UI.
- **No direct stock overwrite:** prefer context actions to direct `updateMaterial` edits for transactional flows; `MaterialModal` is the only current direct stock editor.
- **Audit & toast:** all state-changing context functions should log an audit entry and show a toast (follow existing signature/action naming, e.g., uppercase snake action names).
- **Categories are dynamic:** do not hardcode category arrays in new UI. Read `categories` from `useApp()`, use `category.name` for `Material.category` values, and include the `"All"` option where relevant. The `Uncategorized` system category (`isSystem: true`) must remain protected: it cannot be renamed/deleted, and `deleteCategory` / `removeMaterialFromCategory` move materials there instead of deleting them. Category changes are available to administrators and general management via `can("manage_categories")`; rename cascades through materials and supplier category tags, delete strips the name from supplier tags.
- **Rental request workflow invariants:** only GM/Admin (`manage_rental_requests`) submit/resubmit requests; only the Accountant (`review_rental_requests`) can approve, request review, or reject; only the Stock Manager (`issue_rental_requests`) can process approved requests into rentals. Requests must stay linked to existing `materialId`s and individual `unitIds`; creation, resubmission and issuance all re-validate availability via `checkRentalRequestAvailability` (blocking unavailable, already-rented, in-repair/inspection and already-requested units for overlapping periods). Only status `Approved` (without `linkedRentalId`) may be issued. Issuance must deduct `physicallyAvailable`, increment `rentedOut`, mark linked units `Rented`, create the active rental + invoice, and set `linkedRentalId`. Accountant/Stock Manager updates set `hasUnreadUpdate: true` for GM/Admin notification; returning the linked rental sets request status `Returned` and releases units.
- **Reusable selection:** any new form needing materials should embed `MaterialSelectorSection` with the appropriate mode rather than re-implementing item selection. Modes: `rental` (requires `startDate`/`expectedReturnDate` for availability), `sales`, `billing` (replacement value), `maintenance` (single selection via `singleSelection` + `onSelectMaterial`).

### 5.4 Adding features — practical checklists
**New navigable module/view:**
1. Create `src/components/<domain>/<Name>View.tsx` with named + default export.
2. Add a nav item in `Sidebar.tsx` `allNavGroups` with a valid `IconName` and badge if needed.
3. Import and conditionally render it in `App.tsx` based on `activeModule`; add to `restrictedModules` for stock_manager if appropriate.
4. Add permission checks (`can(...)`) for write actions; ensure `Permission` supports them if new.
5. If it needs new data, extend `types/index.ts`, `mockData.ts`, and `AppContext` state/interface/value/deps.

**New entity/collection in context:**
1. Define interface in `src/types/index.ts`.
2. Export initial array in `src/data/mockData.ts`.
3. Add `useState` in `AppProvider`, expose in `AppContextType`, include in `useMemo` value and dependency array.
4. Add mutation functions that use immutable updates + `logAudit` + `showToast`.
5. Consume via `useApp()`.

**New form/modal:** follow the `Modal` + local state + `useEffect` to hydrate from edit prop + `useApp()` mutation pattern; reset state on close where appropriate; guard required fields.

**New icon:** add to `IconName` and `iconMap` in `Icons.tsx`.

**Adding material fields:** update `types/index.ts` → `mockData.ts` samples → `MaterialModal` form payload/hydration → any display components (InventoryView, ModelGroupOverviewModal, etc.). Remember `MaterialModal` builds an explicit payload; new fields won't be saved unless included.

---

## 6. Current Project Status

### 6.1 Completed & reachable features
- Dashboard (Operational + CEO Executive) and Executive Reports.
- Inventory: category browser, model catalog (table/grid, filters, search, archived tab), add/edit/archive material, model group overview (inventory/rentals/maintenance/financials), individual units listing/search/filter/copy barcode/edit fields.
- Rentals: list/calendar (Day/Week/Month/Year), create reservation with live date availability, detail drawer, dispatch to Active, extension with collision detection + GM override, overdue resolution with late fee posting.
- Rental Requests & Approvals: role-adaptive module for GM/Admin submission with linked material + individual unit IDs, Accountant review inbox (Approve/Confirm, Request Review with comments, Reject with reason), Edit & Resubmit flow, status tracking (Pending Approval, Under Review, Approved, Rejected, Returned), unread-update sidebar/topbar notifications with highlighted cards, complete history drawer, and Stock Manager processing that deducts available stock, marks units rented and creates the rental + invoice; rental return flows mark linked requests Returned.
- Customers: list/KPIs/search/filter/table-grid, add/edit, 360° drawer.
- Suppliers: list/KPIs/search/category filter/table-grid, add/edit.
- Sales: list/KPIs/search/tabs, create order + invoice with tax and gross profit, fulfill order (stock deduction).
- Billing: invoices list/tabs/search, create/edit/delete, record payments, security deposit vault CRUD/deduct/refund.
- Maintenance: work orders create/update, damage report filing/list, return check-in, maintained orders list, Back to Inventory restock (rental or work order) with condition.
- Users & Roles: role cards/switching, user search/filter table, add user (validation, password generator, avatar, branch, department, status), profile dossier, assume user, delete user (guarded).
- Category Management (administrators & general management): create/edit/delete categories, rename cascade, delete reassignment to `Uncategorized`, category list with material counts, per-category materials table, add existing materials via the "Add Materials to This Category." modal, create new material prefilled with category, edit material, remove material from category, and browse a searchable Category History list of clickable audit cards with a full detail modal; dynamic categories consumed by inventory browse, material picker, rental calendar filters, and supplier filters.
- Global: role switcher in Topbar, notifications for overdue/low stock, toast feedback, in-memory audit log on mutations, responsive sidebar/topbar/layout, GitHub Pages deployment config.

### 6.2 Built in context but not exposed in UI (no trigger / no screen)
- `recordStockMovement` and `StockMovement` ledger — no screen or action currently records movements. `initialStockMovements` only seeds 3 rows.
- `recordVerbalAgreement` + Invoice verbal agreement fields — the former `VerbalAgreementModal` was removed; no UI sets it.
- Logistics screens (`LogisticsView`, `DeliveryTaskModal`, `ProofOfDeliveryModal`) and `deliveryTasks` — no nav/route; reservations with delivery still auto-create delivery tasks, and `initialDeliveryTasks` exist, but users cannot view or manage them.
- `AuditLogView` — category audit events are visible in the Category Management History tab, but there is no global audit screen (`AuditLogView` remains unreachable).
- `SettingsView` — exists standalone, not wired.
- `CustomersSuppliersView` — combined view not wired (separate CustomersView/SuppliersView are used instead).
- `view_all`, `approve_write_offs`, `record_verbal_agreement`, `driver_portal`, `courier_portal`, `view_executive_dashboard` permissions are defined but not checked by `can()` anywhere in current components (only `manage_inventory`, `manage_rentals`, `manage_billing`, `manage_sales`, `manage_maintenance`, `view_financials`, `manage_users` are used, and `manage_users` only declared).

### 6.3 Reachability / navigation map
| Module key | Rendered view | Reachable via Sidebar? | Notes |
|---|---|---|---|
| `Dashboard` | `DashboardView` | Yes | Default module. |
| `Inventory` | `InventoryView` | Yes | Stock manager allowed. |
| `Rentals` | `RentalsView` | Yes | Stock manager allowed. |
| `RentalRequests` | `RentalRequestsView` | Yes — all roles (label "Rental Approvals" for Accountant) | Stock manager allowed; Admin/GM submit & resubmit, Accountant reviews, Stock Manager processes approved requests. |
| `Customers` | `CustomersView` | Yes (hidden for stock_manager) | Blocked for stock_manager in App. |
| `Suppliers` | `SuppliersView` | Yes (hidden for stock_manager) | Blocked for stock_manager in App. |
| `Sales` | `SalesView` | Yes | Blocked for stock_manager. |
| `Billing` | `BillingView` | Yes | Blocked for stock_manager. |
| `Maintenance` | `MaintenanceView` | Yes | Blocked for stock_manager. |
| `Reports` | `ReportsView` | Yes | Blocked for stock_manager. |
| `Users` | `UsersRolesView` | Yes | Blocked for stock_manager. |
| `Categories` | `CategoryManagementView` | Yes — administrators & general management (ADMINISTRATION group) | Guarded in App (`can("manage_categories")`); other roles redirected to Dashboard if selected. Also linked from InventoryView "Manage Categories" button for administrators & general management. |
| — | `LogisticsView` | **No** | Not imported by App, no Sidebar item. |
| — | `CustomersSuppliersView` | **No** | Not imported by App. |
| — | `AuditLogView` | **No** | Not imported by App. |
| — | `SettingsView` | **No** | Not imported by App. |

### 6.4 Known issues, gaps & gotchas
**Architecture / wiring**
1. **No persistence:** refreshing the browser restores `mockData`; nothing is written to `localStorage`/backend. `currentUser` resets to stock_manager (Maya Chen).
2. **No routing:** module is component state; browser back/forward/deep links don't work.
3. **Global search is inert:** `Topbar` calls `onSearch` → `App` `setGlobalSearch`, but `globalSearch` is never read or passed to any view. Search placeholders mention customers/invoices but nothing happens. `Topbar` also includes a `⌘K` hint without shortcut handling.
4. **Orphaned modules:** `LogisticsView` (plus its modals), `CustomersSuppliersView`, `AuditLogView`, `SettingsView` are unreachable. In particular, drivers/couriers have `can()` only for portal permissions and the only portal UI (`LogisticsView`) is unreachable; Topbar role switcher offers only admin/general_management/stock_manager/accountant (use Users page `Switch Role`/`Assume User` to access driver/courier). Non-stock-manager roles (driver/courier/accountant) still see most Sidebar items and module content read-only where `can()` gates actions, because only `stock_manager` is filtered in `Sidebar`/`App`.
5. **Role differences & UI gating:** `can("manage_inventory")` is used to gate Add Customer/Add Supplier, so the accountant cannot add them and stock managers never see those views; there is no `manage_customers`/`manage_suppliers` permission. `Accountant` can't open Maintenance/Inventory actions; `general_management` passes nearly all `can()` checks except `manage_users`.
6. **Topbar role switch** picks the first user with that role and cannot switch to driver/courier; Users page supports all 6 via `switchUserRole`/`assumeUser`.

**Data & business logic**
7. **Derived unit edits don't persist:** `IndividualUnitsView` generates units for all `totalOwned` items via `getIndividualItemsForModel`, but `updateIndividualItem` only updates entries already present in `material.trackedItems`. Editing a generated (non-stored) unit closes the modal and shows a toast but the change is lost on recompute. Only materials with explicit `trackedItems` (23 seed models) can persist per-unit edits.
8. **Stock counters aren't validated:** `MaterialModal` allows arbitrary `totalOwned`/`physicallyAvailable` edits; the invariant `totalOwned = physicallyAvailable + reserved + rentedOut + awaitingInspection + underRepair + retiredQuantity` is not enforced. `addMaterial` doesn't create `trackedItems`. Editing an archived material sends `isArchived: false`, unarchiving it. `archiveMaterial` doesn't prevent further actions.
9. **Length-based IDs can collide:** e.g., `addMaterial` (`materials.length + 1`), `addCustomer`, `addSupplier`, `addUser`, `createInvoice` (`4120 + invoices.length`), reservations (`1050 + rentals.length`), etc. Deleting an invoice/deposit/user or archiving can cause duplicate IDs for subsequent creates. `deleteUser` + `addUser` can reuse an id.
10. **Stock movements not generated by flows:** rental/sales/maintenance/damage flows adjust material counts directly without writing `StockMovement` rows; only `recordStockMovement` writes them (and has no UI).
11. **Rental / invoice / deposit / customer sync is partial:**
    - Rental creation creates one invoice (`relatedReference = rentalId`) and deposit record, but subsequent deposit deductions/refunds don't update rental `depositStatus`/`depositAmount` or customer `securityDepositHeld`; customer `currentBalance`, `totalRentalsCount`, `totalSalesCount`, `securityDepositHeld`, `openDamageClaims` are mostly static except `openDamageClaims` incremented on damage report.
    - `resolveOverdueRental` adds late fee to invoices matched by `relatedReference === rentalId`; it does not change rental status or `isOverdue`/`overdueDays`; there is no automatic overdue detection (all statuses are seeded/static).
    - Extending a rental doesn't recalculate `lineTotal`/subtotal/tax/invoice or extend invoice due dates.
    - `recordInvoicePayment` only updates invoice; customer balances and rental `paymentStatus` are not recomputed.
    - Fulfilling a sales order does not update its linked invoice or customer totals.
12. **Sales fulfillment gaps:** `createSalesOrder` accepts orderStatus `"Fulfilled"` directly but never deducts stock in that path; only calling `fulfillSalesOrder` (the "Fulfill Order" button on `Confirmed` orders) deducts `totalOwned`/`physicallyAvailable`. Stock isn't validated against `physicallyAvailable` on order creation (picker clamps only at selection time).
13. **Maintenance accounting edge cases:** `createDamageReport` always increments `underRepair` by 1 for the model (not tied to a specific serial/unit) and doesn't decrement `physicallyAvailable`; `createWorkOrder` doesn't increment `underRepair`, so releasing a work order created without a prior damage report can decrement underRepair (floored at 0) and still add +1 available. Updating a completed work order again with Completed + passed inspection can repeat the +1 available release (no guard). `processReturnCheckIn` writes missing qty to `retiredQuantity` and damaged qty to `underRepair`; it doesn't create damage reports/deposit deductions/invoices, and doesn't store per-line `returnedQuantity/missingQuantity/damagedQuantity` on the rental item lines. `restockRentalToInventory` restocks regardless of prior check-in state and doesn't avoid double-restock if called again (UI hides action once status is Returned).
14. **Availability engine simplifications:** reservation overlap sums whole rental quantity rather than peak concurrent usage; ignores partial returns and returns `Returned`/`Cancelled`/`Draft`; `serviceableStock` subtracts `underRepair`, `awaitingInspection`, `retiredQuantity` from `totalOwned` and then subtracts overlapping confirmed/active bookings (reserved/rented) — but `physicallyAvailable` is not used directly; sales orders don't reserve stock; extending rentals only checks new date window vs other rentals.
15. **Delivery task auto-creation** on reservation uses `assignedDriverId/Name` from form but hardcodes vehicle `"Mercedes Sprinter VAN-04"`; `DeliveryTaskModal` hardcodes manifest materials (`MAT-2025-01` x100, `MAT-2025-02` x10) rather than pulling from the selected rental.
16. **Dashboard/Reports hardcoding & broken links:** Dashboard date "Tuesday, 18 June 2025" and revenue bar chart values are hardcoded; Executive KPI `onClick`s navigate to `"Billing & Payments"` / `"Sales & Orders"` (not valid module ids — should be `"Billing"` / `"Sales"`), so those cards do nothing. Reports table rows/hardcoded percentages/damage totals are static; Export CSV/Print buttons only toast. There is no actual PDF/CSV generation or printing anywhere in `src/`.
17. **RentalCalendar hardcoding:** month grid builds `dateStr = 2025-06-<day>` regardless of navigated month/year; week view always renders June 16–22 2025; "Today" resets to 18 June 2025; day view lists all filtered rentals without date filtering; year view month event counts are static ("12 events"/"8 events").
18. **MaterialPickerModal/Selector quirks:** `MaterialPickerModal` initializes temp selection on open; in maintenance/billing mode availability = `totalOwned`; stock_manager price columns hidden. `RentalReservationModal` hides financial inputs for stock_manager but still submits default `depositAmount`/`amountPaid` values. `MaterialPickerModal` uses simple string contains matching; no archival toggle (archived materials always excluded).
19. **Users:** no edit-user or status-change UI; `addUser` stores password masked (`"••••••••"`), not real auth; `deleteUser` only removes from in-memory state; Users table status cell treats anything other than `"Pending"` as Active (so `"Suspended"` displays Active while `UserModal` can create Suspended status).
20. **Customer/supplier gating inconsistencies:** Add Customer, Add Supplier and supplier Edit actions use `can("manage_inventory")` (so the accountant cannot add/edit them; stock managers never reach those views). However, Customer row/grid Edit buttons in `CustomersView.tsx` are **not** permission-gated, so any role that can open Customers (e.g. accountant, driver/courier via sidebar) can edit customers. `SettingsView` saves nothing. `AuditLogView` would show growing in-memory logs but is unreachable.
21. **Hardcoded counts/strings:** Dashboard note "Across 8 main categories" while seed data has 10 catalog categories (+ Uncategorized); RentalCalendar warehouse filter only lists Central/East (not North Hub); several tables hardcode IDs/values. Category lists themselves are now dynamic (context `categories`), and deleting/renaming categories cascades as documented in §3.5; note suppliers created/edited before a rename still get updated by the cascade only if their `suppliedCategories` contains the old exact name.
22. **No tests/lint:** only `format` and build scripts exist.
23. **Rental request issuance simplifications:** issued requests create an immediately `Active` rental (starting at the request's start date) with `quotedPrice` as subtotal/total, zero tax/transport/deposit, and an `Unpaid` invoice; no delivery task or deposit record is created. The request status remains `Approved` (with `linkedRentalId`/`issuedBy/At`) while the rental is outstanding, then becomes `Returned` only through `processReturnCheckIn` (all lines fully returned) or `restockRentalToInventory`; `updateRentalStatus(..., "Returned")` does not sync requests. Issuance materializes stored `trackedItems` for affected materials (using derived units when needed), so later normal (non-request) rental flows that only change material counters will not update those stored per-unit statuses for that material. Request-generated availability uses derived individual units, so existing seeded rentals that do not carry `unitIds` are accounted for by quantity/date overlap rather than by specific unit ID.
24. **Docs mismatch:** `docs/CLIENT_SYSTEM_DOCUMENTATION.md` references files/modules that don't exist (`FinanceView.tsx`, `ProcurementView.tsx`, `TransfersView.tsx`, `InvoiceModal.tsx`, `DepositModal.tsx`, `GrnModal.tsx`, etc.) and features not implemented (procurement, transfers, PDF viewer, depreciation, verbal agreement UI, etc.). Use this `AGENT.md` and the source as truth.

### 6.5 Mock data snapshot (for quick orientation)
- **Users:** Jordan Miller (admin, `usr-01`), Elena Rostova (general_management, `usr-02`), Maya Chen (stock_manager, `usr-03`, default logged-in), Eric James (driver, `usr-04`), Sam Swift (courier, `usr-05`), Alicia Morgan (accountant, `usr-06`). All Active.
- **Categories:** 11 records in `initialCategories` — 10 catalog categories (`CAT-01`…`CAT-10`) + system `CAT-SYS-UNCAT` "Uncategorized". New categories are appended via `addCategory`; IDs use max numeric suffix + 1.
- **Materials:** 69 across 10 categories; 23 have `trackedItems`; 3 warehouses; no archived seed rows. First material: `MAT-2025-01` Rustic Cross Back Chair (Seating).
- **Customers:** `CUS-0841` Aurora Technologies Corp (VIP), `CUS-0812` Miller & Co. Weddings, `CUS-0774`, `CUS-0688`, `CUS-0614` (Restricted).
- **Suppliers:** `SUP-01` EventEquip UK … `SUP-06`; `suppliedCategories` arrays across all 10 categories.
- **Rentals:** 4 (1 Active, 2 Confirmed, 1 Overdue; June 2025 dates).
- **Delivery tasks:** 5 covering In Transit, Assigned, Ready for Dispatch, Delivery Failed, Completed.
- **Sales orders:** 3; **Invoices:** 3 (1 Rental, 2 Sales); **Deposits:** 3 (Held); **Damage reports:** 2; **Work orders:** 2; **Stock movements:** 3; **Audit logs:** 7 (including 3 category-history seed records).
- All seed IDs/numbers follow the patterns listed in §3.3 and dates cluster around June 2025.

### 6.6 Verification checklist before handing off changes
1. `npx tsc --noEmit` passes (no type errors).
2. `npm run build` succeeds (Vite build; check `dist/` output).
3. `npm run format` if formatting was touched.
4. Manually exercise changed flows in the dev server:
   - Dashboard (both modes as admin/GM), Inventory levels/add/edit/units/archive, Rentals create/dispatch/extend/overdue/return, Sales create/fulfill, Billing invoice + payment + deposit deduction/refund, Maintenance damage/work order/back-to-inventory, Users add/switch/assume/delete.
   - Check stock-manager role hides restricted modules and financial values.
5. Confirm audit log entries + toasts fire on new mutations; confirm no unintended direct state mutation.
6. Update this `AGENT.md` (features, files, issues, status) when behavior changes.

### 6.7 Documentation drift warning
`docs/CLIENT_SYSTEM_DOCUMENTATION.md`, `docs/client-system-documentation.html`, and `docs/stock-management-analysis/*` describe a broader target product (finance/procurement/transfers/PDF invoices/vendor matrices etc.). They are marketing/spec/analysis artifacts, **not** implemented features. Always verify against `src/`. If docs are updated later, align them with this file and the code.

---

## 7. Where to Make Future Changes (quick map)

| Task | Primary files |
|---|---|
| Add/change nav item or module gating | `src/components/common/Sidebar.tsx`, `src/App.tsx` |
| Change permissions / role behavior | `src/context/AppContext.tsx` (`can`, role functions), `src/types/index.ts` (`UserRole`/`Permission`), `src/components/admin/UsersRolesView.tsx`, `UserModal.tsx`, `src/components/common/Topbar.tsx` |
| Add/edit material fields or modal | `src/components/inventory/MaterialModal.tsx`, `src/types/index.ts`, `src/components/inventory/InventoryView.tsx`, `ModelGroupOverviewModal.tsx`, `IndividualUnitsView.tsx` |
| Category management (CRUD, assignments, permission, navigation, history) | `src/context/AppContext.tsx` (`categories`, `addCategory`, `updateCategory`, `deleteCategory`, `assignMaterialsToCategory`, `removeMaterialFromCategory`, `logAudit`, `can`), `src/components/inventory/CategoryManagementView.tsx`, `CategoryModal.tsx`, `AddMaterialsToCategoryModal.tsx`, `src/App.tsx`, `src/components/common/Sidebar.tsx`, `src/data/mockData.ts` (`initialCategories`, `initialAuditLogs`), `src/types/index.ts` (`MaterialCategory`, `AuditLog`) |
| Change per-unit generation/analytics | `src/utils/inventoryUtils.ts`, `src/components/inventory/IndividualUnitsView.tsx`, `ModelGroupOverviewModal.tsx` |
| Availability / overlap logic | `src/context/AppContext.tsx` (`checkMaterialAvailability`), used by `RentalReservationModal`, `MaterialPickerModal`, `MaterialSelectorSection`, `RentalExtensionModal` |
| Rental lifecycle / inventory effects | `AppContext` (`createRentalReservation`, `updateRentalStatus`, `extendRental`, `resolveOverdueRental`, `processReturnCheckIn`, `restockRentalToInventory`); UI in `src/components/rentals/*`, `src/components/maintenance/*` |
| Rental request & approval workflow | `AppContext` (`rentalRequests`, `checkRentalRequestAvailability`, `createRentalRequest`, `reviewRentalRequest`, `resubmitRentalRequest`, `issueRentalRequest`, `markRentalRequestRead`, return-sync helpers, `can`), `src/types/index.ts` (`RentalRequest*`), `src/data/mockData.ts` (`initialRentalRequests`), `src/components/rentals/RentalRequestsView.tsx`, `RentalRequestModal.tsx`, `RentalRequestReviewModal.tsx`, `RentalRequestDetailDrawer.tsx`, `src/utils/rentalRequestUtils.ts`, `src/App.tsx`, `src/components/common/Sidebar.tsx`, `Topbar.tsx` |
| Reusable material picker behavior | `src/components/common/MaterialPickerModal.tsx`, `MaterialSelectorSection.tsx` |
| Sales / invoice / deposit math | `src/context/AppContext.tsx`, `src/components/sales/*`, `src/components/billing/*` |
| Maintenance & damage flows | `AppContext` (`createDamageReport`, `createWorkOrder`, `updateWorkOrderStatus`), `src/components/maintenance/*` |
| Users provisioning | `src/components/admin/UserModal.tsx`, `UsersRolesView.tsx`, `AppContext` (`addUser`, `deleteUser`, `assumeUser`, `switchUserRole`) |
| Seed/demo data | `src/data/mockData.ts` |
| Common UI primitives | `src/components/common/*`, `src/index.css` |
| Wire orphaned modules (Logistics/Audit/Settings) | `src/App.tsx`, `Sidebar.tsx` + relevant component files |
| Fix hardcoded dashboard/reports/calendar | `DashboardView.tsx`, `ReportsView.tsx`, `RentalCalendar.tsx` |
| Build/deploy config | `vite.config.ts`, `.github/workflows/deploy.yml`, `package.json` |

---

## 8. Update Policy

- Whenever significant code changes are implemented (new module, new context function/state, wiring an orphaned view, changing business rules, fixing a listed issue), **update this `AGENT.md`**: §4 implemented changes, §6 status/issues, §3 file responsibilities, and §7 if a new area was added.
- Keep every statement grounded in the actual code; mark planned/unwired/aspirational features clearly as such.
- Do not duplicate the tooling guidance in `AGENTS.md`; keep this file focused on product, architecture, implementation details, and handoff status.
