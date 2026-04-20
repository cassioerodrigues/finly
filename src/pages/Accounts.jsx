import { useState, useEffect } from 'react';
import Icon from '../components/icons.jsx';
import { cls, Chip, Avatar } from '../components/ui.jsx';
import { BRLn } from '../data/data.js';
import { get } from '../api/client.js';
import TransferModal from '../components/modals/TransferModal.jsx';
import ImportModal from '../components/modals/ImportModal.jsx';

// Accounts view — foco em lista + drawer de detalhes + importação OFX/XLSX
const Accounts = () => {
  const [accounts, setAccounts] = useState([]);
  useEffect(() => { get('/accounts').then(r => setAccounts(r.data ?? [])); }, []);
  const [showTransfer, setShowTransfer] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [detailId, setDetailId] = useState(null);

  const totalPatrimonio = accounts.reduce((s, a) => s + a.balance, 0);
  const sharedCount = accounts.filter(a => a.shared).length;
  const obCount = accounts.filter(a => a.open_banking).length;
  const manualCount = accounts.length - obCount;

  return (
    <div className="cards-view">
      {/* Resumo geral */}
      <div className="kpi-row">
        <div className="kpi">
          <div style={{ fontSize: 11.5, color: 'var(--text-dim)', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: 10, minHeight: 26, display: 'flex', alignItems: 'center' }}>Patrimônio em contas</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 600, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums' }}>
            R$ {BRLn(totalPatrimonio)}
          </div>
          <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-dim)' }}>{accounts.length} contas ativas</div>
        </div>
        <div className="kpi">
          <div style={{ fontSize: 11.5, color: 'var(--text-dim)', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: 10, minHeight: 26, display: 'flex', alignItems: 'center' }}>Open Finance</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 600, letterSpacing: '-0.03em' }}>{obCount}/{accounts.length}</div>
          <div style={{ marginTop: 8, fontSize: 12, color: 'var(--pos)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span className="pulse-dot"/> Sincronizadas há 4 min
          </div>
        </div>
        <div className="kpi">
          <div style={{ fontSize: 11.5, color: 'var(--text-dim)', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: 10, minHeight: 26, display: 'flex', alignItems: 'center' }}>Contas manuais</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 600, letterSpacing: '-0.03em' }}>{manualCount}</div>
          <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-dim)' }}>importe via OFX ou XLSX</div>
        </div>
        <div className="kpi">
          <div style={{ fontSize: 11.5, color: 'var(--text-dim)', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: 10, minHeight: 26, display: 'flex', alignItems: 'center' }}>Ações rápidas</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => setShowTransfer(true)}>
              <Icon name="swap" size={14}/> Transferir
            </button>
            <button className="btn btn-ghost" onClick={() => setShowImport(true)}>
              <Icon name="copy" size={14}/> Importar
            </button>
          </div>
        </div>
      </div>

      {/* Lista de contas */}
      <div className="panel">
        <div className="panel-head">
          <div>
            <div className="panel-title">Suas contas</div>
            <div className="panel-sub">Conecte via Open Finance ou importe extratos em OFX/XLSX</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost" onClick={() => setShowImport(true)}>
              <Icon name="copy" size={14}/> Importar extrato
            </button>
            <button className="btn btn-primary">
              <Icon name="link" size={14}/> Conectar via Open Finance
            </button>
          </div>
        </div>

        <table className="tx-table acc-table">
          <thead>
            <tr>
              <th>Conta</th>
              <th>Tipo</th>
              <th>Origem</th>
              <th>Última atualização</th>
              <th style={{ textAlign: 'right' }}>Saldo</th>
              <th style={{ width: 48 }}></th>
            </tr>
          </thead>
          <tbody>
            {accounts.map(a => (
              <tr key={a.id} onClick={() => setDetailId(a.id)} style={{ cursor: 'pointer' }}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ width: 4, height: 36, borderRadius: 3, background: a.color, flexShrink: 0 }}/>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                        {a.bank}
                        {a.shared && <Chip tone="info" size="xs"><Icon name="people" size={10}/> Conjunta</Chip>}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-dim)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
                        Ag 0001 · Conta ••{a.last4}
                      </div>
                    </div>
                  </div>
                </td>
                <td><span style={{ fontSize: 12, color: 'var(--text-dim)' }}>{a.type}</span></td>
                <td>
                  {a.open_banking ? (
                    <Chip tone="pos" size="xs"><Icon name="link" size={10}/> Open Finance</Chip>
                  ) : (
                    <Chip tone="mute" size="xs"><Icon name="copy" size={10}/> Importação manual</Chip>
                  )}
                </td>
                <td>
                  <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>
                    {a.open_banking ? 'há 4 min' : 'há 2 dias'}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>
                    R$ {BRLn(a.balance)}
                  </span>
                </td>
                <td style={{ textAlign: 'right', color: 'var(--text-mute)' }}>
                  <Icon name="chevron-right" size={14}/>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan="4" style={{ fontSize: 12.5, color: 'var(--text-dim)', fontWeight: 500 }}>Total consolidado</td>
              <td style={{ textAlign: 'right' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 15, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                  R$ {BRLn(totalPatrimonio)}
                </span>
              </td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Dicas / atalhos */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="panel tip-card" onClick={() => {}}>
          <div className="tip-icon" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
            <Icon name="link" size={20}/>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13.5, fontWeight: 600 }}>Conectar conta via Open Finance</div>
            <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 3, lineHeight: 1.5 }}>
              Saldos e extratos sincronizados automaticamente, sem esforço manual.
            </div>
          </div>
          <Icon name="chevron-right" size={14} style={{ color: 'var(--text-mute)' }}/>
        </div>
        <div className="panel tip-card" onClick={() => setShowImport(true)}>
          <div className="tip-icon" style={{ background: '#FFF4E6', color: '#C77D00' }}>
            <Icon name="copy" size={20}/>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13.5, fontWeight: 600 }}>Importar extrato OFX ou XLSX</div>
            <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 3, lineHeight: 1.5 }}>
              Para bancos sem Open Finance — suba o arquivo, revise e confirme.
            </div>
          </div>
          <Icon name="chevron-right" size={14} style={{ color: 'var(--text-mute)' }}/>
        </div>
      </div>

      {detailId && <AccountDrawer acc={accounts.find(a => a.id === detailId)} onClose={() => setDetailId(null)} onTransfer={() => { setDetailId(null); setShowTransfer(true); }} onImport={() => { setDetailId(null); setShowImport(true); }}/>}
      {showTransfer && <TransferModal onClose={() => setShowTransfer(false)} />}
      {showImport && <ImportModal onClose={() => setShowImport(false)} />}
    </div>
  );
};

// Side drawer — detalhes compactos da conta
const AccountDrawer = ({ acc, onClose, onTransfer, onImport }) => {
  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer" onClick={e => e.stopPropagation()}>
        <div className="drawer-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 8, height: 36, borderRadius: 3, background: acc.color }}/>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 500 }}>{acc.type}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em' }}>{acc.bank}</div>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose}><Icon name="x" size={16}/></button>
        </div>

        <div className="drawer-body">
          <div className="drawer-balance">
            <div style={{ fontSize: 10.5, color: 'var(--text-mute)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>Saldo atual</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 600, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums', marginTop: 4 }}>
              R$ {BRLn(acc.balance)}
            </div>
          </div>

          <div className="drawer-field">
            <span>Nome</span><span>{acc.name}</span>
          </div>
          <div className="drawer-field">
            <span>Agência / Conta</span><span style={{ fontFamily: 'var(--font-mono)' }}>0001 / ••{acc.last4}</span>
          </div>
          <div className="drawer-field">
            <span>Origem dos dados</span>
            <span>
              {acc.open_banking ? <Chip tone="pos" size="xs"><Icon name="link" size={10}/> Open Finance</Chip>
                               : <Chip tone="mute" size="xs">Importação manual</Chip>}
            </span>
          </div>
          <div className="drawer-field">
            <span>Última sincronização</span><span style={{ fontFamily: 'var(--font-mono)' }}>{acc.open_banking ? 'há 4 min' : 'há 2 dias'}</span>
          </div>
          {acc.open_banking && (
            <div className="drawer-field">
              <span>Consentimento expira</span><span style={{ fontFamily: 'var(--font-mono)' }}>22/jul/2026</span>
            </div>
          )}
          {acc.shared && (
            <div className="drawer-field">
              <span>Compartilhada com</span><span>Ana Pereira</span>
            </div>
          )}

          <div className="drawer-actions">
            <button className="btn btn-ghost" onClick={onTransfer}><Icon name="swap" size={14}/> Transferir</button>
            {acc.open_banking
              ? <button className="btn btn-ghost"><Icon name="refresh" size={14}/> Sincronizar</button>
              : <button className="btn btn-primary" onClick={onImport}><Icon name="copy" size={14}/> Importar extrato</button>}
          </div>

          <div className="drawer-meta">
            <button className="link-btn-muted">Editar apelido e cor</button>
            <button className="link-btn-muted">Ver todas as transações desta conta</button>
            <button className="link-btn-muted" style={{ color: 'var(--neg)' }}>Remover conta</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Accounts;
