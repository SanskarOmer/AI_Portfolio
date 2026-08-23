# Portfolio API

## Run locally

From the repository root:

```powershell
uvicorn backend.main:app --reload
```

The API is available at `http://localhost:8000`.

## Endpoints

- `GET /api/health` checks that the API is running.
- `POST /api/chat` accepts `{ "message": "...", "history": [] }` and streams a plain-text response.
- `GET /docs` opens the interactive OpenAPI documentation.