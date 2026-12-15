# ResearchConnect AI

## Setup

### Prerequisites
- Docker & Docker Compose
- Gemini API Key (from [Google AI Studio](https://aistudio.google.com/))

### 1. Configure Environment

Edit `backend/.env`:
```
GEMINI_API_KEY=your-actual-gemini-api-key
SECRET_KEY=your-secure-random-secret
```

### Deployment URLs

For the deployed frontend and backend, set this Vercel environment variable and redeploy:

```
NEXT_PUBLIC_API_URL=https://research-ai-6fad.onrender.com
```

The production frontend also defaults to this backend URL when the variable is unset. For local development, the frontend continues to use `http://localhost:8000` by default. The current backend CORS configuration already allows requests from the deployed frontend, so no additional backend environment variable is required for this connection.

### 2. Start with Docker

```bash
docker-compose up --build
```

Services:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- ChromaDB: http://localhost:8001

### 3. Sync Department Publications

After login as faculty, click **"Sync Scholar"** to fetch all publications from the department's Google Scholar profile and index them into ChromaDB.

---

## Architecture

```
Student Upload (PDF/DOCX/Abstract)
        ↓
  Supervisor Agent
        ↓
┌───────────────────────────────────┐
│  Research Understanding Agent     │  → Domain, Keywords, Methodology
│  Keyword Extraction Agent         │  → Primary, Secondary, Technical
│  Semantic Similarity Agent        │  → ChromaDB vector search
│  Department Research Search Agent │  → PostgreSQL + Scholar data
│  Ranking Agent                    │  → Score = 0.6×sim + 0.2×cite + 0.2×recency
│  Explanation Agent                │  → Gemini-generated relevance reason
│  Reference Generator Agent        │  → IEEE, APA, MLA, Chicago, BibTeX
└───────────────────────────────────┘
        ↓
  Recommendation Dashboard
```

## Local Development (without Docker)

### Backend
```bash
cd backend
pip install -r requirements.txt
# Set up PostgreSQL and ChromaDB locally, update .env
uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Default Accounts

Register via the UI. First faculty account can sync Scholar publications.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, Tailwind CSS, Framer Motion |
| Backend | FastAPI, Python 3.11 |
| Database | PostgreSQL 16 |
| Vector DB | ChromaDB |
| Embeddings | sentence-transformers (all-MiniLM-L6-v2) |
| LLM | Google Gemini 1.5 Flash |
| Auth | JWT (python-jose) |
| Deployment | Docker Compose |
