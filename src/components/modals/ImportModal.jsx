import { useState, Fragment } from 'react';
import Icon from '../icons.jsx';
import { Amount, Chip, cls } from '../ui.jsx';
import { accounts } from '../../data/data.js';

const ImportModal = ({ onClose }) => {
  const [step, setStep] = useState('upload'); // upload | mapping | preview
  const [file, setFile] = useState(null);
  const [targetAcc, setTargetAcc] = useState(accounts.find(a => !a.openBanking)?.id || accounts[0].id);
  const [fileType, setFileType] = useState('ofx');

  const simulatedRows = [
    { date: '02/04/2026', desc: 'PIX RECEBIDO - MARIA S.',        amount:  1200.00, dup: false },
    { date: '03/04/2026', desc: 'COMPRA DEBITO - PAO DE ACUCAR',  amount:  -187.42, dup: false },
    { date: '05/04/2026', desc: 'TED - ALUGUEL ABRIL',            amount: -2800.00, dup: true  },
    { date: '06/04/2026', desc: 'PIX ENVIADO - UBER',             amount:   -34.80, dup: false },
    { date: '08/04/2026', desc: 'CREDITO EM CONTA - SALARIO',     amount:  8500.00, dup: false },
    { date: '10/04/2026', desc: 'COMPRA DEBITO - FARMACIA',       amount:   -89.30, dup: false },
    { date: '12/04/2026', desc: 'PIX ENVIADO - ACADEMIA',         amount:  -149.90, dup: false },
  ];

  const newCount = simulatedRows.filter(r => !r.dup).length;
  const dupCount = simulatedRows.filter(r => r.dup).length;

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      if (f.name.endsWith('.xlsx') || f.name.endsWith('.xls') || f.name.endsWith('.csv')) setFileType('xlsx');
      else setFileType('ofx');
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 720 }}>
        <div className="modal-head">
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 500 }}>Importar extrato</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', marginTop: 2 }}>
              {step === 'upload'  && 'Suba um arquivo OFX ou XLSX'}
              {step === 'mapping' && 'Mapeie as colunas'}
              {step === 'preview' && 'Revise antes de importar'}
            </div>
          </div>
          <button className="icon-btn" onClick={onClose}><Icon name="x" size={16}/></button>
        </div>

        {/* Stepper */}
        <div className="stepper">
          {[
            { k: 'upload',  l: '1. Arquivo' },
            { k: 'mapping', l: '2. Mapeamento' },
            { k: 'preview', l: '3. Revisão' },
          ].map((s, i, arr) => {
            const active = s.k === step;
            const done = arr.findIndex(x => x.k === step) > i;
            return (
              <Fragment key={s.k}>
                <div className={cls('step', active && 'active', done && 'done')}>
                  <span className="step-dot">{done ? <Icon name="check" size={11}/> : i + 1}</span>
                  <span>{s.l.replace(/^\d+\.\s/, '')}</span>
                </div>
                {i < arr.length - 1 && <div className={cls('step-line', done && 'done')}/>}
              </Fragment>
            );
          })}
        </div>

        <div className="modal-body">
          {step === 'upload' && (
            <>
              <div className="field">
                <label>Conta de destino</label>
                <select className="sel" value={targetAcc} onChange={e => setTargetAcc(e.target.value)}>
                  {accounts.map(a => <option key={a.id} value={a.id}>{a.bank} · ••{a.last4} {a.openBanking ? '(Open Finance)' : '(manual)'}</option>)}
                </select>
                <div style={{ fontSize: 11.5, color: 'var(--text-dim)', marginTop: 6 }}>
                  Dica: contas com Open Finance já sincronizam sozinhas — use importação manual para bancos não suportados.
                </div>
              </div>

              <label htmlFor="file-input" className={cls('dropzone', file && 'has-file')}>
                <input id="file-input" type="file" accept=".ofx,.xlsx,.xls,.csv" onChange={handleFile} style={{ display: 'none' }}/>
                {!file ? (
                  <>
                    <div className="dropzone-icon"><Icon name="upload" size={28}/></div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>Arraste o arquivo ou clique para selecionar</div>
                    <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 4 }}>Formatos aceitos: .ofx, .xlsx, .xls, .csv — até 10 MB</div>
                  </>
                ) : (
                  <>
                    <div className="dropzone-icon" style={{ background: 'var(--pos-soft)', color: 'var(--pos)' }}><Icon name="check" size={22}/></div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{file.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 4, fontFamily: 'var(--font-mono)' }}>
                      {(file.size / 1024).toFixed(1)} KB · formato {fileType.toUpperCase()}
                    </div>
                  </>
                )}
              </label>

              <div className="format-grid">
                <div className="format-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600 }}>
                    <span className="file-badge file-badge-ofx">OFX</span> Open Financial Exchange
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-dim)', marginTop: 6, lineHeight: 1.5 }}>
                    Padrão usado por quase todos os bancos brasileiros. Mapeamento automático, sem configuração.
                  </div>
                </div>
                <div className="format-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600 }}>
                    <span className="file-badge file-badge-xlsx">XLSX</span> Planilha Excel / CSV
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-dim)', marginTop: 6, lineHeight: 1.5 }}>
                    Para extratos em planilha — você escolhe quais colunas são data, descrição e valor.
                  </div>
                </div>
              </div>
            </>
          )}

          {step === 'mapping' && (
            <>
              <div style={{ fontSize: 12.5, color: 'var(--text-dim)', marginBottom: 4, lineHeight: 1.5 }}>
                Detectamos 7 linhas no arquivo. Confirme qual coluna representa cada campo.
              </div>
              <div className="map-grid">
                {[
                  { k: 'date', label: 'Data',       detected: 'Coluna A',         sample: '02/04/2026' },
                  { k: 'desc', label: 'Descrição',  detected: 'Coluna B',         sample: 'PIX RECEBIDO - MARIA S.' },
                  { k: 'amt',  label: 'Valor',      detected: 'Coluna D',         sample: '1200,00' },
                  { k: 'typ',  label: 'Débito/Crédito (opcional)', detected: 'Sinal no valor', sample: '+ / -' },
                ].map(m => (
                  <div key={m.k} className="map-row">
                    <div className="map-label">{m.label}</div>
                    <select className="sel" defaultValue={m.detected}>
                      <option>{m.detected}</option>
                      <option>Coluna A</option>
                      <option>Coluna B</option>
                      <option>Coluna C</option>
                      <option>Coluna D</option>
                      <option>Coluna E</option>
                    </select>
                    <div className="map-sample" style={{ fontFamily: 'var(--font-mono)' }}>{m.sample}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5 }}>
                  <input type="checkbox" defaultChecked/> Primeira linha é cabeçalho
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5 }}>
                  <input type="checkbox"/> Auto-categorizar pelas descrições
                </label>
              </div>
            </>
          )}

          {step === 'preview' && (
            <>
              <div style={{ display: 'flex', gap: 14, marginBottom: 4 }}>
                <Chip tone="pos" size="md"><Icon name="check" size={12}/> {newCount} novas</Chip>
                <Chip tone="warn" size="md"><Icon name="alert" size={12}/> {dupCount} possível duplicata</Chip>
                <div style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-dim)' }}>Destino: <b style={{ color: 'var(--text)' }}>{accounts.find(a => a.id === targetAcc).bank}</b></div>
              </div>
              <div style={{ maxHeight: 280, overflow: 'auto', border: '1px solid var(--line)', borderRadius: 8 }}>
                <table className="tx-table" style={{ margin: 0 }}>
                  <thead>
                    <tr>
                      <th style={{ width: 30 }}></th>
                      <th>Data</th>
                      <th>Descrição</th>
                      <th style={{ textAlign: 'right' }}>Valor</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {simulatedRows.map((r, i) => (
                      <tr key={i} style={{ opacity: r.dup ? 0.55 : 1 }}>
                        <td><input type="checkbox" defaultChecked={!r.dup}/></td>
                        <td><span style={{ fontSize: 12, fontFamily: 'var(--font-mono)' }}>{r.date}</span></td>
                        <td><span style={{ fontSize: 12.5 }}>{r.desc}</span></td>
                        <td style={{ textAlign: 'right' }}><Amount value={r.amount} size={12.5}/></td>
                        <td>{r.dup ? <Chip tone="warn" size="xs">Duplicata?</Chip> : <Chip tone="pos" size="xs">Nova</Chip>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <div className="modal-foot">
          <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
            {step === 'upload'  && 'Nenhuma informação é enviada até você confirmar na última etapa.'}
            {step === 'mapping' && fileType === 'ofx' ? 'OFX é mapeado automaticamente — você pode prosseguir.' : ''}
            {step === 'preview' && `${newCount} transações serão adicionadas.`}
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost" onClick={() => {
              if (step === 'upload') onClose();
              else if (step === 'mapping') setStep('upload');
              else setStep(fileType === 'ofx' ? 'upload' : 'mapping');
            }}>{step === 'upload' ? 'Cancelar' : 'Voltar'}</button>
            <button className="btn btn-primary"
              disabled={step === 'upload' && !file}
              onClick={() => {
                if (step === 'upload')  setStep(fileType === 'ofx' ? 'preview' : 'mapping');
                else if (step === 'mapping') setStep('preview');
                else onClose();
              }}>
              {step === 'preview' ? `Importar ${newCount} transações` : 'Próximo'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImportModal;
