// Mock data for Finly — pessoa física brasileira média
export const BRL = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const BRLn = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const accounts = [
  { id: 'a1', name: 'Conta Corrente', bank: 'Nubank',     type: 'Conta digital', balance: 4827.43, color: '#8A05BE', last4: '1847', openBanking: true,  shared: false },
  { id: 'a2', name: 'Conta Salário',  bank: 'Itaú',       type: 'Conta corrente', balance: 12430.90, color: '#EC7000', last4: '0291', openBanking: true,  shared: false },
  { id: 'a3', name: 'Poupança',       bank: 'Caixa',      type: 'Poupança',      balance: 8200.00, color: '#0061A0', last4: '4412', openBanking: false, shared: false },
  { id: 'a4', name: 'Conta do Casal', bank: 'Inter',      type: 'Conta conjunta', balance: 2140.55, color: '#FF7A00', last4: '9983', openBanking: true,  shared: true  },
];

export const cards = [
  { id: 'c1', name: 'Nubank Ultravioleta', last4: '4521', brand: 'Mastercard', limit: 15000, used: 3284.17, closingDay: 22, dueDay: 29, color: '#1F1F1F' },
  { id: 'c2', name: 'Itaú Click',           last4: '9902', brand: 'Visa',       limit: 8000,  used: 1247.80, closingDay: 15, dueDay: 22, color: '#EC7000' },
  { id: 'c3', name: 'Inter Black',          last4: '0312', brand: 'Mastercard', limit: 20000, used: 6890.40, closingDay: 5,  dueDay: 12, color: '#FF7A00' },
];

export const categories = {
  // Despesas
  mercado:       { label: 'Mercado',        kind: 'out', icon: 'basket'  },
  restaurante:   { label: 'Restaurante',    kind: 'out', icon: 'fork'    },
  transporte:    { label: 'Transporte',     kind: 'out', icon: 'car'     },
  moradia:       { label: 'Moradia',        kind: 'out', icon: 'home'    },
  lazer:         { label: 'Lazer',          kind: 'out', icon: 'play'    },
  saude:         { label: 'Saúde',          kind: 'out', icon: 'cross'   },
  assinatura:    { label: 'Assinaturas',    kind: 'out', icon: 'repeat'  },
  educacao:      { label: 'Educação',       kind: 'out', icon: 'book'    },
  vestuario:     { label: 'Vestuário',      kind: 'out', icon: 'shirt'   },
  // Receitas
  salario:       { label: 'Salário',        kind: 'in',  icon: 'wage'    },
  freelance:     { label: 'Freelance',      kind: 'in',  icon: 'laptop'  },
  rendimento:    { label: 'Rendimento',     kind: 'in',  icon: 'growth'  },
  reembolso:     { label: 'Reembolso',      kind: 'in',  icon: 'return'  },
  // Transferências
  transferencia: { label: 'Transferência',  kind: 'mov', icon: 'swap'    },
};

export const transactions = [
  // Recent — 19 Abr
  { id: 't01', date: '2026-04-19', time: '14:22', desc: 'Pão de Açúcar',           cat: 'mercado',     acc: 'a1', amount: -287.43, method: 'débito',   tags: ['família'] },
  { id: 't02', date: '2026-04-19', time: '09:10', desc: 'Uber',                    cat: 'transporte',  acc: 'a1', amount: -24.80,  method: 'débito' },
  { id: 't03', date: '2026-04-19', time: '08:02', desc: 'Rendimento CDB',          cat: 'rendimento',  acc: 'a3', amount: 42.17,   method: 'crédito' },
  // 18 Abr
  { id: 't04', date: '2026-04-18', time: '20:44', desc: 'iFood — Coco Bambu',      cat: 'restaurante', card: 'c1', amount: -189.90, method: 'crédito', installments: '1/1' },
  { id: 't05', date: '2026-04-18', time: '18:05', desc: 'Netflix',                 cat: 'assinatura',  card: 'c1', amount: -55.90,  method: 'crédito', recurring: true },
  { id: 't06', date: '2026-04-18', time: '12:30', desc: 'Farmácia Drogasil',       cat: 'saude',       acc: 'a1', amount: -68.40,  method: 'débito' },
  { id: 't07', date: '2026-04-18', time: '10:00', desc: 'Transferência p/ Poupança', cat: 'transferencia', acc: 'a2', amount: -500.00, method: 'PIX', transferTo: 'a3' },
  // 17 Abr
  { id: 't08', date: '2026-04-17', time: '19:12', desc: 'Spotify Família',         cat: 'assinatura',  card: 'c2', amount: -34.90,  method: 'crédito', recurring: true, splitWith: ['Ana', 'Bruno'] },
  { id: 't09', date: '2026-04-17', time: '13:50', desc: 'Posto Shell',             cat: 'transporte',  card: 'c1', amount: -210.00, method: 'crédito' },
  { id: 't10', date: '2026-04-17', time: '11:22', desc: 'Amazon — Livro',          cat: 'educacao',    card: 'c3', amount: -89.70,  method: 'crédito', installments: '1/1' },
  // 16 Abr
  { id: 't11', date: '2026-04-16', time: '22:01', desc: 'Cinemark',                cat: 'lazer',       card: 'c2', amount: -78.00,  method: 'crédito' },
  { id: 't12', date: '2026-04-16', time: '15:15', desc: 'Zara',                    cat: 'vestuario',   card: 'c3', amount: -459.80, method: 'crédito', installments: '3/3' },
  { id: 't13', date: '2026-04-16', time: '09:30', desc: 'Academia Smart Fit',      cat: 'saude',       card: 'c1', amount: -99.90,  method: 'crédito', recurring: true },
  // 15 Abr — pay day
  { id: 't14', date: '2026-04-15', time: '07:00', desc: 'Salário — Aster Ltda',    cat: 'salario',     acc: 'a2', amount: 7842.10, method: 'TED' },
  { id: 't15', date: '2026-04-15', time: '08:30', desc: 'Aluguel — Imobiliária Centro', cat: 'moradia', acc: 'a2', amount: -2400.00, method: 'boleto' },
  { id: 't16', date: '2026-04-15', time: '19:00', desc: 'Projeto Fintech (freela)', cat: 'freelance',  acc: 'a1', amount: 1500.00, method: 'PIX' },
  // 14 Abr
  { id: 't17', date: '2026-04-14', time: '12:40', desc: 'Subway',                  cat: 'restaurante', card: 'c2', amount: -32.50,  method: 'crédito' },
  { id: 't18', date: '2026-04-14', time: '10:10', desc: 'Carrefour Express',       cat: 'mercado',     acc: 'a1', amount: -114.20, method: 'débito' },
  // 13 Abr
  { id: 't19', date: '2026-04-13', time: '20:30', desc: 'Outback',                 cat: 'restaurante', card: 'c3', amount: -312.40, method: 'crédito', splitWith: ['Ana'] },
  { id: 't20', date: '2026-04-13', time: '16:00', desc: 'Reembolso — Saúde',       cat: 'reembolso',   acc: 'a1', amount: 340.00, method: 'PIX' },
  // 12 Abr
  { id: 't21', date: '2026-04-12', time: '11:00', desc: 'Condomínio',              cat: 'moradia',     acc: 'a2', amount: -680.00, method: 'débito automático' },
  { id: 't22', date: '2026-04-12', time: '09:15', desc: 'Padaria do Zé',           cat: 'mercado',     acc: 'a1', amount: -28.50,  method: 'débito' },
  // Older
  { id: 't23', date: '2026-04-10', time: '14:20', desc: 'Enel — Energia',          cat: 'moradia',     acc: 'a2', amount: -312.80, method: 'débito automático' },
  { id: 't24', date: '2026-04-08', time: '19:45', desc: 'Burger King',             cat: 'restaurante', card: 'c1', amount: -48.70,  method: 'crédito' },
  { id: 't25', date: '2026-04-05', time: '10:00', desc: 'Apple iCloud',            cat: 'assinatura',  card: 'c1', amount: -19.90,  method: 'crédito', recurring: true },
];

// Budgets per category (monthly)
export const budgets = [
  { cat: 'mercado',     limit: 1200, spent: 430.13 },
  { cat: 'restaurante', limit: 600,  spent: 583.40 },
  { cat: 'transporte',  limit: 500,  spent: 234.80 },
  { cat: 'moradia',     limit: 3600, spent: 3392.80 },
  { cat: 'lazer',       limit: 400,  spent: 78.00 },
  { cat: 'assinatura',  limit: 200,  spent: 110.70 },
];

// 30-day cashflow series
export const cashflow = [
  { d: '21/mar', inc: 0,     out: 89 },
  { d: '23/mar', inc: 0,     out: 142 },
  { d: '25/mar', inc: 340,   out: 56 },
  { d: '27/mar', inc: 0,     out: 210 },
  { d: '29/mar', inc: 0,     out: 38 },
  { d: '31/mar', inc: 0,     out: 89 },
  { d: '02/abr', inc: 0,     out: 174 },
  { d: '04/abr', inc: 0,     out: 240 },
  { d: '06/abr', inc: 120,   out: 98 },
  { d: '08/abr', inc: 0,     out: 48 },
  { d: '10/abr', inc: 0,     out: 312 },
  { d: '12/abr', inc: 0,     out: 708 },
  { d: '13/abr', inc: 340,   out: 312 },
  { d: '14/abr', inc: 0,     out: 146 },
  { d: '15/abr', inc: 9342,  out: 2400 },
  { d: '16/abr', inc: 0,     out: 637 },
  { d: '17/abr', inc: 0,     out: 334 },
  { d: '18/abr', inc: 0,     out: 814 },
  { d: '19/abr', inc: 42,    out: 312 },
];

// Upcoming recurring charges
export const upcoming = [
  { desc: 'Spotify Família', date: '22/abr', amount: 34.90, cat: 'assinatura' },
  { desc: 'Netflix',         date: '24/abr', amount: 55.90, cat: 'assinatura' },
  { desc: 'Aluguel',         date: '05/mai', amount: 2400.00, cat: 'moradia' },
  { desc: 'Smart Fit',       date: '10/mai', amount: 99.90, cat: 'saude' },
];

// Shared / split balances
export const splits = [
  { person: 'Ana',    owes: 155.60, direction: 'in'  }, // she owes me
  { person: 'Bruno',  owes: 11.63,  direction: 'in'  },
  { person: 'Carlos', owes: 240.00, direction: 'out' }, // I owe Carlos
];
