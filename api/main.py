from fastapi import FastAPI
from routers import accounts, cards, categories, transactions, transfers, dashboard

app = FastAPI(title="Finly API")
app.include_router(accounts.router)
app.include_router(cards.router)
app.include_router(categories.router)
app.include_router(transactions.router)
app.include_router(transfers.router)
app.include_router(dashboard.router)
