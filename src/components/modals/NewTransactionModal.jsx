import { useState, useEffect } from 'react';
import Icon from '../icons.jsx';
import { Avatar, CatDot, cls } from '../ui.jsx';
import { accounts, cards, categories, BRL, BRLn } from '../../data/data.js';

// New transaction modal — tabs: despesa / receita / transferência
const NewTransactionModal = ({ open, onClose }) => {
  const [mode, setMode] = useState('out'); // out | in | mov
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');
  const [cat, setCat] = useState('mercado');
  const [src, setSrc] = useState('a1');
  const [toAcc, setToAcc] = useState('a3');
  const [date, setDate] = useState('2026-04-19');
  const [method, setMethod] = useState('débito');
  const [split, setSplit] = useState(false);
  const [people, setPeople] = useState(['Ana']);
  const [recurring, setRecurring] = useState(false);
  const [installments, setInstallments] = useState(1);

  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape' && open) onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);

  if (!open) return null;

  const catList = Object.entries(categories).filter(([k, c]) => {
    if (mode === 'out') return c.kind === 'out';
    if (mode === 'in')  return c.kind === 'in';
    return c.kind === 'mov';
  });

  const amtNum = parseFloat(amount.replace(',', '.')) || 0;
  const splitAmount = split && people.length > 0 ? amtNum / (people.length + 1) : amtNum;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 500 }}>Novo lançamento</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', marginTop: 2 }}>
              Registrar movimentação
            </div>
          </div>
          <button className="icon-btn" onClick={onClose}><Icon name="x" size={16}/></button>
        </div>

        <div className="modal-tabs">
          <button className={cls('mtab', mode==='out' && 'active')} onClick={() => { setMode('out'); setCat('mercado'); }}>
            <span className="dot" style={{ background: 'var(--neg)'}}/> Despesa
          </button>
          <button className={cls('mtab', mode==='in' && 'active')} onClick={() => { setMode('in'); setCat('salario'); }}>
            <span className="dot" style={{ background: 'var(--pos)'}}/> Receita
          </button>
          <button className={cls('mtab', mode==='mov' && 'active')} onClick={() => { setMode('mov'); setCat('transferencia'); }}>
            <span className="dot" style={{ background: '#888'}}/> Transferência
          </button>
        </div>

        <div className="modal-body">
          {/* Amount */}
          <div className="field field-hero">
            <label>Valor</label>
            <div className="amt-input">
              <span className="amt-currency">R$</span>
              <input
                autoFocus
                inputMode="decimal"
                placeholder="0,00"
                value={amount}
                onChange={e => setAmount(e.target.value.replace(/[^\d,.]/g, ''))}
              />
              {mode !== 'mov' && (
                <span className="amt-sign" style={{ color: mode === 'in' ? 'var(--pos)' : 'var(--neg)' }}>
                  {mode === 'in' ? '+' : '−'}
                </span>
              )}
            </div>
          </div>

          <div className="field-grid">
            <div className="field">
              <label>Descrição</label>
              <input placeholder={mode==='out' ? 'Ex.: Pão de Açúcar' : mode==='in' ? 'Ex.: Freela Fintech' : 'Ex.: Reserva de emergência'} value={desc} onChange={e => setDesc(e.target.value)} />
            </div>
            <div className="field">
              <label>Data</label>
              <div className="input-like" style={{ fontFamily: 'var(--font-mono)' }}>
                <Icon name="calendar" size={14}/>
                <input type="date" value={date} onChange={e => setDate(e.target.value)} />
              </div>
            </div>
          </div>

          {mode !== 'mov' ? (
            <div className="field-grid">
              <div className="field">
                <label>Categoria</label>
                <div className="cat-grid">
                  {catList.slice(0, 9).map(([k, c]) => (
                    <button key={k} className={cls('cat-pill', cat === k && 'active')} onClick={() => setCat(k)}>
                      <CatDot cat={k} size={22}/>
                      <span>{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="field">
                <label>{mode === 'out' ? 'Pago com' : 'Recebido em'}</label>
                <div className="src-list">
                  {accounts.map(a => (
                    <button key={a.id} className={cls('src-opt', src===a.id && 'active')} onClick={() => setSrc(a.id)}>
                      <span style={{ width: 3, height: 22, background: a.color, borderRadius: 2 }}/>
                      <div style={{ flex: 1, textAlign: 'left' }}>
                        <div style={{ fontSize: 12.5, fontWeight: 500 }}>{a.bank}</div>
                        <div style={{ fontSize: 10.5, color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>••{a.last4} · {BRL(a.balance)}</div>
                      </div>
                      {src === a.id && <Icon name="check" size={13}/>}
                    </button>
                  ))}
                  {mode === 'out' && cards.map(c => (
                    <button key={c.id} className={cls('src-opt', src===c.id && 'active')} onClick={() => setSrc(c.id)}>
                      <span style={{ width: 3, height: 22, background: c.color, borderRadius: 2 }}/>
                      <div style={{ flex: 1, textAlign: 'left' }}>
                        <div style={{ fontSize: 12.5, fontWeight: 500 }}>{c.name} <span style={{ color: 'var(--text-dim)', fontWeight: 400 }}>· cartão</span></div>
                        <div style={{ fontSize: 10.5, color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>••{c.last4}</div>
                      </div>
                      {src === c.id && <Icon name="check" size={13}/>}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="field-grid">
              <div className="field">
                <label>De</label>
                <select className="sel" value={src} onChange={e => setSrc(e.target.value)}>
                  {accounts.map(a => <option key={a.id} value={a.id}>{a.bank} · {a.name} — {BRL(a.balance)}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Para</label>
                <select className="sel" value={toAcc} onChange={e => setToAcc(e.target.value)}>
                  {accounts.filter(a => a.id !== src).map(a => <option key={a.id} value={a.id}>{a.bank} · {a.name}</option>)}
                </select>
              </div>
            </div>
          )}

          {/* Advanced options */}
          <div className="opt-row">
            <div className="field">
              <label>Método</label>
              <select className="sel" value={method} onChange={e => setMethod(e.target.value)}>
                <option>débito</option><option>crédito</option><option>PIX</option><option>TED</option><option>dinheiro</option><option>boleto</option>
              </select>
            </div>
            {mode === 'out' && method === 'crédito' && (
              <div className="field">
                <label>Parcelas</label>
                <select className="sel" value={installments} onChange={e => setInstallments(+e.target.value)}>
                  {[1,2,3,4,6,10,12].map(n => <option key={n} value={n}>{n}x {n>1 && `de R$ ${BRLn(amtNum/n)}`}</option>)}
                </select>
              </div>
            )}
            <label className="toggle">
              <input type="checkbox" checked={recurring} onChange={e => setRecurring(e.target.checked)}/>
              <span><Icon name="repeat" size={12}/> Recorrente (mensal)</span>
            </label>
            {mode === 'out' && (
              <label className="toggle">
                <input type="checkbox" checked={split} onChange={e => setSplit(e.target.checked)}/>
                <span><Icon name="split" size={12}/> Dividir com outras pessoas</span>
              </label>
            )}
          </div>

          {split && mode === 'out' && (
            <div className="split-box">
              <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 8 }}>Dividir R$ {BRLn(amtNum || 0)} entre {people.length + 1} pessoas</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <div className="split-chip"><Avatar name="Você" size={20}/> Você <span style={{ fontFamily:'var(--font-mono)', color:'var(--text-dim)', marginLeft:6 }}>R$ {BRLn(splitAmount)}</span></div>
                {people.map((p, i) => (
                  <div key={i} className="split-chip">
                    <Avatar name={p} size={20}/> {p}
                    <span style={{ fontFamily:'var(--font-mono)', color:'var(--text-dim)', marginLeft:6 }}>R$ {BRLn(splitAmount)}</span>
                    <button className="icon-btn" onClick={() => setPeople(people.filter((_, j) => j !== i))}><Icon name="x" size={11}/></button>
                  </div>
                ))}
                <button className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: 12 }} onClick={() => setPeople([...people, ['Bruno','Carlos','Diana','Eduardo'][people.length % 4]])}>
                  <Icon name="plus" size={12}/> Adicionar pessoa
                </button>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 8 }}>
                Sua parte: <b style={{ fontFamily:'var(--font-mono)', color: 'var(--text)' }}>R$ {BRLn(splitAmount)}</b> — os outros vão te dever R$ {BRLn(amtNum - splitAmount)} no total.
              </div>
            </div>
          )}
        </div>

        <div className="modal-foot">
          <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
            <kbd className="kbd">Esc</kbd> cancelar · <kbd className="kbd">⌘↵</kbd> salvar
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
            <button className="btn btn-primary" onClick={onClose}>
              Salvar {mode !== 'mov' ? (mode === 'in' ? 'receita' : 'despesa') : 'transferência'} {amtNum > 0 && `· R$ ${BRLn(amtNum)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewTransactionModal;
