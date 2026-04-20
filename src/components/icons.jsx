// Minimal stroked icons — single source so we don't rely on external libs
const Icon = ({ name, size = 16, stroke = 1.6, className = '', style = {} }) => {
  const s = { width: size, height: size, ...style };
  const common = {
    width: size, height: size, viewBox: '0 0 24 24',
    fill: 'none', stroke: 'currentColor', strokeWidth: stroke,
    strokeLinecap: 'round', strokeLinejoin: 'round',
    className, style: s
  };
  switch (name) {
    case 'dashboard':  return <svg {...common}><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>;
    case 'wallet':     return <svg {...common}><path d="M3 7a2 2 0 0 1 2-2h13a1 1 0 0 1 1 1v2"/><path d="M3 7v10a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-3"/><path d="M16 12h6v4h-6a2 2 0 1 1 0-4z"/></svg>;
    case 'card':       return <svg {...common}><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19"/><path d="M6 15h4"/></svg>;
    case 'list':       return <svg {...common}><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1.2"/><circle cx="3.5" cy="12" r="1.2"/><circle cx="3.5" cy="18" r="1.2"/></svg>;
    case 'target':     return <svg {...common}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>;
    case 'chart':      return <svg {...common}><path d="M3 3v18h18"/><path d="M7 14l3-4 3 3 5-7"/></svg>;
    case 'people':     return <svg {...common}><circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 2.5-5.5 6-5.5s6 2.5 6 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M15 15.5c2.5.3 6 1.8 6 4.5"/></svg>;
    case 'settings':   return <svg {...common}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.9 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>;
    case 'plus':       return <svg {...common}><path d="M12 5v14M5 12h14"/></svg>;
    case 'search':     return <svg {...common}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>;
    case 'bell':       return <svg {...common}><path d="M6 8a6 6 0 1 1 12 0c0 5 2 6 2 7H4s2-2 2-7z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>;
    case 'filter':     return <svg {...common}><path d="M3 5h18M6 12h12M10 19h4"/></svg>;
    case 'arrow-up':   return <svg {...common}><path d="M12 19V5M6 11l6-6 6 6"/></svg>;
    case 'arrow-down': return <svg {...common}><path d="M12 5v14M6 13l6 6 6-6"/></svg>;
    case 'arrow-right':return <svg {...common}><path d="M5 12h14M13 5l7 7-7 7"/></svg>;
    case 'swap':       return <svg {...common}><path d="M7 7h13M7 7l3-3M7 7l3 3"/><path d="M17 17H4M17 17l-3-3M17 17l-3 3"/></svg>;
    case 'calendar':   return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>;
    case 'check':      return <svg {...common}><path d="m5 12 5 5 9-11"/></svg>;
    case 'x':          return <svg {...common}><path d="M6 6l12 12M18 6 6 18"/></svg>;
    case 'chevron-down': return <svg {...common}><path d="m6 9 6 6 6-6"/></svg>;
    case 'chevron-right': return <svg {...common}><path d="m9 6 6 6-6 6"/></svg>;
    case 'more':       return <svg {...common}><circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/></svg>;
    case 'repeat':     return <svg {...common}><path d="M17 3l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 21l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>;
    case 'split':      return <svg {...common}><path d="M12 3v8"/><path d="M8 7l4-4 4 4"/><path d="M5 21l7-10 7 10"/></svg>;
    case 'link':       return <svg {...common}><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>;
    case 'sparkle':    return <svg {...common}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.8 2.8M14.9 14.9l2.8 2.8M6.3 17.7l2.8-2.8M14.9 9.1l2.8-2.8"/></svg>;
    case 'trend-up':   return <svg {...common}><path d="M3 17l6-6 4 4 8-10"/><path d="M14 5h7v7"/></svg>;
    case 'trend-down': return <svg {...common}><path d="M3 7l6 6 4-4 8 10"/><path d="M14 19h7v-7"/></svg>;
    case 'copy':       return <svg {...common}><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/></svg>;
    case 'eye':        return <svg {...common}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>;
    case 'eye-off':    return <svg {...common}><path d="M3 3l18 18"/><path d="M10.6 6.1A10.9 10.9 0 0 1 12 6c6.5 0 10 6 10 6a17.8 17.8 0 0 1-3.2 4"/><path d="M6.1 7.5A17.5 17.5 0 0 0 2 12s3.5 7 10 7a10.9 10.9 0 0 0 5.4-1.5"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>;
    // category glyphs — simple
    case 'basket':     return <svg {...common}><path d="M3 8h18l-2 11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L3 8z"/><path d="M8 8V5a4 4 0 0 1 8 0v3"/></svg>;
    case 'fork':       return <svg {...common}><path d="M8 3v6a2 2 0 0 0 4 0V3"/><path d="M10 11v10"/><path d="M17 3c-2 0-3 2-3 5s1 4 3 4v9"/></svg>;
    case 'car':        return <svg {...common}><path d="M3 13l2-5a3 3 0 0 1 3-2h8a3 3 0 0 1 3 2l2 5"/><path d="M3 13v5h18v-5"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/></svg>;
    case 'home':       return <svg {...common}><path d="M3 11l9-8 9 8"/><path d="M5 9v11h14V9"/></svg>;
    case 'play':       return <svg {...common}><path d="M7 5v14l12-7z"/></svg>;
    case 'cross':      return <svg {...common}><path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z"/></svg>;
    case 'book':       return <svg {...common}><path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M18 3v16"/></svg>;
    case 'shirt':      return <svg {...common}><path d="M4 7l5-3 3 2 3-2 5 3-2 4h-3v10H9V11H6z"/></svg>;
    case 'wage':       return <svg {...common}><circle cx="12" cy="12" r="9"/><path d="M15 9H10.5a1.5 1.5 0 0 0 0 3h3a1.5 1.5 0 0 1 0 3H9M12 7v2M12 15v2"/></svg>;
    case 'laptop':     return <svg {...common}><rect x="3" y="5" width="18" height="11" rx="1"/><path d="M2 20h20"/></svg>;
    case 'growth':     return <svg {...common}><path d="M3 17l6-6 4 4 8-10"/></svg>;
    case 'return':     return <svg {...common}><path d="M9 14l-5-5 5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-5"/></svg>;
    case 'upload':     return <svg {...common}><path d="M12 17V3"/><path d="M6 9l6-6 6 6"/><path d="M4 21h16"/></svg>;
    case 'refresh':    return <svg {...common}><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/></svg>;
    case 'alert':      return <svg {...common}><path d="M12 3L2 20h20L12 3z"/><path d="M12 10v5M12 18v.01"/></svg>;
    default:           return <svg {...common}><circle cx="12" cy="12" r="4"/></svg>;
  }
};

export default Icon;
