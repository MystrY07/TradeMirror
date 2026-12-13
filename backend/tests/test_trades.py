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


def test_empty_journal(client):  # empty journal test
    response = client.get("/trades")

    assert response.status_code == 200
    assert response.json() == []


def test_create_trade(client):  # test creating valid trade
    trade = {
        "instrument": "MNQ",
        "entryTime": "2026-12-13T14:30:00",
        "pnl": 200.00,
        "followedCriteria": True
    }

    response = client.post("/trades", json=trade)

    assert response.status_code == 201
    assert response.json()["instrument"] == "MNQ"
    assert response.json()["pnl"] == 200.00
    assert response.json()["followedCriteria"] is True
    assert "id" in response.json()


def test_retrieve_trade(client):  # test retrieving saved trade
    trade = {
        "instrument": "MNQ",
        "entryTime": "2026-12-13T14:30:00",
        "pnl": 200.00,
        "followedCriteria": True
    }

    created = client.post("/trades", json=trade)
    assert created.status_code == 201

    response = client.get("/trades")

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0] == created.json()


def test_negative_pnl(client):  # test recroding a losing trade
    trade = {
        "instrument": "MNQ",
        "entryTime": "2026-12-13T15:00:00",
        "pnl": -150.00,
        "followedCriteria": False
    }

    response = client.post("/trades", json=trade)

    assert response.status_code == 201
    assert response.json()["pnl"] == -150.00
    assert response.json()["followedCriteria"] is False
