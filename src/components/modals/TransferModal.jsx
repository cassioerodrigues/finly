import { useState } from 'react';
import Icon from '../icons.jsx';
import { Segmented } from '../ui.jsx';
import { accounts, BRLn } from '../../data/data.js';

const TransferModal = ({ onClose, fromId }) => {
  const [from, setFrom] = useState(fromId || accounts[0].id);
  const [to, setTo] = useState(accounts.find(a => a.id !== (fromId || accounts[0].id))?.id || accounts[1].id);
  const [amount, setAmount] = useState('');
  const [when, setWhen] = useState('now');
  const [note, setNote] = useState('');

  const fromAcc = accounts.find(a => a.id === from);
  const toAcc = accounts.find(a => a.id === to);
  const amtNum = parseFloat(amount.replace(',','.')) || 0;
  const newFrom = fromAcc.balance - amtNum;
  const newTo = toAcc ? toAcc.balance + amtNum : 0;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 540 }}>
        <div className="modal-head">
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 500 }}>Transferência entre contas</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', marginTop: 2 }}>
              Mover dinheiro
            </div>
          </div>
          <button className="icon-btn" onClick={onClose}><Icon name="x" size={16}/></button>
        </div>
        <div className="modal-body">
          <div className="field field-hero">
            <label>Valor</label>
            <div className="amt-input">
              <span className="amt-currency">R$</span>
              <input autoFocus inputMode="decimal" placeholder="0,00" value={amount} onChange={e => setAmount(e.target.value.replace(/[^\d,.]/g, ''))} />
            </div>
          </div>

          <div className="transfer-flow">
            <div className="tf-side">
              <div className="tf-label">De</div>
              <select className="sel" value={from} onChange={e => { setFrom(e.target.value); if (e.target.value === to) setTo(accounts.find(a=>a.id!==e.target.value).id); }}>
                {accounts.map(a => <option key={a.id} value={a.id}>{a.bank} · ••{a.last4}</option>)}
              </select>
              <div className="tf-balance">
                <span>Saldo atual</span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>R$ {BRLn(fromAcc.balance)}</span>
              </div>
              {amtNum > 0 && (
                <div className="tf-balance tf-after">
                  <span>Após</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: newFrom < 0 ? 'var(--neg)' : 'var(--text)' }}>R$ {BRLn(newFrom)}</span>
                </div>
              )}
            </div>
            <div className="tf-arrow">
              <Icon name="arrow-right" size={18}/>
            </div>
            <div className="tf-side">
              <div className="tf-label">Para</div>
              <select className="sel" value={to} onChange={e => setTo(e.target.value)}>
                {accounts.filter(a => a.id !== from).map(a => <option key={a.id} value={a.id}>{a.bank} · ••{a.last4}</option>)}
              </select>
              <div className="tf-balance">
                <span>Saldo atual</span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>R$ {BRLn(toAcc.balance)}</span>
              </div>
              {amtNum > 0 && (
                <div className="tf-balance tf-after">
                  <span>Após</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--pos)' }}>R$ {BRLn(newTo)}</span>
                </div>
              )}
            </div>
          </div>

          <div className="field-grid">
            <div className="field">
              <label>Quando</label>
              <Segmented value={when} onChange={setWhen} options={[
                { value: 'now', label: 'Agora' },
                { value: 'sched', label: 'Agendar' },
              ]}/>
            </div>
            <div className="field">
              <label>Observação (opcional)</label>
              <input placeholder="Ex.: Reserva de emergência" value={note} onChange={e => setNote(e.target.value)} />
            </div>
          </div>
        </div>
        <div className="modal-foot">
          <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
            Transferência imediata via <b style={{ color: 'var(--text)' }}>PIX interno</b> · sem tarifa
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
            <button className="btn btn-primary" onClick={onClose} disabled={amtNum <= 0 || newFrom < 0}>
              Transferir {amtNum > 0 && `R$ ${BRLn(amtNum)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransferModal;
