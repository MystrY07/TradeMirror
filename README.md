# TradeMirror

TradeMirror is a secure trading journal being developed as part of my final year project for the BSc (Hons) in Computing, specialising in Cybersecurity at National College of Ireland.

## Project Overview

The aim of TradeMirror is to help retail traders identify repeated behavioural mistakes and improve their trading discipline. Rather than focusing solely on profitability, the application allows traders to review their results alongside how well they followed their trading rules.

## Current Development Stage

Midpoint prototype - December 2026.

The current prototype demonstrates the core concept of recording trades, assessing basic trading rules and identifying repeated rule violations.

## Implemented Features

- Record simulated trades.
- Store and retrieve trades using SQLite.
- Assess trades against a fixed daily limit of two trades.
- Identify trades where entry criteria were not followed.
- Display rule violation frequencies.
- Calculate overall trading statistics and rule adherence.
- Group trade history by date.
- Expand and collapse individual trading days.
- Separate journal overview and trade entry interfaces.
- Responsive, journal-inspired user interface.

##  Technology Stack

| Technology | Purpose |
| --- | --- |
| React | Frontend interface |
| Vite | Frontend development environment |
| Python | Backend development |
| FastAPI | REST API |
| SQLite | Prototype database |
| CSS | User interface styling |
| Git and GitHub | Version control |

## Running the Application

### Prerequisites

- Python
- Node.js and npm
- Git

### Backend Setup (Windows CMD)

Open a terminal from the project directory:

```cmd
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

The backend runs at http://127.0.0.1:8000.

### Frontend Setup

Open a separate terminal from the project directory:

```cmd
cd frontend
npm install
npm run dev
```

Open the local URL displayed in the terminal.

## Security Considerations

The current prototype uses server-side input validation and parameterised SQL queries.

Authentication, account ownership checks and additional security controls will be implemented during later development.

The prototype is intended for local development and simulated trading data only.

## Future Development

- Secure user authentication and account isolation.
- Configurable and versioned trading rules.
- Additional behavioural rule assessments.
- Individual trade details and personal reflections.
- Trade screenshot attachments.
- Date-range filtering.
- Performance and equity curve visualisation.
- Functional and security testing.

## Development Approach

The application is being developed incrementally, with GitHub issues, branches and commits used to track development progress.

## Author

Andrei Orprecio

BSc (Hons) in Computing - Cybersecurity

National College of Ireland
