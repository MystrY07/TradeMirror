import sqlite3
from contextlib import closing
from datetime import datetime
from pathlib import Path
from fastapi import FastAPI, status
from pydantic import BaseModel, Field

app = FastAPI(title="Trading Journal API")
DB_PATH = Path(__file__).with_name("trades.db")


class TradeInput(BaseModel):
    instrument: str = Field(min_length=1, max_length=20, pattern=r"\S")
    entryTime: datetime
    pnl: float = Field(allow_inf_nan=False)
    followedCriteria: bool


class Trade(TradeInput):
    id: int


def connect():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    with closing(connect()) as connection, connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS trades (
                id INTEGER PRIMARY KEY,
                instrument TEXT NOT NULL,
                entry_time TEXT NOT NULL,
                pnl REAL NOT NULL,
                followed_criteria INTEGER NOT NULL
            )
        """)


init_db()


@app.post("/trades", response_model=Trade, status_code=status.HTTP_201_CREATED)
def create_trade(trade: TradeInput):
    instrument = trade.instrument.strip().upper()

    with closing(connect()) as connection, connection:
        cursor = connection.execute(
            """
            INSERT INTO trades (instrument, entry_time, pnl, followed_criteria)
            VALUES (?, ?, ?, ?)
            """,
            (instrument, trade.entryTime.isoformat(),
             trade.pnl, trade.followedCriteria),
        )
        return {**trade.model_dump(), "id": cursor.lastrowid, "instrument": instrument}


@app.get("/trades", response_model=list[Trade])
def list_trades():
    with closing(connect()) as connection:
        rows = connection.execute("""
            SELECT id, instrument, entry_time AS entryTime, pnl,
                   followed_criteria AS followedCriteria
            FROM trades
            ORDER BY id DESC
        """).fetchall()

    return [dict(row) for row in rows]
