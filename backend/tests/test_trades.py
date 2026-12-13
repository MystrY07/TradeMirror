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


def test_empty_journal(client):
    response = client.get("/trades")

    assert response.status_code == 200
    assert response.json() == []
