## Automated Testing

Automated backend testing is implemented using Pytest
and FastAPI's TestClient.

The tests cover:

- Trade creation and retrieval.
- Empty journal handling.
- Negative P&L values.
- Invalid and missing inputs.
- Instrument name normalisation.

Each test uses an isolated temporary SQLite database
to prevent interference with existing journal data.

### Running the Tests

From the backend directory, with the virtual
environment activated:

```cmd
python -m pytest -v
```

The current test suite contains nine automated backend tests.

| Pytest | Automated backend testing |
| HTTPX | API request testing |

- Automated backend functionality and input validation tests.
- Expanded functional and security testing.
- Automated behavioural rule assessment testing.
