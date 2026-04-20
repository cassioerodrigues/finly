"""Run once to populate finly.db from the original data.js values."""
from datetime import datetime, timezone
from database import engine, SessionLocal
from models import Base, User, Account, Card, Category, Transaction

Base.metadata.create_all(bind=engine)

NOW = datetime.now(timezone.utc).isoformat()


def seed():
    db = SessionLocal()
    if db.query(User).first():
        print("DB already seeded — skipping.")
        db.close()
        return

    # ── User ──────────────────────────────────────────────
    db.add(User(id=1, email="me@finly.app", created_at=NOW))
    db.flush()

    # ── Accounts ──────────────────────────────────────────
    db.add_all([
        Account(id="a1", user_id=1, name="Conta Corrente", bank="Nubank",  type="Conta digital",  balance=4827.43,  color="#8A05BE", last4="1847", open_banking=1, shared=0, created_at=NOW),
        Account(id="a2", user_id=1, name="Conta Salário",  bank="Itaú",    type="Conta corrente", balance=12430.90, color="#EC7000", last4="0291", open_banking=1, shared=0, created_at=NOW),
        Account(id="a3", user_id=1, name="Poupança",       bank="Caixa",   type="Poupança",       balance=8200.00,  color="#0061A0", last4="4412", open_banking=0, shared=0, created_at=NOW),
        Account(id="a4", user_id=1, name="Conta do Casal", bank="Inter",   type="Conta conjunta", balance=2140.55,  color="#FF7A00", last4="9983", open_banking=1, shared=1, created_at=NOW),
    ])

    # ── Cards ─────────────────────────────────────────────
    db.add_all([
        Card(id="c1", user_id=1, name="Nubank Ultravioleta", last4="4521", brand="Mastercard", limit=15000, used=3284.17, closing_day=22, due_day=29, color="#1F1F1F", created_at=NOW),
        Card(id="c2", user_id=1, name="Itaú Click",          last4="9902", brand="Visa",       limit=8000,  used=1247.80, closing_day=15, due_day=22, color="#EC7000", created_at=NOW),
        Card(id="c3", user_id=1, name="Inter Black",         last4="0312", brand="Mastercard", limit=20000, used=6890.40, closing_day=5,  due_day=12, color="#FF7A00", created_at=NOW),
    ])
    db.flush()

    # ── Categories (parents first, then children) ─────────
    def cat(key, label, kind, icon, parent_id=None):
        c = Category(user_id=1, key=key, label=label, kind=kind, icon=icon, parent_id=parent_id, created_at=NOW)
        db.add(c)
        db.flush()
        return c.id

    p_alim  = cat("alimentacao",  "Alimentação",  "out", "basket")
    p_mob   = cat("mobilidade",   "Mobilidade",   "out", "car")
    p_hab   = cat("habitacao",    "Habitação",    "out", "home")
    p_vest  = cat("moda",         "Moda",         "out", "shirt")
    p_bem   = cat("bem_estar",    "Bem-estar",    "out", "cross")
    p_cult  = cat("cultura",      "Cultura",      "out", "play")
    p_rec   = cat("receitas",     "Receitas",     "in",  "wage")
    p_mov   = cat("movimentos",   "Movimentos",   "mov", "swap")

    CAT = {}
    CAT["mercado"]      = cat("mercado",      "Mercado",      "out", "basket",  p_alim)
    CAT["restaurante"]  = cat("restaurante",  "Restaurante",  "out", "fork",    p_alim)
    CAT["transporte"]   = cat("transporte",   "Transporte",   "out", "car",     p_mob)
    CAT["moradia"]      = cat("moradia",      "Moradia",      "out", "home",    p_hab)
    CAT["lazer"]        = cat("lazer",        "Lazer",        "out", "play",    p_cult)
    CAT["saude"]        = cat("saude",        "Saúde",        "out", "cross",   p_bem)
    CAT["assinatura"]   = cat("assinatura",   "Assinaturas",  "out", "repeat",  p_cult)
    CAT["educacao"]     = cat("educacao",     "Educação",     "out", "book",    p_cult)
    CAT["vestuario"]    = cat("vestuario",    "Vestuário",    "out", "shirt",   p_vest)
    CAT["salario"]      = cat("salario",      "Salário",      "in",  "wage",    p_rec)
    CAT["freelance"]    = cat("freelance",    "Freelance",    "in",  "laptop",  p_rec)
    CAT["rendimento"]   = cat("rendimento",   "Rendimento",   "in",  "growth",  p_rec)
    CAT["reembolso"]    = cat("reembolso",    "Reembolso",    "in",  "return",  p_rec)
    CAT["transferencia"]= cat("transferencia","Transferência","mov", "swap",    p_mov)

    # ── Transactions ──────────────────────────────────────
    import json
    def tx(id, date, time, desc, cat_key, acc=None, card=None, amount=0, method=None, installments=None, recurring=False, tags=None, transfer_to=None):
        db.add(Transaction(
            id=id, user_id=1, date=date, time=time, desc=desc,
            category_id=CAT.get(cat_key), account_id=acc, card_id=card,
            amount=amount, method=method, installments=installments,
            recurring=1 if recurring else 0,
            tags=json.dumps(tags) if tags else None,
            transfer_to=transfer_to, created_at=NOW,
        ))

    tx("t01","2026-04-19","14:22","Pão de Açúcar",         "mercado",     acc="a1", amount=-287.43, method="débito", tags=["família"])
    tx("t02","2026-04-19","09:10","Uber",                   "transporte",  acc="a1", amount=-24.80,  method="débito")
    tx("t03","2026-04-19","08:02","Rendimento CDB",         "rendimento",  acc="a3", amount=42.17,   method="crédito")
    tx("t04","2026-04-18","20:44","iFood — Coco Bambu",     "restaurante", card="c1",amount=-189.90, method="crédito", installments="1/1")
    tx("t05","2026-04-18","18:05","Netflix",                "assinatura",  card="c1",amount=-55.90,  method="crédito", recurring=True)
    tx("t06","2026-04-18","12:30","Farmácia Drogasil",      "saude",       acc="a1", amount=-68.40,  method="débito")
    tx("t07","2026-04-18","10:00","Transferência p/ Poupança","transferencia",acc="a2",amount=-500.00,method="PIX", transfer_to="a3")
    tx("t08","2026-04-17","19:12","Spotify Família",        "assinatura",  card="c2",amount=-34.90,  method="crédito", recurring=True)
    tx("t09","2026-04-17","13:50","Posto Shell",            "transporte",  card="c1",amount=-210.00, method="crédito")
    tx("t10","2026-04-17","11:22","Amazon — Livro",         "educacao",    card="c3",amount=-89.70,  method="crédito", installments="1/1")
    tx("t11","2026-04-16","22:01","Cinemark",               "lazer",       card="c2",amount=-78.00,  method="crédito")
    tx("t12","2026-04-16","15:15","Zara",                   "vestuario",   card="c3",amount=-459.80, method="crédito", installments="3/3")
    tx("t13","2026-04-16","09:30","Academia Smart Fit",     "saude",       card="c1",amount=-99.90,  method="crédito", recurring=True)
    tx("t14","2026-04-15","07:00","Salário — Aster Ltda",   "salario",     acc="a2", amount=7842.10, method="TED")
    tx("t15","2026-04-15","08:30","Aluguel — Imobiliária Centro","moradia", acc="a2", amount=-2400.00,method="boleto")
    tx("t16","2026-04-15","19:00","Projeto Fintech (freela)","freelance",  acc="a1", amount=1500.00, method="PIX")
    tx("t17","2026-04-14","12:40","Subway",                 "restaurante", card="c2",amount=-32.50,  method="crédito")
    tx("t18","2026-04-14","10:10","Carrefour Express",      "mercado",     acc="a1", amount=-114.20, method="débito")
    tx("t19","2026-04-13","20:30","Outback",                "restaurante", card="c3",amount=-312.40, method="crédito")
    tx("t20","2026-04-13","16:00","Reembolso — Saúde",      "reembolso",   acc="a1", amount=340.00,  method="PIX")
    tx("t21","2026-04-12","11:00","Condomínio",             "moradia",     acc="a2", amount=-680.00, method="débito automático")
    tx("t22","2026-04-12","09:15","Padaria do Zé",          "mercado",     acc="a1", amount=-28.50,  method="débito")
    tx("t23","2026-04-10","14:20","Enel — Energia",         "moradia",     acc="a2", amount=-312.80, method="débito automático")
    tx("t24","2026-04-08","19:45","Burger King",            "restaurante", card="c1",amount=-48.70,  method="crédito")
    tx("t25","2026-04-05","10:00","Apple iCloud",           "assinatura",  card="c1",amount=-19.90,  method="crédito", recurring=True)

    db.commit()
    db.close()
    print("Seed complete.")


if __name__ == "__main__":
    seed()
