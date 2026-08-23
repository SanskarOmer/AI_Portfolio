# Sanskar Omer | Portfolio AI

A full-stack portfolio assistant that answers questions about Sanskar Omer's experience, skills, projects, education, and professional background using portfolio source documents and the Groq API.

The project includes a FastAPI backend and a responsive React interface inspired by modern AI chat applications. Responses are streamed from the backend and rendered progressively in the frontend.

## Features

- Portfolio-grounded answers from text files in `AI/data/`
- Groq-powered conversational AI
- FastAPI REST API with streamed plain-text responses
- Conversation history supplied per request
- Responsive React and Vite chat interface
- Suggested questions for first-time visitors
- Loading, error, copy-response, and mobile navigation states
- CORS configured for local frontend development

## Architecture

```text
client/                 React + Vite frontend
    |
    | POST /api/chat
    v
backend/                FastAPI application
    |
    v
AI/ai_service.py        Groq client and portfolio context
    |
    v
AI/data/*.txt            Resume, skills, projects, and HR guidance
```

## Requirements

- Python 3.10 or newer
- Node.js 18 or newer
- A Groq API key

## Setup

### 1. Configure the API key

Create a `.env` file in the repository root:

```env
GROQ_API_KEY=your_groq_api_key
```

The `.env` file is ignored by Git. Never commit API keys or other secrets.

### 2. Install backend dependencies

From the repository root, create or activate the existing virtual environment and install dependencies:

```powershell
.\venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
```

If you are creating a new environment:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
```

### 3. Install frontend dependencies

```powershell
cd client
npm install
cd ..
```

The frontend uses `http://localhost:8000` by default. To change the backend URL, create `client/.env`:

```env
VITE_API_URL=http://localhost:8000
```

## Run the application

Start the backend in one terminal:

```powershell
.\venv\Scripts\python.exe -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

Start the frontend in another terminal:

```powershell
npm --prefix client run dev -- --host 127.0.0.1
```

Open the frontend at [http://127.0.0.1:5173/](http://127.0.0.1:5173/).

The backend API documentation is available at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

## API

### Health check

```http
GET /api/health
```

Response:

```json
{"status":"ok"}
```

### Chat

```http
POST /api/chat
Content-Type: application/json
```

Request:

```json
{
  "message": "What are Sanskar's strongest technical skills?",
  "history": [
    {"role": "user", "content": "Tell me about his projects."},
    {"role": "assistant", "content": "Sanskar has worked on Progressa and AI Image Enhancer."}
  ]
}
```

The response is streamed as `text/plain` chunks. The frontend reads the response body with the browser `ReadableStream` API and updates the assistant message as chunks arrive.

## Project structure

```text
AI_Portfolio/
├── AI/
│   ├── ai_service.py
│   └── data/
│       ├── hr_answers.txt
│       ├── hr_questions.txt
│       ├── projects.txt
│       ├── resume.txt
│       └── skills.txt
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── README.md
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── package.json
│   └── .env.example
├── .env
├── .gitignore
└── README.md
```

## Validation

Frontend production build:

```powershell
npm --prefix client run build
```

Backend syntax check:

```powershell
.\venv\Scripts\python.exe -m compileall -q backend AI
```

## Updating portfolio content

Edit the text files in `AI/data/`. The service loads all `.txt` files from that directory when the backend starts, so restart FastAPI after changing portfolio content.

## Security notes

- Keep `GROQ_API_KEY` in an ignored `.env` file or environment variable.
- Do not place secrets in React files because Vite exposes `VITE_*` variables to the browser.
- Review CORS origins before deploying beyond local development.
- Add authentication, rate limiting, and production logging before exposing the API publicly.
