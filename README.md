# API Copilot Lite

> AI-powered API understanding and test generation tool for API Dash.

Upload your API definitions, ask natural-language questions, generate test cases, and debug API errors — all from a clean local interface.

---

## Features

| Feature | Description |
|---|---|
| **API Ingestion** | Upload a JSON file with endpoint definitions; indexed instantly via FAISS |
| **RAG Query** | Ask "What does /login do?" — semantic search finds the right API |
| **Test Case Gen** | Generate valid, missing-field, invalid-data, and unauthorized test scenarios |
| **Debug Assistant** | Paste any error message and get a diagnosis + actionable fix |

---

## Prerequisites

- Python **3.9+**
- Node.js **18+** and npm

---

## Backend Setup

```bash
cd api-copilot-lite/backend
python -m venv venv

# macOS / Linux
source venv/bin/activate

# Windows
venv\Scripts\activate

pip install -r requirements.txt
```

### (Optional) Enable AI-powered responses

Set your Anthropic API key to upgrade test-case generation and debug analysis to use Claude:

```bash
# macOS / Linux
export ANTHROPIC_API_KEY="sk-ant-..."

# Windows
set ANTHROPIC_API_KEY=sk-ant-...
```

Without the key the tool still works — it uses deterministic templates instead.

### Start the backend

```bash
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`.
Swagger docs: `http://localhost:8000/docs`

---

## Frontend Setup

```bash
cd api-copilot-lite/frontend
npm install
npm start
```

The app opens at `http://localhost:3000`.

---

## Quick Start Walkthrough

### 1. Upload APIs

Click **Upload APIs**, drop in `sample_api.json` (included in the repo root), and click **Upload & Index**. The status dot in the header turns green.

### 2. Query an API

Switch to **Query APIs** and ask something like:

```
What does /login do?
Which API creates a user?
How do I update a record?
Show me all GET endpoints
```

### 3. Generate Test Cases

Switch to **Test Cases**, choose a method (e.g. `POST`), type an endpoint (e.g. `/login`), and click **Generate**. You'll get four test scenarios:

- ✓ Valid Request
- ⚠ Missing Fields
- ✗ Invalid Data
- 🔒 Unauthorized

### 4. Debug an Error

Switch to **Debug**, paste an error string, and click **Diagnose**:

```
401 Unauthorized: token has expired
500 Internal Server Error: database connection refused
CORS policy blocked the request from localhost:3000
```

---

## Example API JSON

```json
{
  "apis": [
    {
      "endpoint": "/login",
      "method": "POST",
      "description": "Authenticate a user with email and password. Returns a JWT token."
    },
    {
      "endpoint": "/users/{id}",
      "method": "GET",
      "description": "Retrieve a user profile by their unique ID."
    },
    {
      "endpoint": "/products",
      "method": "POST",
      "description": "Create a new product with name, price, and category."
    }
  ]
}
```

---

## API Reference

| Method | Path | Description |
|---|---|---|
| `POST` | `/upload` | Upload API JSON file |
| `POST` | `/query` | Natural-language API query |
| `GET` | `/testcases?endpoint=...&method=...` | Generate test cases |
| `POST` | `/debug` | Analyse error string |

---

## Project Structure

```
api-copilot-lite/
├── backend/
│   ├── main.py              # FastAPI app, routes, CORS
│   ├── parser.py            # JSON validation & parsing
│   ├── rag.py               # Sentence-Transformer + FAISS index
│   ├── test_generator.py    # Test case generation (Claude or template)
│   ├── debug_assistant.py   # Error analysis (Claude or heuristic)
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── App.js           # Root component, tab navigation
│       └── components/
│           ├── Upload.js        # File upload UI
│           ├── Chat.js          # RAG query chat interface
│           ├── TestCases.js     # Test case generator
│           └── DebugAssistant.js# Error debugger
├── sample_api.json
└── README.md
```

---

## Troubleshooting

**`ModuleNotFoundError`** — Make sure your virtual environment is activated and `pip install -r requirements.txt` completed without errors.

**FAISS install fails on Apple Silicon** — Try `pip install faiss-cpu --no-binary :all:` or install via conda: `conda install -c conda-forge faiss-cpu`.

**Frontend can't reach backend** — Confirm the backend is running on port 8000 and CORS is enabled (it is by default).

**Sentence-transformer download slow** — The `all-MiniLM-L6-v2` model (~80 MB) is downloaded on first run and cached in `~/.cache/huggingface`.
