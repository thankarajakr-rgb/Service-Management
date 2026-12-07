# Service & Engagement Management System

Full-stack interview practical project:
- Backend: Django + Django REST Framework
- Frontend: React + Vite
- Database: SQLite
- Features: Services, engagements, internal payment records, dashboard

## Requirements
- Python 3.10+
- Node.js 18+

## 1. Start the backend

Open Terminal:

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # macOS/Linux
# venv\Scripts\activate         # Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Backend API: http://127.0.0.1:8000/api/

## 2. Start the frontend

Open a second Terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173).

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET, POST | `/api/services/` | List/create services |
| GET, PUT, PATCH, DELETE | `/api/services/{id}/` | Retrieve/update/delete service |
| GET, POST | `/api/engagements/` | List/create engagements |
| GET, PUT, PATCH, DELETE | `/api/engagements/{id}/` | Retrieve/update/delete engagement |
| GET, POST | `/api/payments/` | List/create payment records |
| GET, PUT, PATCH, DELETE | `/api/payments/{id}/` | Retrieve/update/delete payment |
| GET | `/api/dashboard/` | Dashboard summary |

Search/filter:
- `/api/services/?search=design`
- `/api/engagements/?search=raja`
- `/api/payments/?status=Paid`

## Notes
- Payments are dummy/internal records only. No payment gateway is connected.
- SQLite database is created automatically after migrations.
- This is an interview-demo starter. It intentionally omits authentication because it is not required by the supplied practical task.
