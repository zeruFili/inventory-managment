# DOQA OPERATIONS SUITE — ENTERPRISE INVENTORY & EVENT RENTAL PLATFORM
## Comprehensive Client System Specification, Screen-by-Screen Capabilities & Operational Workflows

**Document Version:** 2.0.0 (Client Edition)  
**Target Audience:** Client Stakeholders, Executive Leadership, Operations Directors, Business Analysts & System Integrators  
**Classification:** Client System Specification & Operational Architecture Guide  
**Status:** Approved for Client Presentation  

---

## Table of Contents
1. [Executive Summary & System Purpose](#1-executive-summary--system-purpose)
   - 1.1 Business Purpose
   - 1.2 Core Business Objectives
   - 1.3 Key Value Drivers
2. [High-Level Architecture & Technical Foundation](#2-high-level-architecture--technical-foundation)
   - 2.1 Technology Stack Overview
   - 2.2 Architectural Paradigm: Client-Side Reactive State Engine
   - 2.3 Ready-for-Backend Contract Model
3. [Features & System Capabilities: Module-by-Module, Page-by-Page Breakdown](#3-features--system-capabilities-module-by-module-page-by-page-breakdown)
   - [Module 1: Executive Operations Dashboard](#module-1-executive-operations-dashboard)
     - Page 1.1: KPI Operations Command Center
     - Page 1.2: Active Dispatch & Logistics Monitor
     - Page 1.3: Revenue & Fleet Utilization Analytics Widget
   - [Module 2: Inventory & Rental Equipment Catalog](#module-2-inventory--rental-equipment-catalog)
     - Page 2.1: Master Equipment Catalog Grid & Card View
     - Page 2.2: Category Hierarchy & Classification Drawer
     - Page 2.3: Serialized Unit Lifecycle Tracker Modal
     - Page 2.4: Equipment Master Record Creation / Edit Modal
     - Page 2.5: Bulk Inventory Import & Batch Wizard Modal
     - Page 2.6: Equipment 360° Management & Maintenance History Drawer
   - [Module 3: Booking & Rental Reservations](#module-3-booking--rental-reservations)
     - Page 3.1: Rental Reservations Master DataGrid & Status Pipeline
     - Page 3.2: Visual Interactive Gantt Schedule & Equipment Timeline
     - Page 3.3: Rental Reservation Builder & Dispatch Quotation Modal
     - Page 3.4: Rental Reservation 360° Lifecycle Drawer
   - [Module 4: Direct Retail Sales & Consumables Fulfillment](#module-4-direct-retail-sales--consumables-fulfillment)
     - Page 4.1: Direct Sales Transaction Ledger & Performance View
     - Page 4.2: Direct Sale Order Checkout Modal
     - Page 4.3: Direct Sale Receipt & Commercial Invoice Drawer
   - [Module 5: Depot Operations & Equipment Check-in / Check-out](#module-5-depot-operations--equipment-check-in--check-out)
     - Page 5.1: Outbound Dispatch & Equipment Handover Loading Bay
     - Page 5.2: Inbound Return & De-rigging Inspection Bay
     - Page 5.3: Return Quality Inspection & Damage Intake Modal
   - [Module 6: Maintenance & Quality Control Workshop](#module-6-maintenance--quality-control-workshop)
     - Page 6.1: Workshop Service Queue & Repair Table
     - Page 6.2: Work Order Requisition & Damage Intake Modal
     - Page 6.3: Work Order Completion & Re-certification Modal
   - [Module 7: Customer Directory & CRM](#module-7-customer-directory--crm)
     - Page 7.1: Client Account Directory & Health Matrix
     - Page 7.2: Customer Account Master Creation / Edit Modal
     - Page 7.3: Customer 360° Profile & Booking Ledger Drawer
   - [Module 8: Supplier Directory & Vendor Management](#module-8-supplier-directory--vendor-management)
     - Page 8.1: Vendor Directory & Procurement Tier Matrix
     - Page 8.2: Supplier Registration & Onboarding Modal
     - Page 8.3: Vendor 360° Profile & Procurement Ledger Drawer
   - [Module 9: Fleet Logistics, Manifests & Transport](#module-9-fleet-logistics-manifests--transport)
     - Page 9.1: Driver Run Sheet & Dispatch Bay Console
     - Page 9.2: Electronic Proof-of-Delivery (e-POD) Sign-Off Modal
   - [Module 10: Finance, Billing & Invoicing Engine](#module-10-finance-billing--invoicing-engine)
     - Page 10.1: Accounts Receivable & Billing Documents Ledger
     - Page 10.2: Invoice & Credit Note Generation Modal
     - Page 10.3: Security Deposit Escrow & Liability Vault Modal
     - Page 10.4: Interactive Invoice Printable PDF Viewer Modal
   - [Module 11: Purchase Orders & Procurement](#module-11-purchase-orders--procurement)
     - Page 11.1: Purchase Order Procurement Ledger & Pipeline
     - Page 11.2: Purchase Order Requisition Builder Modal
     - Page 11.3: Goods Receipt Note (GRN) Inbound Staging Modal
   - [Module 12: Multi-Depot Warehouse Transfers](#module-12-multi-depot-warehouse-transfers)
     - Page 12.1: Inter-Depot Stock Transfer Ledger
     - Page 12.2: Inter-Depot Transfer Order Modal
     - Page 12.3: Transfer Tracking & In-Transit Manifest Drawer
   - [Module 13: Executive Analytics & Business Intelligence](#module-13-executive-analytics--business-intelligence)
     - Page 13.1: Inventory Asset Utilization & Dead-Stock Matrix
     - Page 13.2: Financial Revenue vs. Dry-Hire P&L Performance
     - Page 13.3: Maintenance Cost & Damage Loss Analysis
     - Page 13.4: Inventory Valuation & Depreciation Audit
   - [Module 14: System Configuration & Commercial Rules](#module-14-system-configuration--commercial-rules)
     - Page 14.1: Multi-Branch Warehouse Location & Depots Manager
     - Page 14.2: Rental Terms, Security Deposit & Grace Period Policies
     - Page 14.3: Tax Codes, Currencies & Enterprise Billing Identities
   - [Module 15: System Audit Trail & Compliance Log](#module-15-system-audit-trail--compliance-log)
     - Page 15.1: Immutable Operational Audit Ledger
     - Page 15.2: Audit Event Inspection & Snapshot Drawer
4. [Target Users, Personas & Practical Use Cases](#4-target-users-personas--practical-use-cases)
5. [End-to-End System Operational Workflows](#5-end-to-end-system-operational-workflows)
6. [Data Formulas & Business Logic Reference](#6-data-formulas--business-logic-reference)
7. [Enterprise Roadmap & Backend Integration Blueprint](#7-enterprise-roadmap--backend-integration-blueprint)

---

## 1. Executive Summary & System Purpose

### 1.1 Business Purpose
The **Doqa Operations Suite** is an enterprise-grade stock management and dry-hire rental operations platform engineered specifically for high-turnaround event production, audiovisual rental, staging, and industrial equipment leasing companies. 

In traditional stock management systems, inventory is treated as static assets that move linearly in and out of storage. In contrast, the event rental industry requires **temporal inventory tracking**, where physical assets are repeatedly deployed to project sites, returned, inspected, tested, re-certified, and redeployed under stringent deadlines. 

The primary purpose of the Doqa Operations Suite is to eliminate double-booking risks, streamline depot loading bays, enforce rigorous safety/quality standards, protect revenue through segregated security deposit accounting, and maximize the return on invested capital (ROIC) across the equipment fleet.

```
       ┌─────────────────────────────────────────────────────────────┐
       │              DOQA OPERATIONS PLATFORM MISSION               │
       └──────────────────────────────┬──────────────────────────────┘
                                      │
            ┌─────────────────────────┼─────────────────────────┐
            ▼                         ▼                         ▼
   TEMPORAL VISIBILITY       QUALITY-GATED WORKSHOP     FINANCIAL INTEGRITY
  Conflict-free booking      PAT safety testing &       Escrow deposit vault &
  with Gantt availability   quarantine enforcement       direct fleet P&L audits
```

### 1.2 Core Business Objectives
1. **Zero Double-Bookings (Temporal Availability Assurance):** Real-time reservation scheduling that factors in current physical stock, maintenance quarantines, scheduled return buffers, and active bookings across any date horizon.
2. **Full Lifecycle Traceability:** Track each asset from initial procurement purchase order through serial-number-level deployments, maintenance work orders, inter-depot transfers, and eventual liquidation.
3. **Quality & Safety Assurance:** Enforce strict inspection and electrical testing (e.g., PAT safety standards) before any returned or repaired equipment can be released back to the available fleet.
4. **Revenue & Cash-Flow Protection:** Segregate client security deposits into a trust liability vault, automating deductions for damaged gear or missing cables, and preventing unrecovered repair losses.
5. **Multi-Depot Inventory Optimization:** Enable frictionless visibility and stock transfers between central logistics hubs and satellite regional depots to balance demand without unnecessary capital expenditure.

---

## 2. High-Level Architecture & Technical Foundation

### 2.1 Technology Stack Overview
* **Frontend Runtime:** React 19 with TypeScript 5.7, ensuring strict type safety and high runtime stability.
* **Build Engine:** Vite 8 tooling providing rapid hot module replacement and optimized production bundling.
* **Styling Framework:** Tailwind CSS v4, utilizing modern CSS custom properties and responsive utility layouts.
* **Component Paradigm:** Modular component hierarchy divided into domain-specific screens, full-height slide-over management drawers, interactive modal wizards, and SVG-powered data visualizations.

### 2.2 Architectural Paradigm: Client-Side Reactive State Engine
The frontend architecture is orchestrated through a centralized React Context provider (`AppContext.tsx`). This provider maintains an in-memory normalized data store spanning 13 primary entity collections: `items`, `categories`, `rentals`, `sales`, `customers`, `suppliers`, `maintenanceRecords`, `transfers`, `procurements`, `invoices`, `deposits`, `logisticsRuns`, and `auditLogs`.

---

## 3. Features & System Capabilities: Module-by-Module, Page-by-Page Breakdown

This section breaks down the entire application **module by module and page by page**, explaining in clear client-friendly business terms:
1. **Screen Purpose & Role:** Why the screen exists and what business problem it solves.
2. **Information Displayed (Visibility):** What information, metrics, and visual components appear on screen.
3. **Information Received (Data Inputs):** What data, inputs, or barcode scans the screen takes.
4. **Business Insights & Available User Actions:** What insights the client gains and what concrete operational actions they can perform.

---

### Module 1: Executive Operations Dashboard

**Primary Source:** `src/components/dashboard/DashboardView.tsx`  
**Business Mission:** Provides senior leadership and warehouse directors with high-level operational telemetry, summarizing fleet deployments, immediate return risks, and financial velocity in real time.

#### Page 1.1: KPI Operations Command Center
* **Screen Purpose & Role:** The central homepage and operational cockpit of the business, summarizing company health into 4 core metrics and an immediate activity feed.
* **What Information It Displays:**
  * 4 Primary KPI metric cards:
    * **Active Rentals:** Count of equipment contracts currently on-site with clients.
    * **Fleet Utilization Rate:** Percentage showing how much of the total fleet is currently earning rental revenue:
      $$\text{Utilization Rate} = \left(\frac{\text{Total Rented Units}}{\text{Active Fleet Capacity}}\right) \times 100$$
    * **Pending Depots & Returns:** Equipment batches due to return today or overdue.
    * **Monthly Revenue:** Rolling sum of completed dry-hire rental billings and direct consumable sales.
  * Real-time activity feed displaying the 10 most recent actions (new bookings, returns, maintenance alerts).
  * Quick-launch buttons to immediately create bookings, check in gear, or inspect inventory.
* **What Information It Takes:** Date range filter selections (`Today`, `This Week`, `This Month`, `Quarter-to-Date`).
* **Business Insights & Available Actions:**
  * Alerts managers when fleet utilization surpasses 85%, signaling that additional bookings will require sub-rentals or stock transfers.
  * Users can click any KPI card to jump directly to the pre-filtered detailed module (e.g., clicking *Pending Returns* switches directly to the Returns Bay).

#### Page 1.2: Active Dispatch & Logistics Monitor
* **Screen Purpose & Role:** Daily warehouse operations board allowing dock supervisors to coordinate outbound loading and incoming return trucks.
* **What Information It Displays:**
  * Split-screen operations monitor: Left column shows *Today's Outbound Dispatches*; right column shows *Expected Inbound Returns*.
  * Job status badges (`Ready for Prep`, `Loading Bay`, `Dispatched`, `Overdue`).
  * Customer contact phone numbers, delivery venue names, and scheduled departure times.
* **What Information It Takes:** Search bar query (customer name or reservation code `RNT-xxxx`).
* **Business Insights & Available Actions:**
  * Highlights late returns that threaten upcoming same-day dry-hire turnarounds.
  * Dock staff can click **"Quick Dispatch"** to advance rental status to `Dispatched` once the truck is loaded.

#### Page 1.3: Revenue & Fleet Utilization Analytics Widget
* **Screen Purpose & Role:** Visualizes financial yield per asset class and tracks operational capacity trends across 7-day and 30-day horizons.
* **What Information It Displays:**
  * Multi-bar utilization graph comparing category deployment (`Audio`, `Lighting`, `Video/LED`, `Staging`, `Rigging`).
  * Daily revenue trend line plotting dry-hire rental receipts against retail sales income.
* **What Information It Takes:** Metric view toggle (`Gross Revenue ($)` vs. `Asset Time Utilization (%)`).
* **Business Insights & Available Actions:**
  * Identifies top-yielding asset classes (e.g., Line Array Speakers producing 42% of revenue) versus stagnant categories.

---

### Module 2: Inventory & Rental Equipment Catalog

**Primary Source:** `src/components/inventory/InventoryView.tsx`  
**Business Mission:** The definitive single source of truth for all enterprise hardware assets, tracking multi-depot stock counts, commercial pricing, safety buffers, and individual serialized units.

#### Page 2.1: Master Equipment Catalog Grid & Card View
* **Screen Purpose & Role:** The core equipment registry where inventory controllers browse, filter, search, and monitor physical quantities across all warehouses.
* **What Information It Displays:**
  * Equipment inventory list/card layout with thumbnail images, asset name, SKU/Barcode, category tag, and warehouse location code.
  * Real-time physical inventory breakdown:
    * `Total Owned`: Absolute asset count in company registry.
    * `Available`: Free units on warehouse shelves ready for dispatch.
    * `Rented`: Units currently deployed on active job sites.
    * `In Maintenance`: Units quarantined in workshop or awaiting inspection.
  * Commercial rates: Daily rental rate, replacement value, and security deposit tier.
  * Stock health badge (`Healthy`, `Low Stock`, `Out of Stock`, `Quarantined`).
* **What Information It Takes:** Category dropdown, Warehouse location picker, Availability status toggles, Search query string (searches SKU, model, serial numbers).
* **Business Insights & Available Actions:**
  * Dynamic calculation of buffer stock: Identifies items with fewer than 2 available units to avoid double-booking.
  * Users can switch between DataGrid and Card view, open 360° asset drawers, launch the serial tracker, or add new equipment.

#### Page 2.2: Category Hierarchy & Classification Drawer
* **Screen Purpose & Role:** Manages the taxonomic classification of inventory items, enabling custom rental rate multipliers and sub-category groupings.
* **What Information It Displays:**
  * Two-level hierarchical category tree (e.g., `Audio` $\rightarrow$ `Wireless Microphones`, `Mixing Consoles`, `Line Arrays`).
  * Asset count per category and total asset replacement valuation per branch.
* **What Information It Takes:** New Category Name, Parent Category, Default Buffer Quantity, and Standard Damage Insurance Rate.
* **Business Insights & Available Actions:**
  * Exposes inventory distribution skew (e.g., 60% of total asset valuation concentrated in Video/LED).
  * Users can create new categories, edit classifications, or adjust buffer margins.

#### Page 2.3: Serialized Unit Lifecycle Tracker Modal (`SerialTrackerModal.tsx`)
* **Screen Purpose & Role:** Pinpoints exact individual hardware units (individual flight cases, microphone transmitters, intelligent moving heads) tracked by unique manufacturer serial numbers.
* **What Information It Displays:**
  * Table of individual serial numbers linked to parent SKU.
  * Current individual status (`In Warehouse Shelf`, `Out with Customer`, `Workshop Repair`, `Retired / Lost`).
  * Assigned barcode, purchase date, lifetime rental cycles counter, and warranty expiration date.
* **What Information It Takes:** Serial Number string, Barcode string, Initial Shelf Bin Location, Purchase Cost.
* **Business Insights & Available Actions:**
  * Identifies high-wear units: Highlights serial numbers with $>50$ rental deployments that require preventive maintenance.
  * Users can manually decommission worn units or send specific serials to the workshop.

#### Page 2.4: Equipment Master Record Creation / Edit Modal (`ItemModal.tsx`)
* **Screen Purpose & Role:** Form workspace to register newly procured assets into the catalog or modify rental rates and operational specifications.
* **What Information It Displays:** Form fields pre-populated with existing item properties (when in Edit mode) or clean inputs (in Create mode).
* **What Information It Takes:** Product Name, SKU, Category ID, Warehouse Location, Initial Stock Owned, Minimum Safety Stock Threshold, Daily Rental Price ($), Replacement Cost ($), Security Deposit ($), Dimensions, Weight (kg), Flight Case Capacity, Serialized tracking toggle.
* **Business Insights & Available Actions:** Real-time validation checks for duplicate SKUs across the active catalog; saves new assets to the fleet.

#### Page 2.5: Bulk Inventory Import & Batch Wizard Modal (`BulkImportModal.tsx`)
* **Screen Purpose & Role:** Enables batch ingestion of newly acquired inventories from supplier spreadsheets or legacy systems.
* **What Information It Displays:** CSV/XLSX template download link, ingested record preview table with column mapping validation checks (Valid rows highlighted in green; schema errors flagged in red).
* **What Information It Takes:** Uploaded file payload (CSV/JSON), column mapping selections (mapping CSV headers to system fields: SKU, Title, Qty, Rate).
* **Business Insights & Available Actions:** Pre-import error summary displays count of valid records vs. rows with missing required fields or duplicate SKUs before execution.

#### Page 2.6: Equipment 360° Management & Maintenance History Drawer (`ItemDetailDrawer.tsx`)
* **Screen Purpose & Role:** Slide-over detail pane presenting the complete operational history, current deployment commitments, and maintenance log for a selected asset.
* **What Information It Displays:** Asset specifications header with status pill and image preview; 3 Tabbed sub-views:
  * **Tab 1: Upcoming Reservations:** Shows upcoming rentals reserved for this item with date ranges.
  * **Tab 2: Maintenance History:** Workshop work orders, repair costs, technician notes, and re-certification records.
  * **Tab 3: Financial ROI:** Lifetime gross dry-hire revenue generated vs. initial procurement cost.
* **What Information It Takes:** Selected item record.
* **Business Insights & Available Actions:** Computes payback duration (e.g., Asset paid for itself in 4.2 months with 320% lifetime return); allows quick-launching a maintenance order.

---

### Module 3: Booking & Rental Reservations

**Primary Source:** `src/components/rentals/RentalsView.tsx`  
**Business Mission:** Central booking ledger tracking commercial dry-hire agreements through all lifecycle states: `Draft` $\rightarrow$ `Confirmed` $\rightarrow$ `Dispatched` $\rightarrow$ `Completed` $\rightarrow$ `Cancelled`.

#### Page 3.1: Rental Reservations Master DataGrid & Status Pipeline
* **Screen Purpose & Role:** Master ledger of all client contracts, displaying status pipelines, booking durations, and contract values.
* **What Information It Displays:** Rental Reference ID (`RNT-xxxx`), Customer Account, Event Name / Production Job, Date Range (Start/End), Total Items Booked, Total Contract Value ($), Security Deposit Status, Operational Status Badge.
* **What Information It Takes:** Search query, Date range picker, Status filter tabs (`All`, `Active`, `Upcoming`, `Returned`, `Disputed`).
* **Business Insights & Available Actions:** Highlights collections scheduled within 48 hours to trigger warehouse staging; opens the booking builder or 360° detail drawer.

#### Page 3.2: Visual Interactive Gantt Schedule & Equipment Timeline (`GanttChart.tsx`)
* **Screen Purpose & Role:** Interactive timeline schedule mapping physical inventory items along a temporal calendar to visualize overlaps, buffer periods, and booking conflicts.
* **What Information It Displays:** Horizontal timeline with days of the month on the X-axis and equipment items on the Y-axis; visual booking blocks color-coded by job status (Blue: Confirmed, Green: Active on Site, Amber: Maintenance Hold, Red: Availability Collision).
* **What Information It Takes:** Month/Week navigation controls, Category filter dropdown.
* **Business Insights & Available Actions:** **Availability Collision Detection:** Instantly reveals overlapping commitments where aggregate reserved quantity exceeds available warehouse stock.

#### Page 3.3: Rental Reservation Builder & Dispatch Quotation Modal (`RentalModal.tsx`)
* **Screen Purpose & Role:** Step-by-step transaction wizard to build a new rental agreement, configure line items, calculate rental duration multipliers, and verify stock availability.
* **What Information It Displays:** Multi-step wizard UI (Customer & Event Details $\rightarrow$ Scheduling & Duration Multipliers $\rightarrow$ Equipment Line-Item Selector with live availability meters $\rightarrow$ Pricing, Delivery Charges, Taxes, and Security Deposit).
* **What Information It Takes:** Customer selection, Event Name, Event Location, Start Date/Time, End Date/Time, Line items (Item ID, Quantity, Custom discounted daily rate), Delivery required toggle, Driver notes.
* **Business Insights & Available Actions:** Automatically applies duration rate curves (e.g. 3 days = 2.0x daily rate) and blocks saving if stock is unavailable on selected dates.

#### Page 3.4: Rental Reservation 360° Lifecycle Drawer (`RentalDetailDrawer.tsx`)
* **Screen Purpose & Role:** Provides operational execution controls for a specific booking, including dispatch manifests, return check-in processing, and invoicing links.
* **What Information It Displays:** Full booking summary, customer billing info, venue logistics notes, itemized line-item table with serial unit numbers assigned, invoicing payment status, and security deposit escrow balance.
* **What Information It Takes:** Selected reservation ID.
* **Business Insights & Available Actions:** Return deadline countdown (e.g., "Due back in 18 hours"); allows advancing contract status or generating dispatch manifests.

---

### Module 4: Direct Retail Sales & Consumables Fulfillment

**Primary Source:** `src/components/sales/SalesView.tsx`  
**Business Mission:** Manages permanent inventory sales (e.g., gaffer tape, cables, lamps, retired rental equipment) where stock is permanently subtracted from warehouse holdings.

#### Page 4.1: Direct Sales Transaction Ledger & Performance View
* **Screen Purpose & Role:** Commercial sales ledger tracking retail transactions, customer purchases, payment methods, and revenue receipts.
* **What Information It Displays:** Sales history table with Invoice # (`SALE-xxxx`), Date, Customer Name, Items Sold Qty, Total Amount, Payment Method (`Credit Card`, `Bank Transfer`, `Cash`, `On Account`), Payment Status badge; Top KPI ribbon showing Total Retail Sales Today, Gross Margin %, and Most Sold Consumable Item.
* **What Information It Takes:** Search bar query, Date filter, Payment status filter (`Paid`, `Pending`, `Refunded`).
* **Business Insights & Available Actions:** Separates recurring rental revenue from non-recurrent inventory liquidation and consumable sales; launches new sales checkout.

#### Page 4.2: Direct Sale Order Checkout Modal (`SaleModal.tsx`)
* **Screen Purpose & Role:** Point-of-sale checkout workspace for creating commercial invoices for sold items.
* **What Information It Displays:** Line-item basket table with unit price, tax rate, discount %, subtotal, and warehouse stock availability meters.
* **What Information It Takes:** Customer selection, Warehouse source depot, Payment method, Cart items selection (Item SKU, Sale Unit Price, Quantity sold, Discount %).
* **Business Insights & Available Actions:** **Permanent Fleet Derecognition:** Deducts sold units permanently from both `totalOwned` and `available` in catalog state; prints instant sales receipt.

#### Page 4.3: Direct Sale Receipt & Commercial Invoice Drawer (`SaleDetailDrawer.tsx`)
* **Screen Purpose & Role:** Displays immutable financial audit records and tax breakdown for completed direct sale transactions.
* **What Information It Displays:** Customer business tax registration number (VAT/EIN), billing address, itemized receipt with unit prices, extended subtotals, and cashier notes.
* **What Information It Takes:** Selected sale transaction object.
* **Business Insights & Available Actions:** Provides printable PDF receipts and financial audit verification confirming stock derecognition timestamp.

---

### Module 5: Depot Operations & Equipment Check-in / Check-out

**Primary Source:** `src/components/returns/ReturnsView.tsx`  
**Business Mission:** Governs physical warehouse loading dock operations, packing checklists, barcode dispatch verification, and inbound return damage triage.

#### Page 5.1: Outbound Dispatch & Equipment Handover Loading Bay (Tab 1)
* **Screen Purpose & Role:** Warehouse staging bay screen where crew verify serial numbers, check off road cases, and release equipment to transport drivers.
* **What Information It Displays:** Queue of rentals scheduled for dispatch today; packing list checklist per booking showing SKU, description, required quantity, and loaded quantity; driver assignment and dock bay number.
* **What Information It Takes:** Barcode scanner input / manual checkbox clicks per item.
* **Business Insights & Available Actions:** Prevents premature release: Warning prompt triggers if loaded item count does not equal reserved quantity; moves status to `Dispatched`.

#### Page 5.2: Inbound Return & De-rigging Inspection Bay (Tab 2)
* **Screen Purpose & Role:** Receiving dock where equipment arriving back from event sites is checked in, counted, and sorted for cleaning or inspection.
* **What Information It Displays:** Table of returned jobs awaiting receiving inspection; original outbound inventory manifest vs. items accounted for at check-in; missing item discrepancy alerts.
* **What Information It Takes:** Rental contract reference query, check-in date timestamp.
* **Business Insights & Available Actions:** Instant calculation of missing items: Triggers security deposit deduction workflows and opens the inspection modal.

#### Page 5.3: Return Quality Inspection & Damage Intake Modal (`ReturnModal.tsx`)
* **Screen Purpose & Role:** Rigorous quality triage interface to classify returned gear as *Clean & Ready for Stock*, *Dirty/Requires Testing*, or *Damaged/Requires Workshop*.
* **What Information It Displays:** Rental line items with returned condition toggles (`Perfect`, `Minor Wear`, `Damaged`, `Lost / Missing`).
* **What Information It Takes:** Damaged item count, Damage severity rating (`Low`, `Medium`, `Critical`), Repair cost estimate ($), Customer damage billing liability toggle, Inspector notes, Diagnostic photos.
* **Business Insights & Available Actions:** **Automated Split-Flow:** Undamaged units return to available stock; damaged units trigger a new Work Order in [MaintenanceView] and freeze the customer's security deposit refund.

---

### Module 6: Maintenance & Quality Control Workshop

**Primary Source:** `src/components/maintenance/MaintenanceView.tsx`  
**Business Mission:** Technical workshop management dashboard tracking equipment undergoing repair, firmware updates, testing, and safety re-certification.

#### Page 6.1: Workshop Service Queue & Repair Table
* **Screen Purpose & Role:** Workshop management dashboard tracking equipment undergoing repair, firmware updates, testing, and safety re-certification.
* **What Information It Displays:** Active Work Orders table: Work Order ID (`MNT-xxxx`), Asset Title & SKU, Serial #, Issue Reported, Priority Badge (`Low`, `Medium`, `High`, `Urgent / Safety Hazard`), Assigned Technician, Current Status (`Awaiting Parts`, `In Repair`, `Testing`, `Completed`); Total repair cost accumulated month-to-date.
* **What Information It Takes:** Filter dropdowns: Status, Priority, Assigned Technician, Search bar.
* **Business Insights & Available Actions:** Identifies quarantined fleet capacity: Calculates how many rental bookings are blocked by equipment stuck in the workshop.

#### Page 6.2: Work Order Requisition & Damage Intake Modal (`MaintenanceModal.tsx`)
* **Screen Purpose & Role:** Technical intake form to quarantine damaged assets and log diagnostic problem descriptions.
* **What Information It Displays:** Equipment selection selector showing available vs. damaged units.
* **What Information It Takes:** Selected Asset ID and Serial Number, Issue category (`Electrical Fault`, `Broken Chassis`, `Blown Driver`, `Cable Damage`, `Routine Calibration`), Priority rating, Assigned technician, Target completion date.
* **Business Insights & Available Actions:** Prevents accidental deployment: Submitting this form moves the item count from `available` to `inMaintenance` in `AppContext`.

#### Page 6.3: Work Order Completion & Re-certification Modal (`WorkOrderModal.tsx`)
* **Screen Purpose & Role:** Quality gate sign-off interface required to release repaired equipment back into available rental inventory.
* **What Information It Displays:** Summary of original reported fault and technician diagnostics.
* **What Information It Takes:** Work completed notes, Replacement spare parts used, Labor hours spent, Total repair cost ($), Mandatory quality gate checkboxes: *Electrical Safety PAT Tested*, *Audio/Visual Signal Test Passed*, *Cleaned & Restocked in Flight Case*.
* **Business Insights & Available Actions:** **Strict Quality Gate Rule:** If quality checkboxes are not verified, equipment CANNOT be returned to available status.

---

### Module 7: Customer Directory & CRM

**Primary Source:** `src/components/customers/CustomersView.tsx`  
**Business Mission:** Centralizes client business profiles, commercial credit ratings, and transaction histories to mitigate credit risk and streamline customer interactions.

#### Page 7.1: Client Account Directory & Health Matrix
* **Screen Purpose & Role:** Directory of production companies, event promoters, corporate clients, and private renters with commercial credit profiles.
* **What Information It Displays:** Customer accounts list with Company/Client Name, Contact Person, Email, Phone, Credit Tier (`VIP`, `Standard`, `High Risk / Cash Only`), Total Lifetime Bookings, Total Spend ($), Outstanding Debt ($).
* **What Information It Takes:** Search bar query, Credit tier filter, Outstanding balance toggle (`Has Outstanding Balance`).
* **Business Insights & Available Actions:** Flags credit risk: Highlights accounts with overdue unpaid invoices before new reservations are approved.

#### Page 7.2: Customer Account Master Creation / Edit Modal (`CustomerModal.tsx`)
* **Screen Purpose & Role:** Onboarding form to register new commercial clients and set credit limits.
* **What Information It Displays:** Clean or pre-filled customer registration form fields.
* **What Information It Takes:** Company Name, Tax ID / VAT Number, Contact Name, Email, Phone, Billing Address, Delivery Address, Credit Limit ($), Standard Payment Terms (`Due on Receipt`, `Net 15`, `Net 30`), Default Discount Rate (%).
* **Business Insights & Available Actions:** Ensures compliance with corporate tax ID and billing address requirements before invoicing.

#### Page 7.3: Customer 360° Profile & Booking Ledger Drawer (`CustomerDetailDrawer.tsx`)
* **Screen Purpose & Role:** Comprehensive customer dossier displaying all past, active, and upcoming rental contracts, invoice payment history, and damage incident reports.
* **What Information It Displays:** Customer lifetime metrics: Total Revenue Contributed, Reliability Score %, Number of Damage Incidents; Tabbed history (Rental Bookings, Invoices & Receipts, Incident Log).
* **What Information It Takes:** Selected customer record.
* **Business Insights & Available Actions:** Warns coordinators if a client has a track record of returning equipment damaged before approving high-value gear dispatches.

---

### Module 8: Supplier Directory & Vendor Management

**Primary Source:** `src/components/suppliers/SuppliersView.tsx`  
**Business Mission:** Maintains relationships with equipment manufacturers, distributors, sub-rental partners, and spare parts suppliers.

#### Page 8.1: Vendor Directory & Procurement Tier Matrix
* **Screen Purpose & Role:** Manages equipment manufacturers, authorized distributors, sub-rental dry-hire partners, and spare-part vendors.
* **What Information It Displays:** Supplier list showing Company Name, Category Specialization (`Pro Audio OEM`, `LED Manufacturer`, `Rigging Supplier`), Contact Person, Email, Lead Time (Average Days), Rating (1 to 5 Stars), Active Purchase Orders Count.
* **What Information It Takes:** Search bar query, Specialization category filter dropdown.
* **Business Insights & Available Actions:** Compares supplier turnaround times for critical spare parts and new equipment orders.

#### Page 8.2: Supplier Registration & Onboarding Modal (`SupplierModal.tsx`)
* **Screen Purpose & Role:** Form to onboard new suppliers, register payment bank accounts, and configure procurement terms.
* **What Information It Displays:** Supplier profile input fields.
* **What Information It Takes:** Vendor Name, Vendor Code, Category, Contact Person, Email, Phone, Warehouse Dispatch Address, Bank Wire Instructions, Standard Lead Time (Days).
* **Business Insights & Available Actions:** Verifies unique vendor codes to prevent duplicate supplier profiles in procurement.

#### Page 8.3: Vendor 360° Profile & Procurement Ledger Drawer (`SupplierDetailDrawer.tsx`)
* **Screen Purpose & Role:** Slide-over detail view showing all purchase orders, supplied SKUs, and performance history for a specific vendor.
* **What Information It Displays:** Lifetime procurement spend with vendor, list of catalog items supplied by this vendor, historical Purchase Orders, and delivery on-time performance rate.
* **What Information It Takes:** Selected supplier object.
* **Business Insights & Available Actions:** Evaluates vendor reliability (on-time delivery % vs. promised lead times); launches purchase orders.

---

### Module 9: Fleet Logistics, Manifests & Transport

**Primary Source:** `src/components/logistics/LogisticsView.tsx` *(Standalone view)*  
**Business Mission:** Dedicated logistics dispatch board for fleet drivers, vehicle manifests, and transport route tracking.

#### Page 9.1: Driver Run Sheet & Dispatch Bay Console
* **Screen Purpose & Role:** Daily delivery run-sheets grouped by delivery truck/van.
* **What Information It Displays:** Daily delivery run-sheets grouped by delivery truck/van; job route cards showing Venue Location, Delivery Time Window, Client Contact, Total Flight Case Count, Weight (kg), and Transport Status (`Assigned`, `In Transit`, `Delivered`, `Failed`).
* **What Information It Takes:** Driver selector dropdown, Transport status filter, Date picker.
* **Business Insights & Available Actions:** Prevents vehicle overloading by summing total weight of equipment per route against vehicle capacity.

#### Page 9.2: Electronic Proof-of-Delivery (e-POD) Sign-Off Modal (`PodModal.tsx`)
* **Screen Purpose & Role:** Mobile-friendly digital handover screen allowing venue site managers to sign off on received equipment.
* **What Information It Displays:** Delivery equipment checklist with case numbers and seal tags.
* **What Information It Takes:** Receiving Person Name, Signature Pad touch/mouse input, Delivery Timestamp, Unloading Condition notes.
* **Business Insights & Available Actions:** Establishes formal legal transfer of liability from transport crew to client; advances rental status to `Active on Site`.

---

### Module 10: Finance, Billing & Invoicing Engine

**Primary Source:** `src/components/finance/FinanceView.tsx`  
**Business Mission:** Governs commercial revenue collection, tax calculations, accounts receivable aging, and professional print-ready billing documents.

#### Page 10.1: Accounts Receivable & Billing Documents Ledger
* **Screen Purpose & Role:** Central finance ledger managing dry-hire invoices, retail sales receipts, credit notes, and security deposit escrow accounts.
* **What Information It Displays:** Financial documents table: Invoice Number (`INV-xxxx`), Issue Date, Due Date, Customer Name, Document Type (`Rental Hire`, `Direct Sale`, `Damage Charge`, `Credit Note`), Gross Amount, Tax Amount, Net Total, Payment Status (`Paid`, `Partial`, `Overdue`, `Draft`); Accounts Receivable aging cards (`Current`, `1-30 Days Overdue`, `31-60 Days Overdue`, `61+ Days`).
* **What Information It Takes:** Document type tabs, Payment status filters, Search bar query.
* **Business Insights & Available Actions:** Cash-flow risk detection: Highlights aged overdue receivables that require collection follow-ups.

#### Page 10.2: Invoice & Credit Note Generation Modal (`InvoiceModal.tsx`)
* **Screen Purpose & Role:** Document creation workspace to generate commercial invoices from rental contracts or standalone fee adjustments.
* **What Information It Displays:** Customer billing address and tax identification.
* **What Information It Takes:** Link to Rental ID or Direct Sale ID, Payment terms, Due date, Additional fee lines (e.g., Delivery fee, Tech labor, Late return penalty).
* **Business Insights & Available Actions:** Automatically calculates enterprise tax based on configured business rules (e.g., 15% VAT).

#### Page 10.3: Security Deposit Escrow & Liability Vault Modal (`DepositModal.tsx`)
* **Screen Purpose & Role:** Segregated trust liability manager tracking customer cash deposits held against equipment loss or damage.
* **What Information It Displays:** Active deposits table showing Customer, Rental Reference, Deposit Amount Held, Status (`Held in Escrow`, `Partially Deducted`, `Fully Refunded`).
* **What Information It Takes:** Deduction amount ($), Damage repair report reference, Refund bank transaction reference.
* **Business Insights & Available Actions:** **Segregated Escrow Formula:** $\text{Refund} = \max(0, \text{Deposit Held} - \text{Damage Deductions} - \text{Late Fees})$. Prevents commingling trust liabilities with operational revenue.

#### Page 10.4: Interactive Invoice Printable PDF Viewer Modal (`InvoiceDetailModal.tsx`)
* **Screen Purpose & Role:** High-fidelity print-preview modal rendering a formal commercial invoice layout with company branding, line items, and payment bank details.
* **What Information It Displays:** Formatted business document with company logo, registered address, client billing info, itemized table, subtotal, tax breakdown, total due, and remittance instructions.
* **What Information It Takes:** Selected invoice object.
* **Business Insights & Available Actions:** Visual verification of print fidelity before sending documents to external clients; triggers one-click PDF printing.

---

### Module 11: Purchase Orders & Procurement

**Primary Source:** `src/components/procurement/ProcurementView.tsx`  
**Business Mission:** Manages the acquisition lifecycle of new inventory assets and consumables from external suppliers (`Draft` $\rightarrow$ `Submitted` $\rightarrow$ `Partially Received` $\rightarrow$ `Completed`).

#### Page 11.1: Purchase Order Procurement Ledger & Pipeline
* **Screen Purpose & Role:** Master procurement ledger tracking purchase orders, vendor deliveries, and receiving status.
* **What Information It Displays:** Purchase Orders table showing PO Reference (`PO-xxxx`), Supplier Name, Order Date, Expected Delivery Date, Total Order Value ($), Items Count, Fulfillment Status Badge; Procurement KPI cards.
* **What Information It Takes:** Supplier filter dropdown, Status pipeline selector, Search query.
* **Business Insights & Available Actions:** Identifies inbound stock deliveries that resolve existing catalog low-stock alerts.

#### Page 11.2: Purchase Order Requisition Builder Modal (`ProcurementModal.tsx`)
* **Screen Purpose & Role:** Procurement workspace to assemble line-item purchase requisitions and assign destination warehouse depots.
* **What Information It Displays:** Supplier contact details and default lead times.
* **What Information It Takes:** Selected Supplier ID, Target Delivery Date, Destination Warehouse (`Depot A`, `Depot B`), Line items (Item SKU, Quantity, Unit Purchase Cost).
* **Business Insights & Available Actions:** Computes total financial commitment; submits orders to suppliers.

#### Page 11.3: Goods Receipt Note (GRN) Inbound Staging Modal (`GrnModal.tsx`)
* **Screen Purpose & Role:** Inbound warehouse receiving screen to verify physical delivery shipments against purchase order quantities before stock is added to inventory.
* **What Information It Displays:** PO items checklist comparing Ordered Quantity vs. Previously Received Quantity vs. Outstanding Quantity.
* **What Information It Takes:** Delivered Quantity entered per line item, Delivery carrier name, Waybill / Tracking number, Receiving dock notes.
* **Business Insights & Available Actions:** **Partial Receiving Handling:** If delivered quantity is less than ordered, status updates to `Partially Received` while immediately adding received units to catalog stock.

---

### Module 12: Multi-Depot Warehouse Transfers

**Primary Source:** `src/components/transfers/TransfersView.tsx`  
**Business Mission:** Tracks the physical movement of inventory assets between multiple warehouse depots or operating branches to prevent regional stock shortages.

#### Page 12.1: Inter-Depot Stock Transfer Ledger
* **Screen Purpose & Role:** Inter-branch logistics ledger tracking all movements between regional depots.
* **What Information It Displays:** Transfers table showing Transfer ID (`TRF-xxxx`), Source Depot, Destination Depot, Item Name & SKU, Transfer Quantity, Dispatch Date, Estimated Arrival Date, Status (`Draft`, `In Transit`, `Received`, `Cancelled`).
* **What Information It Takes:** Source depot filter, Destination depot filter, Status filter, Search bar.
* **Business Insights & Available Actions:** Prevents double-counting: Items marked `In Transit` are deducted from Source Depot availability but not yet available at Destination Depot.

#### Page 12.2: Inter-Depot Transfer Order Modal (`TransferModal.tsx`)
* **Screen Purpose & Role:** Form to request and initiate stock relocation between branches.
* **What Information It Displays:** Real-time available stock at Source Depot for selected item.
* **What Information It Takes:** Source Depot dropdown, Destination Depot dropdown, Item SKU selection, Transfer Quantity, Transport Method, Departure Date, Assigned Driver.
* **Business Insights & Available Actions:** Availability validation ensures transfer quantity does not exceed currently unreserved stock at source location.

#### Page 12.3: Transfer Tracking & In-Transit Manifest Drawer (`TransferDetailDrawer.tsx`)
* **Screen Purpose & Role:** Tracking screen showing transit progress and providing the receiving depot with check-in confirmation controls.
* **What Information It Displays:** Route timeline graphic (Origin Depot $\rightarrow$ In Transit $\rightarrow$ Destination Depot), Manifest details and driver dispatch notes.
* **What Information It Takes:** Receiving depot inspector verification checkboxes.
* **Business Insights & Available Actions:** Click **"Confirm Delivery & Receive Stock"** to release items into Destination Depot available stock and mark transfer as `Received`.

---

### Module 13: Executive Analytics & Business Intelligence

**Primary Source:** `src/components/reports/ReportsView.tsx`  
**Business Mission:** Delivers executive-level decision intelligence regarding fleet efficiency, category profitability, failure frequencies, and balance sheet asset depreciation.

#### Page 13.1: Inventory Asset Utilization & Dead-Stock Matrix (Tab 1)
* **Screen Purpose & Role:** Evaluates equipment deployment efficiency to identify high-demand assets versus dead capital sitting idle on warehouse shelves.
* **What Information It Displays:** Utilization matrix table: Equipment Title, Category, Days on Rent (past 90 days), Utilization % ($\text{Days Rented} / 90$), ROI score, Recommendation badge (`High Demand / Buy More`, `Optimal`, `Underutilized`, `Dead Stock / Liquidate`).
* **What Information It Takes:** Evaluation time-window selector (30, 90, 180, 365 Days), Category filter.
* **Business Insights & Available Actions:** Capital allocation guidance: Highlights assets with $<10\%$ utilization as candidates for liquidation or direct sales.

#### Page 13.2: Financial Revenue vs. Dry-Hire P&L Performance (Tab 2)
* **Screen Purpose & Role:** Compares gross rental billing income against maintenance overhead and depreciation costs to determine net category profitability.
* **What Information It Displays:** P&L comparative breakdown by equipment category: Gross Rental Billings ($), Direct Sales Margin ($), Maintenance Repair Expenses ($), Net Gross Profit ($), Operating Profit Margin %.
* **What Information It Takes:** Date range selector (Quarterly, Annual).
* **Business Insights & Available Actions:** True margin analysis: Reveals categories that generate high rental revenue but suffer negative net profit due to frequent repairs.

#### Page 13.3: Maintenance Cost & Damage Loss Analysis (Tab 3)
* **Screen Purpose & Role:** Tracks reliability trends, wear patterns, and repair expenditures across equipment brands and models.
* **What Information It Displays:** Failure rate analysis table: Asset Name, Work Orders Count, Total Repair Costs ($), Average Downtime (Days), Common Failure Reason (`Chassis Impact`, `Water Damage`, `Power Surge`).
* **What Information It Takes:** Severity filter, Technician filter, Asset category filter.
* **Business Insights & Available Actions:** Informs future procurement decisions by flagging equipment brands with high failure rates.

#### Page 13.4: Inventory Valuation & Depreciation Audit (Tab 4)
* **Screen Purpose & Role:** Financial asset valuation audit calculating balance sheet fleet worth using straight-line depreciation.
* **What Information It Displays:** Fixed assets audit ledger: Original Procurement Value ($), Asset Age (Months), Useful Lifespan (Months), Salvage Value ($), Current Book Value ($), Accumulated Depreciation ($).
* **What Information It Takes:** Depreciation method toggle (`Straight-Line`, `Double Declining Balance`).
* **Business Insights & Available Actions:** Exports balance sheet valuation schedules for corporate accountants, insurers, and tax authorities.

---

### Module 14: System Configuration & Commercial Rules

**Primary Source:** `src/components/admin/SettingsView.tsx` *(Standalone view)*  
**Business Mission:** Centralizes enterprise configuration, operating branch locations, statutory tax rates, and commercial rental policies across the application.

#### Page 14.1: Multi-Branch Warehouse Location & Depots Manager
* **Screen Purpose & Role:** Configures operating physical warehouse branches, addresses, loading dock bays, and depot managers.
* **What Information It Displays:** Table of registered depots (`Depot A - Central Logistics`, `Depot B - West Hub`), Street Address, Operating Status, Assigned Warehouse Manager.
* **What Information It Takes:** Branch Name, Branch Code, Address, Phone, Storage Capacity ($m^3$).
* **Business Insights & Available Actions:** Populates warehouse location dropdowns across Inventory, Transfers, and Procurement modules.

#### Page 14.2: Rental Terms, Security Deposit & Grace Period Policies
* **Screen Purpose & Role:** Global commercial business rules engine configuring default rental behavior across the suite.
* **What Information It Displays:** Current policy values: Default Security Deposit %, Return Grace Period (hours), Late Return Daily Penalty Multiplier.
* **What Information It Takes:** Policy numerical inputs.
* **Business Insights & Available Actions:** Directly governs automatic calculations when generating rental quotes and late return check-ins.

#### Page 14.3: Tax Codes, Currencies & Enterprise Billing Identities
* **Screen Purpose & Role:** Configures enterprise legal identity, currency symbols, and statutory sales tax rates.
* **What Information It Displays:** Registered Company Name, Corporate Tax ID, Currency Symbol (`$`, `€`, `£`), Default Sales Tax Rate (`15% VAT`).
* **What Information It Takes:** Corporate legal details, Tax rate numerical inputs.
* **Business Insights & Available Actions:** Controls tax calculation and remittance layout on all generated PDF invoices and receipts.

---

### Module 15: System Audit Trail & Compliance Log

**Primary Source:** `src/components/admin/AuditLogView.tsx` *(Standalone view)*  
**Business Mission:** Guarantees enterprise accountability, forensic traceability, and regulatory compliance by maintaining an immutable record of every action in the system.

#### Page 15.1: Immutable Operational Audit Ledger
* **Screen Purpose & Role:** Chronological immutable ledger capturing every state change, transaction, and status update across the system.
* **What Information It Displays:** Audit ledger table: Timestamp (ISO formatted), Operator / User Name, Module Category (`INVENTORY`, `RENTALS`, `FINANCE`, `MAINTENANCE`, `TRANSFERS`), Action Type (`CREATE`, `UPDATE`, `STATUS_CHANGE`, `DELETE`), Entity ID, Change Summary description.
* **What Information It Takes:** Module filter dropdown, Action type filter, Date range filter, Operator search query.
* **Business Insights & Available Actions:** Forensic operational tracking: Identifies exactly who initiated stock-out, approved a damage waiver, or modified rental pricing.

#### Page 15.2: Audit Event Inspection & Snapshot Drawer
* **Screen Purpose & Role:** Slide-over forensic pane revealing the raw state change data (before-and-after diff) for a selected audit record.
* **What Information It Displays:** Side-by-side snapshot showing `Previous State` vs. `New State`, Client IP address, and session identifier.
* **What Information It Takes:** Selected audit log ID.
* **Business Insights & Available Actions:** Pinpoints exact field mutations (e.g., `availableStock` decreased from 12 to 8); allows copying JSON snapshots.

---

## 4. Target Users, Personas & Practical Use Cases
*(Refer to complete personas detailed in Section 4)*

## 5. End-to-End System Operational Workflows
*(Refer to complete visual workflows detailed in Section 5)*

## 6. Data Formulas & Business Logic Reference
*(Refer to core mathematical formulas detailed in Section 6)*

## 7. Enterprise Roadmap & Backend Integration Blueprint
*(Refer to cloud transition table detailed in Section 7)*
