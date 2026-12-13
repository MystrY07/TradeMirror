import pytest
import main
from fastapi.testclient import TestClient


# reusable test setup w/ temp database
@pytest.fixture
def client(tmp_path, monkeypatch):
    test_db = tmp_path / "test_trades.db"

    monkeypatch.setattr(main, "DB_PATH", test_db)

    main.init_db()

    with TestClient(main.app) as test_client:
        yield test_client


def test_empty_instrument(client):  # test empty instrument
    trade = {
        "instrument": "",
        "entryTime": "2026-12-13T14:30:00",
        "pnl": 200.00,
        "followedCriteria": True
    }

    response = client.post("/trades", json=trade)

    assert response.status_code == 422


def test_invalid_pnl(client):  # test invalid pnl
    trade = {
        "instrument": "MNQ",
        "entryTime": "2026-12-13T14:30:00",
        "pnl": "invalid",
        "followedCriteria": True
    }

    response = client.post("/trades", json=trade)

    assert response.status_code == 422


def test_invalid_date(client):  # test invalid date
    trade = {
        "instrument": "MNQ",
        "entryTime": "invalid-date",
        "pnl": 200.00,
        "followedCriteria": True
    }

    response = client.post("/trades", json=trade)

    assert response.status_code == 422


def test_missing_field(client):  # test missing required field
    trade = {
        "instrument": "MNQ",
        "entryTime": "2026-12-13T14:30:00",
        "pnl": 200.00
    }

    response = client.post("/trades", json=trade)

    assert response.status_code == 422


# test instrument normalisation/lowercase
def test_instrument_normalisation(client):
    trade = {
        "instrument": " mnq ",
        "entryTime": "2026-12-13T14:30:00",
        "pnl": 200.00,
        "followedCriteria": True
    }

    response = client.post("/trades", json=trade)

    assert response.status_code == 201
    assert response.json()["instrument"] == "MNQ"
