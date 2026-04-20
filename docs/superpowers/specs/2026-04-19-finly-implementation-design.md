# Finly — Implementation Design

_2026-04-19_

## Overview

Port the Finly HTML/CSS/React prototype (from the Claude Design handoff bundle at `finly/project/`) into a production-grade Vite + React (JavaScript) application. The visual output must match the prototype pixel-perfectly. The app will be served by nginx at `cassiorodrigues.tech/finly/`.

---

## Architecture

### Stack

| Layer | Choice |
|---|---|
| Bundler | Vite 5 |
| UI library | React 18 (JavaScript, no TypeScript) |
| Routing | React Router v6 |
| Styling | Plain CSS (ported 1:1 from prototype's `style.css`) |
| Data | In-memory mock data (no backend) |
| Fonts | Google Fonts CDN — Geist, Geist Mono |

### Subpath deployment

- `vite.config.js`: `base: '/finly/'`
- Router: `<BrowserRouter basename="/finly">`
- Result: all asset URLs and links resolve correctly under `cassiorodrigues.tech/finly/`

---

## Project Structure

```
/srv/finly/
├── index.html
├── vite.config.js
├── package.json
└── src/
    ├── main.jsx              # ReactDOM.createRoot + BrowserRouter
    ├── App.jsx               # Shell layout + Route definitions
    ├── style.css             # Full CSS from prototype (unchanged)
    ├── data/
    │   └── data.js           # Mock data: accounts, cards, transactions, budgets, etc.
    ├── components/
    │   ├── icons.jsx         # Icon component (all SVG glyphs)
    │   ├── ui.jsx            # Shared primitives: FinlyLogo, Avatar, Amount, Chip, CatDot, CashflowChart, CategoryDonut, Segmented
    │   ├── Shell.jsx         # Sidebar + Topbar
    │   └── modals/
    │       ├── NewTransactionModal.jsx
    │       ├── TransferModal.jsx
    │       └── ImportModal.jsx
    └── pages/
        ├── Dashboard.jsx     # All dashboard building blocks + 3 layout variants
        ├── Transactions.jsx  # Filtered, grouped transaction list
        ├── Cards.jsx         # Card carousel + invoice detail
        └── Accounts.jsx      # Account table + AccountDrawer
```

---

## Routes

| URL | Component | Title |
|---|---|---|
| `/finly/` | Dashboard | Visão geral |
| `/finly/transactions` | Transactions | Transações |
| `/finly/cards` | Cards | Cartões de crédito |
| `/finly/accounts` | Accounts | Contas |

---

## Features (from prototype)

All features from the prototype are in scope:

- **Dashboard**: 3 layout variants (Hybrid, Cards, Table) via localStorage-persisted tweak; KPI row with privacy toggle; Cashflow bar chart; Category donut; Budget progress bars; Upcoming charges; Expense split summary; AI Insight card
- **Transactions**: Search, kind filter (All/In/Out), category filter, account/card filter, date range segmented; grouped by day with daily balance; chips for recurring/split/installments/tags
- **Cards**: Carousel of 3 styled cards; invoice detail with limit bar; top categories; transaction table per card
- **Accounts**: KPI row; account table with Open Finance badges; Account detail drawer; Transfer modal; OFX/XLSX import modal (3-step wizard)
- **New Transaction Modal**: Tabs for expense/income/transfer; hero amount input; category grid; source selector; installments; recurring toggle; split with auto per-person calculation. Triggered by ⌘N.

---

## Nginx Configuration Note

The nginx config for `cassiorodrigues.tech` must serve the Vite build's `dist/` folder for the `/finly/` location, with `try_files` pointing to `index.html` for client-side routing:

```nginx
location /finly/ {
    alias /path/to/dist/;
    try_files $uri $uri/ /finly/index.html;
}
```

---

## Out of Scope

- Backend / real data persistence
- Authentication
- Budgets, Reports, Shared (marked "Em breve" in the sidebar — rendered as placeholder screens)
- Real Open Finance integration
