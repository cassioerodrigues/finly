import { useState, useEffect } from 'react';
import Icon from '../components/icons.jsx';
import { cls, Amount, Chip, CatDot, CashflowChart, CategoryDonut, Avatar } from '../components/ui.jsx';
import { BRLn, budgets, cashflow, upcoming, splits } from '../data/data.js';
import { get } from '../api/client.js';

// Dashboard — 3 layout variations exposed via Tweak

// --- shared building blocks
const KPI = ({ label, value, delta, trend = 'flat', sub, hidden, onToggleHidden }) => (
  <div className="kpi">
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, minHeight: 26 }}>
      <span style={{ fontSize: 11.5, color: 'var(--text-dim)', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{label}</span>
      {onToggleHidden && (
        <button className="icon-btn" onClick={onToggleHidden} style={{ marginLeft: 'auto' }} title={hidden ? 'Mostrar' : 'Ocultar'}>
          <Icon name={hidden ? 'eye-off' : 'eye'} size={13}/>
        </button>
      )}
    </div>
    <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 600, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums', fontFeatureSettings: '"tnum", "ss01"', lineHeight: 1.1, minHeight: 32 }}>
      {hidden ? <span style={{ letterSpacing: 4 }}>••••••</span> : value}
    </div>
    <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, minHeight: 18 }}>
      {delta && (
        <span style={{ color: trend === 'up' ? 'var(--pos)' : trend === 'down' ? 'var(--neg)' : 'var(--text-dim)', display: 'inline-flex', alignItems: 'center', gap: 3, fontFamily: 'var(--font-mono)' }}>
          {trend === 'up' && <Icon name="trend-up" size={12}/>}
          {trend === 'down' && <Icon name="trend-down" size={12}/>}
          {delta}
        </span>
      )}
      {sub && <span style={{ color: 'var(--text-dim)' }}>{sub}</span>}
    </div>
  </div>
);

const CashflowCard = () => {
  const totalIn = cashflow.reduce((s, d) => s + d.inc, 0);
  const totalOut = cashflow.reduce((s, d) => s + d.out, 0);
  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <div className="panel-title">Fluxo de caixa</div>
          <div className="panel-sub">Últimos 30 dias</div>
        </div>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', fontSize: 12 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: '#34A36B' }}/>
            Entradas <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text)' }}>R$ {BRLn(totalIn)}</span>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: '#2A3AA8' }}/>
            Saídas <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text)' }}>R$ {BRLn(totalOut)}</span>
          </span>
        </div>
      </div>
      <div style={{ padding: '4px 16px 14px' }}>
        <CashflowChart data={cashflow} height={180} />
      </div>
    </div>
  );
};

const AccountsCard = ({ accounts }) => (
  <div className="panel">
    <div className="panel-head">
      <div className="panel-title">Contas</div>
      <button className="link-btn">Ver todas <Icon name="chevron-right" size={12}/></button>
    </div>
    <div className="panel-body">
      {accounts.map(a => (
        <div key={a.id} className="acc-row">
          <div style={{ width: 4, alignSelf: 'stretch', borderRadius: 2, background: a.color, marginRight: 10 }}/>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{a.bank}</span>
              {a.shared && <Chip tone="info" size="xs">Conjunta</Chip>}
              {a.open_banking && <span title="Open Finance" style={{ color: 'var(--pos)' }}><Icon name="link" size={12}/></span>}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text-dim)', marginTop: 1 }}>
              {a.name} · <span style={{ fontFamily: 'var(--font-mono)' }}>••{a.last4}</span>
            </div>
          </div>
          <Amount value={a.balance} size={13.5}/>
        </div>
      ))}
      <div className="acc-row" style={{ borderTop: '1px dashed #E4E2DC', paddingTop: 10, marginTop: 4 }}>
        <span style={{ fontSize: 12, color: 'var(--text-dim)', fontWeight: 500, flex: 1 }}>Patrimônio em contas</span>
        <Amount value={accounts.reduce((s, a) => s + a.balance, 0)} size={14} />
      </div>
    </div>
  </div>
);

const UpcomingCard = () => (
  <div className="panel">
    <div className="panel-head">
      <div className="panel-title">Próximas cobranças</div>
      <Chip tone="warn">4 recorrências</Chip>
    </div>
    <div className="panel-body">
      {upcoming.map((u, i) => (
        <div key={i} className="acc-row">
          <CatDot cat={u.cat} size={26}/>
          <div style={{ marginLeft: 10, flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 500 }}>{u.desc}</div>
            <div style={{ fontSize: 11.5, color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>{u.date}</div>
          </div>
          <Amount value={-u.amount} size={13}/>
        </div>
      ))}
    </div>
  </div>
);

const CategoriesDonut = () => {
  const cats = [
    { key: 'moradia',     label: 'Moradia',     value: 3392.80, color: '#2A3AA8' },
    { key: 'restaurante', label: 'Restaurante', value: 583.40,  color: '#D97706' },
    { key: 'mercado',     label: 'Mercado',     value: 430.13,  color: '#10B981' },
    { key: 'transporte',  label: 'Transporte',  value: 234.80,  color: '#0EA5E9' },
    { key: 'assinatura',  label: 'Assinaturas', value: 110.70,  color: '#7C3AED' },
    { key: 'lazer',       label: 'Lazer',       value: 78.00,   color: '#EC4899' },
  ];
  const total = cats.reduce((s, c) => s + c.value, 0);
  return (
    <div className="panel">
      <div className="panel-head">
        <div className="panel-title">Onde seu dinheiro foi</div>
        <div className="panel-sub">Abril · até hoje</div>
      </div>
      <div style={{ padding: 16, display: 'grid', gridTemplateColumns: '180px 1fr', gap: 18, alignItems: 'center' }}>
        <div style={{ position: 'relative', width: 180, height: 180 }}>
          <CategoryDonut items={cats} />
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: 10.5, color: 'var(--text-dim)', fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Total</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>R$ {BRLn(total)}</div>
          </div>
        </div>
        <div>
          {cats.map(c => (
            <div key={c.key} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', fontSize: 12.5 }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: c.color }}/>
              <span style={{ flex: 1 }}>{c.label}</span>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-dim)', fontSize: 11.5 }}>{((c.value/total)*100).toFixed(0)}%</span>
              <span style={{ fontFamily: 'var(--font-mono)', width: 92, textAlign: 'right' }}>R$ {BRLn(c.value)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const BudgetList = ({ categories }) => (
  <div className="panel">
    <div className="panel-head">
      <div className="panel-title">Orçamentos do mês</div>
      <button className="link-btn">Editar <Icon name="chevron-right" size={12}/></button>
    </div>
    <div className="panel-body">
      {budgets.map(b => {
        const c = categories.find(x => x.key === b.cat);
        const pct = Math.min(100, (b.spent / b.limit) * 100);
        const over = b.spent > b.limit * 0.9;
        return (
          <div key={b.cat} style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <CatDot cat={b.cat} size={24}/>
              <span style={{ fontSize: 13, fontWeight: 500, flex: 1 }}>{c?.label ?? b.cat}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-dim)' }}>
                R$ {BRLn(b.spent)} <span style={{ opacity: 0.6 }}>/ {BRLn(b.limit)}</span>
              </span>
            </div>
            <div style={{ marginTop: 6, height: 4, background: '#F0EFEA', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', background: over ? 'var(--neg)' : 'var(--accent)', transition: 'width .3s' }}/>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

const SplitsCard = () => {
  const netIn = splits.filter(s => s.direction === 'in').reduce((s, x) => s + x.owes, 0);
  const netOut = splits.filter(s => s.direction === 'out').reduce((s, x) => s + x.owes, 0);
  const net = netIn - netOut;
  return (
    <div className="panel">
      <div className="panel-head">
        <div className="panel-title">Split de despesas</div>
        <button className="link-btn">Nova divisão <Icon name="chevron-right" size={12}/></button>
      </div>
      <div style={{ padding: 16 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 12 }}>
          <span style={{ fontSize: 11, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 500 }}>Saldo líquido</span>
          <Amount value={net} size={18} forceSign />
        </div>
        {splits.map((s, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderTop: i === 0 ? 'none' : '1px solid var(--line)' }}>
            <Avatar name={s.person} size={28}/>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{s.person}</div>
              <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{s.direction === 'in' ? 'te deve' : 'você deve'}</div>
            </div>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: s.direction === 'in' ? 'var(--pos)' : 'var(--neg)' }}>
              {s.direction === 'in' ? '+' : '−'}R$ {BRLn(s.owes)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const InsightCard = () => (
  <div className="panel panel-dark">
    <div style={{ padding: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <Icon name="sparkle" size={14}/>
        <span style={{ fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 500 }}>Insight</span>
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 17, lineHeight: 1.35, letterSpacing: '-0.015em', marginBottom: 10 }}>
        Você já usou <b style={{ color: '#FBBF24' }}>97%</b> do orçamento de Restaurante — e ainda faltam 11 dias para o mês terminar.
      </div>
      <div style={{ fontSize: 12, opacity: 0.7, lineHeight: 1.5 }}>
        Ao ritmo atual, a categoria vai estourar em R$ 164 até 30/abr. Quer ajustar o limite?
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
        <button className="btn btn-on-dark">Ver detalhes</button>
        <button className="btn btn-on-dark-ghost">Ajustar limite</button>
      </div>
    </div>
  </div>
);

const RecentTxTable = ({ compact = false, limit = 6, transactions, categories, accounts, cards }) => (
  <div className="panel">
    <div className="panel-head">
      <div className="panel-title">Movimentações recentes</div>
      <button className="link-btn">Ver todas <Icon name="chevron-right" size={12}/></button>
    </div>
    <table className="tx-table">
      <thead>
        <tr>
          <th>Descrição</th>
          <th>Categoria</th>
          {!compact && <th>Conta / Cartão</th>}
          {!compact && <th>Data</th>}
          <th style={{ textAlign: 'right' }}>Valor</th>
        </tr>
      </thead>
      <tbody>
        {transactions.slice(0, limit).map(t => {
          const c = categories.find(x => x.id === t.category_id);
          const src = t.card_id ? cards.find(x => x.id === t.card_id) : accounts.find(x => x.id === t.account_id);
          return (
            <tr key={t.id}>
              <td>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <CatDot cat={c?.key} size={28}/>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
                      {t.desc}
                      {t.recurring && <span title="Recorrente" style={{ color: 'var(--text-dim)' }}><Icon name="repeat" size={11}/></span>}
                      {t.installments && <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>{t.installments}</span>}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>{t.time} · {t.method}</div>
                  </div>
                </div>
              </td>
              <td><Chip size="xs">{c?.label}</Chip></td>
              {!compact && <td><span style={{ fontSize: 12 }}>{src ? (src.bank || src.name) : '—'}</span></td>}
              {!compact && <td><span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>{t.date.split('-').reverse().slice(0,2).join('/')}</span></td>}
              <td style={{ textAlign: 'right' }}><Amount value={t.amount} size={13}/></td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

// ---- Dashboard variants
const Dashboard = ({ layout = 'hybrid', hideBalances = false, setHideBalances, onNew }) => {
  const [accounts, setAccounts] = useState([]);
  const [cards, setCards] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  useEffect(() => {
    get('/accounts').then(r => setAccounts(r.data ?? []));
    get('/cards').then(r => setCards(r.data ?? []));
    get('/transactions').then(r => setTransactions(r.data ?? []));
    get('/categories').then(r => setCategories(r.data ?? []));
  }, []);

  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0);
  const totalCardUsed = cards.reduce((s, c) => s + c.used, 0);
  const monthIn = 9724.27;
  const monthOut = 5228.31;
  const net = monthIn - monthOut;

  const kpis = (
    <div className="kpi-row">
      <KPI label="Saldo total" value={`R$ ${BRLn(totalBalance)}`} sub={`${accounts.length} contas`} hidden={hideBalances} onToggleHidden={() => setHideBalances(v => !v)} />
      <KPI label="Entradas · Abril" value={`R$ ${BRLn(monthIn)}`} delta="+12,4% vs mar" trend="up" hidden={hideBalances} />
      <KPI label="Saídas · Abril" value={`R$ ${BRLn(monthOut)}`} delta="−4,1% vs mar" trend="down" hidden={hideBalances} />
      <KPI label="Fatura em aberto" value={`R$ ${BRLn(totalCardUsed)}`} sub={`${cards.length} cartões`} hidden={hideBalances} />
    </div>
  );

  if (layout === 'cards') {
    return (
      <div className="dash">
        {kpis}
        <div className="dash-grid grid-2-1">
          <CashflowCard />
          <InsightCard />
        </div>
        <div className="dash-grid grid-1-1-1">
          <AccountsCard accounts={accounts} />
          <CategoriesDonut />
          <UpcomingCard />
        </div>
        <div className="dash-grid grid-2-1">
          <BudgetList categories={categories} />
          <SplitsCard />
        </div>
      </div>
    );
  }

  if (layout === 'table') {
    // Data-dense / tabela-first
    return (
      <div className="dash">
        {kpis}
        <div className="dash-grid grid-3-1">
          <RecentTxTable limit={10} transactions={transactions} categories={categories} accounts={accounts} cards={cards} />
          <InsightCard />
        </div>
        <div className="dash-grid grid-1-1">
          <CashflowCard />
          <BudgetList categories={categories} />
        </div>
        <div className="dash-grid grid-1-1-1">
          <AccountsCard accounts={accounts} />
          <UpcomingCard />
          <SplitsCard />
        </div>
      </div>
    );
  }

  // hybrid (default)
  return (
    <div className="dash">
      {kpis}
      <div className="dash-grid grid-2-1">
        <CashflowCard />
        <InsightCard />
      </div>
      <div className="dash-grid grid-2-1">
        <RecentTxTable limit={5} compact transactions={transactions} categories={categories} accounts={accounts} cards={cards} />
        <AccountsCard accounts={accounts} />
      </div>
      <div className="dash-grid grid-1-1-1">
        <BudgetList categories={categories} />
        <UpcomingCard />
        <SplitsCard />
      </div>
    </div>
  );
};

export default Dashboard;
