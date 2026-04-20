# Finly — Vite + React Port Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Port the Finly HTML/CSS/React prototype (`finly/project/`) into a production-grade Vite 5 + React 18 app deployable at `cassiorodrigues.tech/finly/`.

**Architecture:** The prototype uses UMD React + Babel standalone with `window.*` globals. Each file is converted to an ES module with explicit `import`/`export`. The `useState`-based view switcher in `Finly.html` is replaced with React Router v6. CSS is copied verbatim — no changes.

**Tech Stack:** Vite 5, React 18, React Router v6, plain CSS, Google Fonts CDN

---

## File Map

| Action | Path | Responsibility |
|---|---|---|
| Create | `index.html` | Vite entry point, Google Fonts link |
| Create | `vite.config.js` | `base: '/finly/'` |
| Create | `package.json` | Dependencies |
| Create | `src/main.jsx` | `createRoot` + `BrowserRouter basename="/finly"` |
| Create | `src/App.jsx` | Routes, Shell layout, ⌘N handler, tweaks state |
| Create | `src/style.css` | Copied 1:1 from prototype |
| Create | `src/data/data.js` | Named exports — no `window.*` |
| Create | `src/components/icons.jsx` | `export default Icon` |
| Create | `src/components/ui.jsx` | Named exports: `cls`, `FinlyLogo`, `Avatar`, `Amount`, `Chip`, `CatDot`, `CashflowChart`, `CategoryDonut`, `Segmented` |
| Create | `src/components/Shell.jsx` | Named exports: `Sidebar` (with NavLink), `Topbar` |
| Create | `src/components/modals/NewTransactionModal.jsx` | `export default NewTransactionModal` |
| Create | `src/components/modals/TransferModal.jsx` | `export default TransferModal` |
| Create | `src/components/modals/ImportModal.jsx` | `export default ImportModal` |
| Create | `src/pages/Dashboard.jsx` | All dashboard building blocks + 3 layouts |
| Create | `src/pages/Transactions.jsx` | Filtered, grouped transaction list |
| Create | `src/pages/Cards.jsx` | Card carousel + invoice detail |
| Create | `src/pages/Accounts.jsx` | Account table + AccountDrawer (TransferModal + ImportModal imported) |

> **Note on TDD:** This is a visual port of a complete prototype. There is no test infrastructure in scope. Acceptance tests are dev-server verifications ("run dev, open browser, confirm X renders correctly").

---

## Task 1: Scaffold Vite Project

**Files:**
- Create: `package.json`
- Create: `vite.config.js`
- Create: `index.html`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "finly",
  "private": true,
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.26.2"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.1",
    "vite": "^5.4.8"
  }
}
```

- [ ] **Step 2: Create `vite.config.js`**

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/finly/',
})
```

- [ ] **Step 3: Create `index.html`**

```html
<!DOCTYPE html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Finly — Controle de finanças pessoais</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 4: Install dependencies**

Run from `/srv/finly/`:
```bash
npm install
```
Expected: `node_modules/` created, no errors.

- [ ] **Step 5: Verify dev server starts**

```bash
npm run dev
```
Expected: `VITE ready` message. No compile errors. (App will show blank page — `src/main.jsx` doesn't exist yet.)

- [ ] **Step 6: Commit**

```bash
git add package.json vite.config.js index.html package-lock.json
git commit -m "chore: scaffold Vite 5 + React 18 project"
```

---

## Task 2: CSS + Data Module

**Files:**
- Create: `src/style.css`
- Create: `src/data/data.js`

- [ ] **Step 1: Copy CSS verbatim**

Copy `/srv/finly/finly/project/src/style.css` to `/srv/finly/src/style.css`. No edits.

- [ ] **Step 2: Create `src/data/data.js`**

Same content as `finly/project/src/data.jsx` but:
- Add `export` keyword before every `const`
- Remove the final `Object.assign(window, {...})` line

```js
export const BRL = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const BRLn = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const accounts = [
  { id: 'a1', name: 'Conta Corrente', bank: 'Nubank', type: 'Conta digital',   balance: 4827.43,  color: '#8A05BE', last4: '1847', openBanking: true,  shared: false },
  { id: 'a2', name: 'Conta Salário',  bank: 'Itaú',   type: 'Conta corrente',  balance: 12430.90, color: '#EC7000', last4: '0291', openBanking: true,  shared: false },
  { id: 'a3', name: 'Poupança',       bank: 'Caixa',  type: 'Poupança',        balance: 8200.00,  color: '#0061A0', last4: '4412', openBanking: false, shared: false },
  { id: 'a4', name: 'Conta do Casal', bank: 'Inter',  type: 'Conta conjunta',  balance: 2140.55,  color: '#FF7A00', last4: '9983', openBanking: true,  shared: true  },
];

export const cards = [
  { id: 'c1', name: 'Nubank Ultravioleta', last4: '4521', brand: 'Mastercard', limit: 15000, used: 3284.17, closingDay: 22, dueDay: 29, color: '#1F1F1F' },
  { id: 'c2', name: 'Itaú Click',          last4: '9902', brand: 'Visa',       limit: 8000,  used: 1247.80, closingDay: 15, dueDay: 22, color: '#EC7000' },
  { id: 'c3', name: 'Inter Black',         last4: '0312', brand: 'Mastercard', limit: 20000, used: 6890.40, closingDay: 5,  dueDay: 12, color: '#FF7A00' },
];

export const categories = {
  mercado:       { label: 'Mercado',       kind: 'out', icon: 'basket'  },
  restaurante:   { label: 'Restaurante',   kind: 'out', icon: 'fork'    },
  transporte:    { label: 'Transporte',    kind: 'out', icon: 'car'     },
  moradia:       { label: 'Moradia',       kind: 'out', icon: 'home'    },
  lazer:         { label: 'Lazer',         kind: 'out', icon: 'play'    },
  saude:         { label: 'Saúde',         kind: 'out', icon: 'cross'   },
  assinatura:    { label: 'Assinaturas',   kind: 'out', icon: 'repeat'  },
  educacao:      { label: 'Educação',      kind: 'out', icon: 'book'    },
  vestuario:     { label: 'Vestuário',     kind: 'out', icon: 'shirt'   },
  salario:       { label: 'Salário',       kind: 'in',  icon: 'wage'    },
  freelance:     { label: 'Freelance',     kind: 'in',  icon: 'laptop'  },
  rendimento:    { label: 'Rendimento',    kind: 'in',  icon: 'growth'  },
  reembolso:     { label: 'Reembolso',     kind: 'in',  icon: 'return'  },
  transferencia: { label: 'Transferência', kind: 'mov', icon: 'swap'    },
};

export const transactions = [
  { id: 't01', date: '2026-04-19', time: '14:22', desc: 'Pão de Açúcar',              cat: 'mercado',      acc: 'a1',  amount: -287.43,  method: 'débito',            tags: ['família'] },
  { id: 't02', date: '2026-04-19', time: '09:10', desc: 'Uber',                        cat: 'transporte',   acc: 'a1',  amount: -24.80,   method: 'débito' },
  { id: 't03', date: '2026-04-19', time: '08:02', desc: 'Rendimento CDB',              cat: 'rendimento',   acc: 'a3',  amount: 42.17,    method: 'crédito' },
  { id: 't04', date: '2026-04-18', time: '20:44', desc: 'iFood — Coco Bambu',          cat: 'restaurante',  card: 'c1', amount: -189.90,  method: 'crédito',           installments: '1/1' },
  { id: 't05', date: '2026-04-18', time: '18:05', desc: 'Netflix',                     cat: 'assinatura',   card: 'c1', amount: -55.90,   method: 'crédito',           recurring: true },
  { id: 't06', date: '2026-04-18', time: '12:30', desc: 'Farmácia Drogasil',           cat: 'saude',        acc: 'a1',  amount: -68.40,   method: 'débito' },
  { id: 't07', date: '2026-04-18', time: '10:00', desc: 'Transferência p/ Poupança',   cat: 'transferencia',acc: 'a2',  amount: -500.00,  method: 'PIX',               transferTo: 'a3' },
  { id: 't08', date: '2026-04-17', time: '19:12', desc: 'Spotify Família',             cat: 'assinatura',   card: 'c2', amount: -34.90,   method: 'crédito',           recurring: true, splitWith: ['Ana', 'Bruno'] },
  { id: 't09', date: '2026-04-17', time: '13:50', desc: 'Posto Shell',                 cat: 'transporte',   card: 'c1', amount: -210.00,  method: 'crédito' },
  { id: 't10', date: '2026-04-17', time: '11:22', desc: 'Amazon — Livro',              cat: 'educacao',     card: 'c3', amount: -89.70,   method: 'crédito',           installments: '1/1' },
  { id: 't11', date: '2026-04-16', time: '22:01', desc: 'Cinemark',                    cat: 'lazer',        card: 'c2', amount: -78.00,   method: 'crédito' },
  { id: 't12', date: '2026-04-16', time: '15:15', desc: 'Zara',                        cat: 'vestuario',    card: 'c3', amount: -459.80,  method: 'crédito',           installments: '3/3' },
  { id: 't13', date: '2026-04-16', time: '09:30', desc: 'Academia Smart Fit',          cat: 'saude',        card: 'c1', amount: -99.90,   method: 'crédito',           recurring: true },
  { id: 't14', date: '2026-04-15', time: '07:00', desc: 'Salário — Aster Ltda',        cat: 'salario',      acc: 'a2',  amount: 7842.10,  method: 'TED' },
  { id: 't15', date: '2026-04-15', time: '08:30', desc: 'Aluguel — Imobiliária Centro',cat: 'moradia',      acc: 'a2',  amount: -2400.00, method: 'boleto' },
  { id: 't16', date: '2026-04-15', time: '19:00', desc: 'Projeto Fintech (freela)',    cat: 'freelance',    acc: 'a1',  amount: 1500.00,  method: 'PIX' },
  { id: 't17', date: '2026-04-14', time: '12:40', desc: 'Subway',                      cat: 'restaurante',  card: 'c2', amount: -32.50,   method: 'crédito' },
  { id: 't18', date: '2026-04-14', time: '10:10', desc: 'Carrefour Express',           cat: 'mercado',      acc: 'a1',  amount: -114.20,  method: 'débito' },
  { id: 't19', date: '2026-04-13', time: '20:30', desc: 'Outback',                     cat: 'restaurante',  card: 'c3', amount: -312.40,  method: 'crédito',           splitWith: ['Ana'] },
  { id: 't20', date: '2026-04-13', time: '16:00', desc: 'Reembolso — Saúde',           cat: 'reembolso',    acc: 'a1',  amount: 340.00,   method: 'PIX' },
  { id: 't21', date: '2026-04-12', time: '11:00', desc: 'Condomínio',                  cat: 'moradia',      acc: 'a2',  amount: -680.00,  method: 'débito automático' },
  { id: 't22', date: '2026-04-12', time: '09:15', desc: 'Padaria do Zé',               cat: 'mercado',      acc: 'a1',  amount: -28.50,   method: 'débito' },
  { id: 't23', date: '2026-04-10', time: '14:20', desc: 'Enel — Energia',              cat: 'moradia',      acc: 'a2',  amount: -312.80,  method: 'débito automático' },
  { id: 't24', date: '2026-04-08', time: '19:45', desc: 'Burger King',                 cat: 'restaurante',  card: 'c1', amount: -48.70,   method: 'crédito' },
  { id: 't25', date: '2026-04-05', time: '10:00', desc: 'Apple iCloud',                cat: 'assinatura',   card: 'c1', amount: -19.90,   method: 'crédito',           recurring: true },
];

export const budgets = [
  { cat: 'mercado',     limit: 1200, spent: 430.13 },
  { cat: 'restaurante', limit: 600,  spent: 583.40 },
  { cat: 'transporte',  limit: 500,  spent: 234.80 },
  { cat: 'moradia',     limit: 3600, spent: 3392.80 },
  { cat: 'lazer',       limit: 400,  spent: 78.00 },
  { cat: 'assinatura',  limit: 200,  spent: 110.70 },
];

export const cashflow = [
  { d: '21/mar', inc: 0,     out: 89 },
  { d: '23/mar', inc: 0,     out: 142 },
  { d: '25/mar', inc: 340,   out: 56 },
  { d: '27/mar', inc: 0,     out: 210 },
  { d: '29/mar', inc: 0,     out: 38 },
  { d: '31/mar', inc: 0,     out: 89 },
  { d: '02/abr', inc: 0,     out: 174 },
  { d: '04/abr', inc: 0,     out: 240 },
  { d: '06/abr', inc: 120,   out: 98 },
  { d: '08/abr', inc: 0,     out: 48 },
  { d: '10/abr', inc: 0,     out: 312 },
  { d: '12/abr', inc: 0,     out: 708 },
  { d: '13/abr', inc: 340,   out: 312 },
  { d: '14/abr', inc: 0,     out: 146 },
  { d: '15/abr', inc: 9342,  out: 2400 },
  { d: '16/abr', inc: 0,     out: 637 },
  { d: '17/abr', inc: 0,     out: 334 },
  { d: '18/abr', inc: 0,     out: 814 },
  { d: '19/abr', inc: 42,    out: 312 },
];

export const upcoming = [
  { desc: 'Spotify Família', date: '22/abr', amount: 34.90,   cat: 'assinatura' },
  { desc: 'Netflix',         date: '24/abr', amount: 55.90,   cat: 'assinatura' },
  { desc: 'Aluguel',         date: '05/mai', amount: 2400.00, cat: 'moradia' },
  { desc: 'Smart Fit',       date: '10/mai', amount: 99.90,   cat: 'saude' },
];

export const splits = [
  { person: 'Ana',    owes: 155.60, direction: 'in'  },
  { person: 'Bruno',  owes: 11.63,  direction: 'in'  },
  { person: 'Carlos', owes: 240.00, direction: 'out' },
];
```

- [ ] **Step 3: Commit**

```bash
git add src/style.css src/data/data.js
git commit -m "chore: add CSS (verbatim) and mock data as ES module"
```

---

## Task 3: Icons Component

**Files:**
- Create: `src/components/icons.jsx`

- [ ] **Step 1: Create `src/components/icons.jsx`**

Exact content of `finly/project/src/icons.jsx` with two changes:
1. Remove `window.Icon = Icon;`
2. Add `export default Icon;` at the end

The full SVG switch statement (62 cases) is copied verbatim. Only the last line changes:

```jsx
// [full Icon component from finly/project/src/icons.jsx — copy verbatim]
// Replace final line:
//   window.Icon = Icon;
// With:
export default Icon;
```

- [ ] **Step 2: Commit**

```bash
git add src/components/icons.jsx
git commit -m "feat: add Icon component as ES module"
```

---

## Task 4: UI Primitives

**Files:**
- Create: `src/components/ui.jsx`

- [ ] **Step 1: Create `src/components/ui.jsx`**

Four changes vs `finly/project/src/ui.jsx`:
1. Add React/data/icon imports at top
2. Remove `const { useState, useMemo, useEffect, useRef } = React;` (using import instead)
3. Add `export` before each `const`
4. Replace `Object.assign(window, {...})` with nothing (exports handle it)

```jsx
import { useState, useMemo, useEffect, useRef } from 'react';
import Icon from './icons.jsx';
import { BRLn, categories } from '../data/data.js';

export const cls = (...a) => a.filter(Boolean).join(' ');

export const FinlyLogo = ({ size = 22 }) => (
  <div className="finly-logo" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect x="2" y="2" width="20" height="20" rx="6" fill="#0B0B0C"/>
      <path d="M7 17V8.5a2 2 0 0 1 2-2h6" stroke="#F5F5F2" strokeWidth="1.8" strokeLinecap="round"/>
      <path d="M7 12h6" stroke="#F5F5F2" strokeWidth="1.8" strokeLinecap="round"/>
      <circle cx="16.5" cy="16.5" r="2.2" fill="#34D399"/>
    </svg>
    <span style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 600, letterSpacing: '-0.02em' }}>Finly</span>
  </div>
);

export const Avatar = ({ name, size = 28, bg }) => {
  const initials = name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: bg || '#E7E5E0', color: '#1E1E1E',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.38, fontWeight: 600, letterSpacing: '0.02em',
      flexShrink: 0,
    }}>{initials}</div>
  );
};

export const Amount = ({ value, size = 14, dim = false, forceSign = false }) => {
  const pos = value >= 0;
  const color = dim ? 'var(--text-dim)' : pos ? 'var(--pos)' : 'var(--text)';
  const sign = forceSign ? (pos ? '+' : '−') : (pos ? '' : '−');
  const abs = Math.abs(value);
  return (
    <span style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', fontFeatureSettings: '"tnum"', fontSize: size, color, whiteSpace: 'nowrap', fontWeight: 500, letterSpacing: '-0.01em' }}>
      {sign}R$ {BRLn(abs)}
    </span>
  );
};

export const Chip = ({ children, tone = 'default', size = 'sm' }) => {
  const tones = {
    default: { bg: '#F0EFEA', fg: '#3A3A38' },
    pos:     { bg: '#E6F5EC', fg: '#0F6B3D' },
    neg:     { bg: '#FBEAE7', fg: '#8A2418' },
    info:    { bg: '#EAEEF8', fg: '#26407A' },
    warn:    { bg: '#FBF1DF', fg: '#7A5610' },
    mute:    { bg: 'transparent', fg: '#8B8B85', border: '1px solid #E4E2DC' },
  };
  const t = tones[tone] || tones.default;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: size === 'xs' ? '2px 6px' : '3px 8px',
      background: t.bg, color: t.fg, border: t.border || 'none',
      borderRadius: 999, fontSize: size === 'xs' ? 10.5 : 11.5,
      fontWeight: 500, letterSpacing: '0.01em',
    }}>{children}</span>
  );
};

export const CatDot = ({ cat, size = 28 }) => {
  const c = categories[cat];
  if (!c) return null;
  const palette = {
    mercado: '#10B981', restaurante: '#D97706', transporte: '#0EA5E9',
    moradia: '#2A3AA8', lazer: '#EC4899', saude: '#14B8A6',
    assinatura: '#7C3AED', educacao: '#F59E0B', vestuario: '#E11D48',
    salario: '#0F6B3D', freelance: '#0F6B3D', rendimento: '#0F6B3D', reembolso: '#0F6B3D',
    transferencia: '#6366F1',
  };
  const bg = palette[cat] || '#888';
  return (
    <div style={{
      width: size, height: size, borderRadius: 8,
      background: `${bg}1E`, color: bg,
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>
      <Icon name={c.icon} size={size * 0.55} stroke={1.7} />
    </div>
  );
};

export const CashflowChart = ({ data, height = 140, showAxis = true }) => {
  const max = Math.max(...data.map(d => Math.max(d.inc, d.out)));
  const w = 640;
  const pad = { l: 44, r: 8, t: 12, b: 24 };
  const iw = w - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const bw = iw / data.length;
  const yTicks = [0, max * 0.5, max];
  return (
    <svg viewBox={`0 0 ${w} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
      {showAxis && yTicks.map((t, i) => {
        const y = pad.t + ih - (t / max) * ih;
        return (
          <g key={i}>
            <line x1={pad.l} y1={y} x2={w - pad.r} y2={y} stroke="#E9E7E1" strokeWidth="1" strokeDasharray={i === 0 ? '' : '2 3'}/>
            <text x={pad.l - 6} y={y + 3} fill="#A8A69E" fontSize="10" textAnchor="end" fontFamily="var(--font-mono)">
              {t >= 1000 ? (t/1000).toFixed(1) + 'k' : Math.round(t)}
            </text>
          </g>
        );
      })}
      {data.map((d, i) => {
        const x = pad.l + i * bw;
        const incH = (d.inc / max) * ih;
        const outH = (d.out / max) * ih;
        const barW = Math.max(3, bw * 0.34);
        return (
          <g key={i}>
            <rect x={x + bw * 0.5 - barW - 1} y={pad.t + ih - incH} width={barW} height={incH} fill="#10B981" rx="2" />
            <rect x={x + bw * 0.5 + 1}         y={pad.t + ih - outH} width={barW} height={outH} fill="#2A3AA8" rx="2" />
            {showAxis && i % 3 === 0 && (
              <text x={x + bw * 0.5} y={height - 8} fill="#A8A69E" fontSize="10" textAnchor="middle" fontFamily="var(--font-mono)">{d.d}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

export const CategoryDonut = ({ items, size = 180, stroke = 18 }) => {
  const total = items.reduce((s, x) => s + x.value, 0);
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;
  let acc = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size/2} cy={size/2} r={r} stroke="#F0EFEA" strokeWidth={stroke} fill="none" />
      {items.map((it, i) => {
        const frac = it.value / total;
        const len = C * frac;
        const off = C * acc;
        acc += frac;
        return (
          <circle key={i} cx={size/2} cy={size/2} r={r}
            stroke={it.color} strokeWidth={stroke} fill="none"
            strokeDasharray={`${len} ${C}`}
            strokeDashoffset={-off}
            transform={`rotate(-90 ${size/2} ${size/2})`}
            strokeLinecap="butt"
          />
        );
      })}
    </svg>
  );
};

export const Segmented = ({ value, onChange, options }) => (
  <div className="segmented">
    {options.map(o => (
      <button key={o.value} className={cls('seg-btn', value === o.value && 'active')} onClick={() => onChange(o.value)}>
        {o.label}
      </button>
    ))}
  </div>
);
```

- [ ] **Step 2: Commit**

```bash
git add src/components/ui.jsx
git commit -m "feat: add UI primitives as ES module"
```

---

## Task 5: Shell (Sidebar + Topbar)

**Files:**
- Create: `src/components/Shell.jsx`

- [ ] **Step 1: Create `src/components/Shell.jsx`**

Key difference from prototype: `Sidebar` uses `NavLink` from react-router-dom (no `view`/`setView` props). `Topbar` drops the unused `right` prop.

```jsx
import { NavLink } from 'react-router-dom';
import Icon from './icons.jsx';
import { FinlyLogo, Avatar, cls } from './ui.jsx';

export const Sidebar = () => {
  const items = [
    { to: '/',             label: 'Visão geral',   icon: 'dashboard', end: true },
    { to: '/accounts',     label: 'Contas',        icon: 'wallet' },
    { to: '/transactions', label: 'Transações',    icon: 'list' },
    { to: '/cards',        label: 'Cartões',       icon: 'card' },
  ];
  const secondary = [
    { id: 'budgets', label: 'Orçamentos',    icon: 'target' },
    { id: 'reports', label: 'Relatórios',    icon: 'chart' },
    { id: 'shared',  label: 'Compartilhado', icon: 'people' },
  ];

  return (
    <aside className="sidebar">
      <div className="sb-brand">
        <FinlyLogo />
      </div>

      <div className="sb-section">
        <div className="sb-label">Principal</div>
        {items.map(it => (
          <NavLink
            key={it.to}
            to={it.to}
            end={it.end}
            className={({ isActive }) => cls('sb-item', isActive && 'active')}
          >
            <Icon name={it.icon} size={17} />
            <span>{it.label}</span>
          </NavLink>
        ))}
      </div>

      <div className="sb-section">
        <div className="sb-label">Gestão</div>
        {secondary.map(it => (
          <button key={it.id} className="sb-item">
            <Icon name={it.icon} size={17} />
            <span>{it.label}</span>
            <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--text-dim)' }}>Em breve</span>
          </button>
        ))}
      </div>

      <div style={{ flex: 1 }}/>

      <div className="sb-ob">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <div className="pulse-dot"/>
          <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text)' }}>Open Finance</span>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-dim)', lineHeight: 1.45 }}>
          3 de 4 contas sincronizadas<br/>
          <span style={{ fontFamily: 'var(--font-mono)' }}>há 4 min</span>
        </div>
      </div>

      <div className="sb-user">
        <Avatar name="Marina S" bg="#1E1E1E" style={{ color: '#F5F5F2' }} />
        <div style={{ lineHeight: 1.2, flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600 }}>Marina Silva</div>
          <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>Plano Plus</div>
        </div>
        <Icon name="settings" size={15} />
      </div>
    </aside>
  );
};

export const Topbar = ({ title, subtitle, onNew }) => (
  <header className="topbar">
    <div>
      <div style={{ fontSize: 11, color: 'var(--text-dim)', fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
        {subtitle}
      </div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 600, letterSpacing: '-0.02em', margin: '2px 0 0' }}>
        {title}
      </h1>
    </div>
    <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
      <button className="btn btn-ghost">
        <Icon name="search" size={15}/> <span>Buscar</span>
        <kbd className="kbd">⌘K</kbd>
      </button>
      <button className="btn btn-ghost" style={{ padding: '0 10px' }}>
        <Icon name="bell" size={16}/>
      </button>
      <button className="btn btn-primary" onClick={onNew}>
        <Icon name="plus" size={15}/> <span>Nova transação</span>
      </button>
    </div>
  </header>
);
```

- [ ] **Step 2: Commit**

```bash
git add src/components/Shell.jsx
git commit -m "feat: add Shell (Sidebar + Topbar) with NavLink routing"
```

---

## Task 6: NewTransactionModal

**Files:**
- Create: `src/components/modals/NewTransactionModal.jsx`

- [ ] **Step 1: Create `src/components/modals/NewTransactionModal.jsx`**

Content is `finly/project/src/modal.jsx` with these changes:
1. Add imports at top
2. Remove `const { useState, useEffect } = React;` line (now using import)
3. Remove `window.NewTransactionModal = NewTransactionModal;`
4. Add `export default NewTransactionModal;`

```jsx
import { useState, useEffect } from 'react';
import Icon from '../icons.jsx';
import { Avatar, CatDot, cls } from '../ui.jsx';
import { accounts, cards, categories, BRL, BRLn } from '../../data/data.js';

const NewTransactionModal = ({ open, onClose }) => {
  // [copy full component body from finly/project/src/modal.jsx lines 3–214 verbatim]
  // The component body is unchanged — only the import/export scaffolding differs
};

export default NewTransactionModal;
```

The full component body (lines 3–214 of `modal.jsx`) is copied verbatim — no logic changes.

- [ ] **Step 2: Commit**

```bash
git add src/components/modals/NewTransactionModal.jsx
git commit -m "feat: add NewTransactionModal"
```

---

## Task 7: TransferModal + ImportModal

**Files:**
- Create: `src/components/modals/TransferModal.jsx`
- Create: `src/components/modals/ImportModal.jsx`

Both are extracted from `finly/project/src/accounts.jsx`.

- [ ] **Step 1: Create `src/components/modals/TransferModal.jsx`**

Source: `accounts.jsx` lines 454–554 (the `TransferModal` component).

```jsx
import { useState } from 'react';
import Icon from '../icons.jsx';
import { Segmented } from '../ui.jsx';
import { accounts, BRLn } from '../../data/data.js';

const TransferModal = ({ onClose, fromId }) => {
  // [copy TransferModal body from accounts.jsx lines 455–553 verbatim]
};

export default TransferModal;
```

- [ ] **Step 2: Create `src/components/modals/ImportModal.jsx`**

Source: `accounts.jsx` lines 236–451 (the `ImportModal` component).

Note: The prototype uses `React.Fragment` — in this module use the named import `Fragment`.

```jsx
import { useState, Fragment } from 'react';
import Icon from '../icons.jsx';
import { Amount, Chip, cls } from '../ui.jsx';
import { accounts } from '../../data/data.js';

const ImportModal = ({ onClose }) => {
  // [copy ImportModal body from accounts.jsx lines 237–450 verbatim]
  // Replace React.Fragment with Fragment throughout
};

export default ImportModal;
```

- [ ] **Step 3: Commit**

```bash
git add src/components/modals/TransferModal.jsx src/components/modals/ImportModal.jsx
git commit -m "feat: add TransferModal and ImportModal"
```

---

## Task 8: Dashboard Page

**Files:**
- Create: `src/pages/Dashboard.jsx`

- [ ] **Step 1: Create `src/pages/Dashboard.jsx`**

Source: `finly/project/src/dashboard.jsx` (361 lines). Changes:
1. Add imports at top
2. Remove `const { useState } = React;` line
3. Add `export default Dashboard;` at the end

```jsx
import { useState } from 'react';
import Icon from '../components/icons.jsx';
import { cls, Amount, Chip, CatDot, CashflowChart, CategoryDonut } from '../components/ui.jsx';
import { BRL, BRLn, transactions, budgets, cashflow, upcoming, splits, categories, accounts } from '../data/data.js';

// [copy full content of finly/project/src/dashboard.jsx lines 2–361 verbatim]
// (KPI, CashflowCard, CategoryCard, BudgetCard, UpcomingCard, SplitsCard, AIInsightCard,
//  DashboardHybrid, DashboardCards, DashboardTable, Dashboard)

export default Dashboard;
```

The `Dashboard` component signature (unchanged from prototype):
```jsx
const Dashboard = ({ layout = 'hybrid', hideBalances = false, setHideBalances, onNew }) => { ... }
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/Dashboard.jsx
git commit -m "feat: add Dashboard page"
```

---

## Task 9: Transactions Page

**Files:**
- Create: `src/pages/Transactions.jsx`

- [ ] **Step 1: Create `src/pages/Transactions.jsx`**

Source: `finly/project/src/transactions.jsx` (154 lines). Changes:
1. Add imports at top
2. Remove `const { useState, useMemo } = React;` line
3. Add `export default Transactions;`

```jsx
import { useState, useMemo } from 'react';
import Icon from '../components/icons.jsx';
import { cls, Amount, Chip, CatDot, Segmented } from '../components/ui.jsx';
import { transactions, categories, accounts, cards } from '../data/data.js';

// [copy full content of finly/project/src/transactions.jsx lines 2–154 verbatim]

export default Transactions;
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/Transactions.jsx
git commit -m "feat: add Transactions page"
```

---

## Task 10: Cards Page

**Files:**
- Create: `src/pages/Cards.jsx`

- [ ] **Step 1: Create `src/pages/Cards.jsx`**

Source: `finly/project/src/cards.jsx` (168 lines). Changes:
1. Add imports at top
2. Remove `const { useState } = React;` line
3. Add `export default Cards;`

```jsx
import { useState } from 'react';
import Icon from '../components/icons.jsx';
import { cls, Amount, CatDot, CategoryDonut } from '../components/ui.jsx';
import { BRLn, cards, transactions, categories } from '../data/data.js';

// [copy full content of finly/project/src/cards.jsx lines 2–168 verbatim]

export default Cards;
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/Cards.jsx
git commit -m "feat: add Cards page"
```

---

## Task 11: Accounts Page

**Files:**
- Create: `src/pages/Accounts.jsx`

- [ ] **Step 1: Create `src/pages/Accounts.jsx`**

Source: `finly/project/src/accounts.jsx` lines 1–233 (`Accounts` + `AccountDrawer` components only — `ImportModal` and `TransferModal` are now separate modules).

Changes:
1. Add imports at top (including TransferModal + ImportModal from modals/)
2. Remove `const { useState } = React;` line
3. Remove `window.Accounts = Accounts;`
4. Add `export default Accounts;`

```jsx
import { useState } from 'react';
import Icon from '../components/icons.jsx';
import { cls, Chip, Avatar } from '../components/ui.jsx';
import { BRLn, accounts } from '../data/data.js';
import TransferModal from '../components/modals/TransferModal.jsx';
import ImportModal from '../components/modals/ImportModal.jsx';

// [copy Accounts component from accounts.jsx lines 2–163 verbatim]
// [copy AccountDrawer component from accounts.jsx lines 166–233 verbatim]

export default Accounts;
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/Accounts.jsx
git commit -m "feat: add Accounts page with AccountDrawer"
```

---

## Task 12: App + main (Routing)

**Files:**
- Create: `src/main.jsx`
- Create: `src/App.jsx`

- [ ] **Step 1: Create `src/main.jsx`**

```jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './style.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename="/finly">
      <App />
    </BrowserRouter>
  </StrictMode>
);
```

- [ ] **Step 2: Create `src/App.jsx`**

This replaces the inline `<script type="text/babel">` in `Finly.html`. Uses `useLocation` to derive page title/subtitle instead of the prototype's `titles` object keyed by view name. Drops the `Tweaks` panel (design-tool only, not needed in production).

```jsx
import { useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Sidebar, Topbar } from './components/Shell.jsx';
import NewTransactionModal from './components/modals/NewTransactionModal.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Transactions from './pages/Transactions.jsx';
import Cards from './pages/Cards.jsx';
import Accounts from './pages/Accounts.jsx';

const TWEAK_DEFAULTS = { dashboardLayout: 'hybrid', hideBalances: false };

const PAGE_META = {
  '/':             { title: 'Visão geral',       subtitle: 'Abril de 2026' },
  '/transactions': { title: 'Transações',         subtitle: '25 movimentações · Abril' },
  '/cards':        { title: 'Cartões de crédito', subtitle: '3 cartões ativos' },
  '/accounts':     { title: 'Contas',             subtitle: '4 contas · 3 conectadas' },
};

function ComingSoon() {
  return (
    <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-dim)' }}>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, color: 'var(--text)' }}>Em breve</div>
      <div style={{ marginTop: 6, fontSize: 13 }}>Esta área ainda não foi desenhada neste protótipo.</div>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const [modal, setModal] = useState(false);
  const [tweaks, setTweaks] = useState(() => {
    try { return { ...TWEAK_DEFAULTS, ...JSON.parse(localStorage.getItem('finly.tweaks') || '{}') }; }
    catch { return TWEAK_DEFAULTS; }
  });

  useEffect(() => { localStorage.setItem('finly.tweaks', JSON.stringify(tweaks)); }, [tweaks]);

  useEffect(() => {
    const h = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setModal(true);
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  const { title, subtitle } = PAGE_META[location.pathname] || { title: 'Finly', subtitle: '' };
  const setHideBalances = (fn) => setTweaks(t => ({ ...t, hideBalances: typeof fn === 'function' ? fn(t.hideBalances) : fn }));

  return (
    <div className="app">
      <Sidebar />
      <div>
        <Topbar title={title} subtitle={subtitle} onNew={() => setModal(true)} />
        <main className="main">
          <Routes>
            <Route path="/" element={
              <Dashboard
                layout={tweaks.dashboardLayout}
                hideBalances={tweaks.hideBalances}
                setHideBalances={setHideBalances}
                onNew={() => setModal(true)}
              />
            } />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/cards" element={<Cards />} />
            <Route path="/accounts" element={<Accounts />} />
            <Route path="*" element={<ComingSoon />} />
          </Routes>
        </main>
      </div>
      <NewTransactionModal open={modal} onClose={() => setModal(false)} />
    </div>
  );
}
```

- [ ] **Step 3: Run dev server and verify app loads**

```bash
npm run dev
```

Open `http://localhost:5173/finly/`.

Expected: Finly app renders with sidebar and Dashboard view visible. No console errors.

- [ ] **Step 4: Verify all 4 routes**

Navigate to each URL and confirm the correct page renders:
- `http://localhost:5173/finly/` → Dashboard (KPI row, cashflow chart, category donut)
- `http://localhost:5173/finly/transactions` → Transaction list grouped by day
- `http://localhost:5173/finly/cards` → Card carousel (3 cards)
- `http://localhost:5173/finly/accounts` → Account table (4 rows)

Active sidebar item must highlight correctly for each route.

- [ ] **Step 5: Verify ⌘N modal**

Press `Ctrl+N` (Linux/Windows) or `⌘N` (Mac). Expected: `NewTransactionModal` opens with "Novo lançamento" header and 3 tabs (Despesa / Receita / Transferência). Press `Escape`. Expected: modal closes.

- [ ] **Step 6: Verify Accounts modals**

Go to `/finly/accounts`. Click "Transferir". Expected: `TransferModal` opens with "Mover dinheiro" header. Close it. Click "Importar". Expected: `ImportModal` opens at step 1 "Suba um arquivo OFX ou XLSX". Click "Próximo" without selecting a file — button should be disabled. Select a file, click "Próximo" — advances to step 3 (OFX) or step 2 (XLSX).

- [ ] **Step 7: Verify AccountDrawer**

Click any row in the accounts table. Expected: `AccountDrawer` slides in from the right with account details. Click outside — drawer closes.

- [ ] **Step 8: Verify Dashboard layout variants**

localStorage key `finly.tweaks` controls layout. Open browser console and run:
```js
localStorage.setItem('finly.tweaks', JSON.stringify({dashboardLayout:'cards'}));
location.reload();
```
Expected: Dashboard switches to Cards layout. Repeat with `'table'` and `'hybrid'`.

- [ ] **Step 9: Commit**

```bash
git add src/main.jsx src/App.jsx
git commit -m "feat: wire React Router v6, App shell, and ⌘N shortcut"
```

---

## Task 13: Production Build + Nginx Config

**Files:**
- Create: `.gitignore` (add `dist/`)
- No new source files

- [ ] **Step 1: Add .gitignore**

```bash
echo "node_modules/\ndist/" > .gitignore
git add .gitignore
git commit -m "chore: add .gitignore"
```

- [ ] **Step 2: Run production build**

```bash
npm run build
```

Expected: `dist/` directory created. No build errors. Output shows chunk sizes.

- [ ] **Step 3: Verify asset paths use `/finly/` prefix**

```bash
grep 'src=' dist/index.html
```

Expected: script `src` starts with `/finly/assets/...`

- [ ] **Step 4: Smoke-test the production build**

```bash
npm run preview
```

Open `http://localhost:4173/finly/`. Navigate all 4 routes. Confirm no broken assets or blank screens.

- [ ] **Step 5: Note nginx configuration for deployment**

The nginx server block for `cassiorodrigues.tech` needs this location block pointing at the built `dist/` folder:

```nginx
location /finly/ {
    alias /srv/finly/dist/;
    try_files $uri $uri/ /finly/index.html;
}
```

- `alias` (not `root`) is required because the location path includes `/finly/`
- `try_files ... /finly/index.html` makes React Router handle all client-side routes

- [ ] **Step 6: Commit build verification note**

```bash
git add .
git commit -m "build: production-ready — verified at /finly/ subpath"
```

---

## Spec Coverage Checklist

| Requirement | Task |
|---|---|
| Vite 5 + React 18, JavaScript only | Task 1 |
| `base: '/finly/'` in vite.config.js | Task 1 |
| `BrowserRouter basename="/finly"` | Task 12 |
| CSS ported 1:1 from prototype | Task 2 |
| Mock data as named ES exports | Task 2 |
| Icon component (all SVG glyphs) | Task 3 |
| Shared UI primitives (FinlyLogo, Avatar, Amount, Chip, CatDot, CashflowChart, CategoryDonut, Segmented) | Task 4 |
| Shell — Sidebar with NavLink active state | Task 5 |
| Shell — Topbar with "Nova transação" button | Task 5 |
| NewTransactionModal (⌘N / ⌘N, tabs, category grid, split, recurring, installments) | Task 6 + Task 12 |
| TransferModal | Task 7 |
| ImportModal (3-step wizard: upload → mapping → preview) | Task 7 |
| Dashboard — KPI row with privacy toggle | Task 8 |
| Dashboard — Cashflow bar chart | Task 8 |
| Dashboard — Category donut | Task 8 |
| Dashboard — Budget progress bars | Task 8 |
| Dashboard — Upcoming charges | Task 8 |
| Dashboard — Expense split summary | Task 8 |
| Dashboard — AI Insight card | Task 8 |
| Dashboard — 3 layout variants via localStorage-persisted tweaks | Task 8 + Task 12 |
| Transactions — search, kind/category/account filter, date range | Task 9 |
| Transactions — grouped by day with daily balance | Task 9 |
| Cards — carousel of 3 cards | Task 10 |
| Cards — invoice detail with limit bar | Task 10 |
| Cards — top categories + transaction table per card | Task 10 |
| Accounts — KPI row | Task 11 |
| Accounts — account table with Open Finance badges | Task 11 |
| Accounts — AccountDrawer | Task 11 |
| Routes: /, /transactions, /cards, /accounts | Task 12 |
| "Em breve" placeholder for unimplemented routes | Task 12 |
| Nginx config documented | Task 13 |
| Production build verified at /finly/ subpath | Task 13 |
