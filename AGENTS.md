# ShopLedger

## Stack
- Node.js + Express 4, body-parser 1.19 (see package.json)
- Data stored in data/db.json (single JSON file via lib/store.js)

## Module map
### routes/
- customers.js — GET /customers, POST /customers/:id/settle
- orders.js — GET /orders, GET /orders/:id, POST /orders, POST /orders/:id/cancel
- products.js — GET /products, GET /coupons
- reports.js — GET /reports/dashboard, GET /reports/gst-reconciliation, POST /pricing/preview, GET /admin/export
### lib/
- coupons.js — normalizeCode, getCoupon, validate, calculateDiscount, listActive
- dates.js — today, normalizeDateKey, getFiscalYear
- inventory.js — getSellableStock, check, reserve, release, summarize
- invoice.js — computeInvoiceFigures, render
- ledger.js — chargeOrderToKhata, reverseOrderDebit, recordSettlement, listCustomers
- orders.js — add, get, cancel, list
- pricing.js — subtotal, discount, computeTotals
- reports.js — getDashboardSummary, getGstReconciliation
- store.js — read, write, appendAudit
- tax.js — getRateForItem, getSlabPercent, splitCgstSgst

## Commands
- Start: npm start (node server.js)
- Tests: node --test (no test files exist yet; package.json test script is a placeholder)

## Rules
1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write data/db.json; they use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket
Invoice total and GST breakdown do not match what the customer was billed.
Allowed files: lib/invoice.js (lib/tax.js only if truly needed).
