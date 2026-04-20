import { useState, useMemo, useEffect } from 'react';
import Icon from '../components/icons.jsx';
import { Amount, Segmented, CatDot, Chip } from '../components/ui.jsx';
import { get } from '../api/client.js';

// Transactions view — list with filters
const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [cards, setCards] = useState([]);
  useEffect(() => {
    get('/transactions').then(r => setTransactions(r.data ?? []));
    get('/categories').then(r => setCategories(r.data ?? []));
    get('/accounts').then(r => setAccounts(r.data ?? []));
    get('/cards').then(r => setCards(r.data ?? []));
  }, []);

  const [q, setQ] = useState('');
  const [kind, setKind] = useState('all'); // all | in | out
  const [cat, setCat] = useState('all');
  const [src, setSrc] = useState('all'); // account/card id
  const [range, setRange] = useState('month');

  const filtered = useMemo(() => {
    return transactions.filter(t => {
      if (q && !t.desc.toLowerCase().includes(q.toLowerCase())) return false;
      if (kind === 'in' && t.amount < 0) return false;
      if (kind === 'out' && t.amount >= 0) return false;
      if (cat !== 'all' && String(t.category_id) !== cat) return false;
      if (src !== 'all' && t.account_id !== src && t.card_id !== src) return false;
      return true;
    });
  }, [q, kind, cat, src, transactions]);

  // group by date
  const groups = useMemo(() => {
    const map = {};
    filtered.forEach(t => { (map[t.date] ||= []).push(t); });
    return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const totalIn  = filtered.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const totalOut = filtered.filter(t => t.amount < 0).reduce((s, t) => s + t.amount, 0);

  const fmtDay = (d) => {
    const dt = new Date(d);
    const days = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
    const months = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
    if (d === '2026-04-19') return 'Hoje · Dom, 19 Abr';
    if (d === '2026-04-18') return 'Ontem · Sáb, 18 Abr';
    return `${days[dt.getUTCDay()]}, ${dt.getUTCDate()} ${months[dt.getUTCMonth()]}`;
  };

  return (
    <div className="tx-view">
      {/* Summary strip */}
      <div className="tx-summary">
        <div>
          <div className="tx-sum-label">Entradas no filtro</div>
          <Amount value={totalIn} size={20}/>
        </div>
        <div>
          <div className="tx-sum-label">Saídas no filtro</div>
          <Amount value={totalOut} size={20}/>
        </div>
        <div>
          <div className="tx-sum-label">Resultado</div>
          <Amount value={totalIn + totalOut} size={20} forceSign/>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <Segmented value={range} onChange={setRange} options={[
            { value: '7',     label: '7d' },
            { value: 'month', label: 'Este mês' },
            { value: '3',     label: '3 meses' },
            { value: 'year',  label: 'Ano' },
          ]}/>
        </div>
      </div>

      {/* Filter bar */}
      <div className="tx-filters">
        <div className="input">
          <Icon name="search" size={14}/>
          <input placeholder="Buscar descrição, tag ou valor..." value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <div className="divider"/>
        <Segmented value={kind} onChange={setKind} options={[
          { value: 'all', label: 'Todas' },
          { value: 'in',  label: 'Entradas' },
          { value: 'out', label: 'Saídas' },
        ]}/>
        <select value={cat} onChange={e => setCat(e.target.value)} className="sel">
          <option value="all">Todas categorias</option>
          <optgroup label="Despesas">
            {categories.filter(c => c.kind === 'out').map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </optgroup>
          <optgroup label="Receitas">
            {categories.filter(c => c.kind === 'in').map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </optgroup>
        </select>
        <select value={src} onChange={e => setSrc(e.target.value)} className="sel">
          <option value="all">Todas contas e cartões</option>
          <optgroup label="Contas">
            {accounts.map(a => <option key={a.id} value={a.id}>{a.bank} · {a.name}</option>)}
          </optgroup>
          <optgroup label="Cartões">
            {cards.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </optgroup>
        </select>
        <button className="btn btn-ghost"><Icon name="filter" size={14}/> Mais filtros</button>
        <button className="btn btn-ghost" style={{ marginLeft: 'auto' }}><Icon name="copy" size={14}/> Exportar</button>
      </div>

      {/* Grouped list */}
      <div className="tx-groups">
        {groups.map(([date, items]) => {
          const dayTotal = items.reduce((s,t)=>s+t.amount,0);
          return (
            <div key={date} className="tx-group">
              <div className="tx-day">
                <span>{fmtDay(date)}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--text-dim)' }}>
                  {items.length} {items.length === 1 ? 'lançamento' : 'lançamentos'} · saldo do dia <Amount value={dayTotal} size={11.5} forceSign/>
                </span>
              </div>
              <div className="tx-list">
                {items.map(t => {
                  const c = categories.find(x => x.id === t.category_id);
                  const source = t.card_id ? cards.find(x=>x.id===t.card_id) : accounts.find(x=>x.id===t.account_id);
                  return (
                    <div key={t.id} className="tx-row">
                      <CatDot cat={c?.key} size={32}/>
                      <div className="tx-desc">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: 13.5, fontWeight: 500 }}>{t.desc}</span>
                          {t.recurring && <Chip tone="mute" size="xs"><Icon name="repeat" size={10}/> Recorrente</Chip>}
                          {t.installments && t.installments !== '1/1' && <Chip tone="mute" size="xs">{t.installments}</Chip>}
                          {t.transfer_to && <Chip tone="mute" size="xs"><Icon name="swap" size={10}/> Transferência</Chip>}
                          {t.tags && t.tags.map(tag => <Chip key={tag} size="xs">#{tag}</Chip>)}
                        </div>
                        <div className="tx-meta">
                          <Chip size="xs">{c?.label}</Chip>
                          <span>·</span>
                          <span>{source ? (t.card_id ? source.name : `${source.bank} · ${source.name}`) : '—'}</span>
                          <span>·</span>
                          <span style={{ fontFamily: 'var(--font-mono)' }}>{t.time} · {t.method}</span>
                        </div>
                      </div>
                      <Amount value={t.amount} size={14}/>
                      <button className="icon-btn"><Icon name="more" size={15}/></button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
        {groups.length === 0 && (
          <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-dim)' }}>
            Nenhuma transação encontrada com esses filtros.
          </div>
        )}
      </div>
    </div>
  );
};

export default Transactions;
