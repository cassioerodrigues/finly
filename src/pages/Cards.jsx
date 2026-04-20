import { useState } from 'react';
import { Icon } from '../components/icons.jsx';
import { cls, Amount, CatDot, Chip, Segmented } from '../components/ui.jsx';
import { cards, transactions, categories, BRLn } from '../data/data.js';

// Cards / Faturas view
const Cards = () => {
  const [activeCard, setActiveCard] = useState(cards[0].id);
  const card = cards.find(c => c.id === activeCard);

  const cardTxs = transactions.filter(t => t.card === activeCard);
  const total = cardTxs.reduce((s, t) => s + t.amount, 0);
  const byCat = {};
  cardTxs.forEach(t => { byCat[t.cat] = (byCat[t.cat] || 0) + Math.abs(t.amount); });
  const topCats = Object.entries(byCat).sort((a,b) => b[1]-a[1]).slice(0, 4);

  const pct = (card.used / card.limit) * 100;

  return (
    <div className="cards-view">
      {/* Card row */}
      <div className="card-row">
        {cards.map(c => {
          const active = c.id === activeCard;
          const p = (c.used / c.limit) * 100;
          return (
            <button key={c.id} className={cls('cc', active && 'active')} onClick={() => setActiveCard(c.id)} style={{ background: c.color }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'auto' }}>
                <div>
                  <div style={{ fontSize: 10.5, letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.7 }}>Finly · {c.brand}</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 600, marginTop: 4 }}>{c.name}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                  <svg width="28" height="20" viewBox="0 0 28 20"><circle cx="10" cy="10" r="7" fill="#EB001B" opacity="0.85"/><circle cx="18" cy="10" r="7" fill="#F79E1B" opacity="0.85"/></svg>
                </div>
              </div>
              <div style={{ marginTop: 22 }}>
                <div style={{ fontSize: 10.5, opacity: 0.65, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Fatura atual</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 17, fontWeight: 500, letterSpacing: '-0.01em' }}>R$ {BRLn(c.used)}</div>
                <div style={{ marginTop: 8, height: 3, background: 'rgba(255,255,255,0.18)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ width: `${p}%`, height: '100%', background: 'rgba(255,255,255,0.85)' }}/>
                </div>
                <div style={{ fontSize: 10, marginTop: 5, opacity: 0.7, fontFamily: 'var(--font-mono)' }}>
                  •••• {c.last4} · {p.toFixed(0)}% do limite
                </div>
              </div>
            </button>
          );
        })}
        <button className="cc cc-add">
          <Icon name="plus" size={22}/>
          <span style={{ fontSize: 13, marginTop: 8 }}>Adicionar cartão</span>
        </button>
      </div>

      {/* Active card detail */}
      <div className="card-detail">
        <div className="panel">
          <div className="panel-head" style={{ padding: '18px 20px' }}>
            <div>
              <div className="panel-sub">Fatura atual · fecha {String(card.closingDay).padStart(2,'0')}/abr</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 600, letterSpacing: '-0.025em', marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>
                R$ {BRLn(card.used)}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 4 }}>
                Vencimento <b style={{ color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>{String(card.dueDay).padStart(2,'0')}/abr</b> · em 10 dias
              </div>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <button className="btn btn-ghost">Gerar PIX</button>
              <button className="btn btn-primary">Pagar fatura</button>
            </div>
          </div>
          <div style={{ padding: '0 20px 20px' }}>
            <div style={{ height: 6, background: '#F0EFEA', borderRadius: 3, overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', background: pct > 80 ? 'var(--neg)' : 'var(--accent)' }}/>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 11.5, color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
              <span>R$ {BRLn(card.used)} usados</span>
              <span>limite R$ {BRLn(card.limit)}</span>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div className="panel-title">Top categorias desta fatura</div>
          </div>
          <div style={{ padding: '4px 16px 16px' }}>
            {topCats.map(([k, v]) => {
              const c = categories[k];
              const p = (v / Math.abs(total)) * 100;
              return (
                <div key={k} style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <CatDot cat={k} size={24}/>
                    <span style={{ fontSize: 13, fontWeight: 500, flex: 1 }}>{c.label}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>R$ {BRLn(v)}</span>
                  </div>
                  <div style={{ marginTop: 6, height: 3, background: '#F0EFEA', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ width: `${p}%`, height: '100%', background: 'var(--accent)' }}/>
                  </div>
                </div>
              );
            })}
            {topCats.length === 0 && (
              <div style={{ padding: 30, textAlign: 'center', color: 'var(--text-dim)', fontSize: 12 }}>
                Sem lançamentos nesta fatura ainda.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">Lançamentos — {card.name}</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Segmented value="current" onChange={()=>{}} options={[
              { value: 'current', label: 'Atual' },
              { value: 'prev',    label: 'Anterior' },
              { value: 'next',    label: 'Próxima' },
            ]}/>
          </div>
        </div>
        {cardTxs.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-dim)', fontSize: 13 }}>
            Sem lançamentos neste cartão no período.
          </div>
        ) : (
          <table className="tx-table">
            <thead>
              <tr>
                <th>Descrição</th>
                <th>Categoria</th>
                <th>Parcela</th>
                <th>Data</th>
                <th style={{ textAlign: 'right' }}>Valor</th>
              </tr>
            </thead>
            <tbody>
              {cardTxs.map(t => {
                const c = categories[t.cat];
                return (
                  <tr key={t.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <CatDot cat={t.cat} size={28}/>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 500 }}>
                            {t.desc}
                            {t.recurring && <span style={{ color: 'var(--text-dim)', marginLeft: 6 }}><Icon name="repeat" size={11}/></span>}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>{t.method}</div>
                        </div>
                      </div>
                    </td>
                    <td><Chip size="xs">{c.label}</Chip></td>
                    <td><span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>{t.installments || '—'}</span></td>
                    <td><span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>{t.date.split('-').reverse().slice(0,2).join('/')}</span></td>
                    <td style={{ textAlign: 'right' }}><Amount value={t.amount} size={13}/></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Cards;
