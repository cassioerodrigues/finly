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
