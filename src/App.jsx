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
