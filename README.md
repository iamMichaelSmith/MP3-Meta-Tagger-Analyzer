# MP3 Meta Tagger Analyzer

Local-first web app that turns audio files into sync-ready metadata — BPM, key, genres, moods, and instruments — then lets you review, edit, and export for catalog upload.

## The problem

Sync licensing catalogs need consistent tags on every track. Manual BPM/key/genre/mood labeling does not scale and drifts between sessions. This tool runs analysis on your machine, surfaces editable suggestions, and exports CSV ready for platforms like DISCO.AC.

Supported uploads: **MP3, WAV, FLAC, M4A**.

## Screenshots

| Upload | Results | Export |
| --- | --- | --- |
| ![Upload page](docs/images/upload.png) | ![Results page](docs/images/results.png) | ![Export page](docs/images/export.png) |

## Key features

- **AI-assisted tagging** — CLAP zero-shot genre/mood/vibe prompts, PANNS instrument classes, Librosa BPM/key and acoustic features
- **Review and edit** — accept or override suggested genres, moods, BPM, and key before export
- **Batch CSV export** — select tracks and download DISCO.AC-oriented metadata
- **Local-first** — audio stays on your machine during analysis; no cloud upload required for local mode
- **Deploy options** — Docker Compose for local stacks; AWS SAM template for optional Lambda + S3 hosting
- **Runtime toggles** — turn CLAP / AcoustID / Essentia on or off, and cap CLAP window length for faster passes

## Concrete results (what the product does today)

- End-to-end operator flow: **Upload → analyze → Results review → Export CSV**
- Backend API under `/api` for upload, track listing, edit persistence, and CSV export
- Frontend on React/TypeScript with Upload, Results, and Export pages
- Optional analyzers controlled by env flags without code changes
- CI smoke check on push/PR (repo layout + Python smoke)

## Tech stack

| Layer | Tools |
| --- | --- |
| Backend | Python, FastAPI, Librosa, PyTorch, Hugging Face Transformers (CLAP), PANNS |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios |
| Ops | Docker / Compose, Nginx (UI image), AWS SAM, Lambda, S3, CloudFront |

## Architecture

```mermaid
flowchart LR
  UI["React UI<br/>Upload / Results / Export"]
  API["FastAPI /api"]
  Store["Local storage<br/>uploads + JSON results"]
  Analyze["AnalysisService<br/>Librosa · CLAP · PANNS"]
  CSV["CSV export"]

  UI -->|HTTP| API
  API --> Store
  API -->|background task| Analyze
  Analyze --> Store
  API --> CSV
  UI --> CSV
```

Local mode keeps files under `backend/data/`. Optional AWS path packages the backend as a Lambda container image (see `template.yaml`: 4 GB memory, 300 s timeout, 2 GB ephemeral storage).

## Quick start

### Prerequisites

- Python 3.11+
- Node.js 20+ and npm
- FFMPEG on `PATH`
- ~4 GB free RAM for models (first analysis downloads CLAP/PANNS weights)

### Local (no Docker)

```bash
git clone https://github.com/iamMichaelSmith/MP3-Meta-Tagger-Analyzer.git
cd MP3-Meta-Tagger-Analyzer

# Backend
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --port 8001

# Frontend (second terminal)
cd ui
npm install
npm run dev
```

- UI: http://localhost:5173  
- API: http://localhost:8001  

On Windows you can also use `start.bat` (backend `8001`, frontend `5173`).

### Docker Compose

```bash
docker-compose up -d
```

- UI: http://localhost  
- API: http://localhost:8000  

First image build pulls ML dependencies and can take a long time.

## Usage

1. **Upload** — drag/drop or select audio files; analysis starts automatically
2. **Results** — review BPM, key, instruments, genres, moods; edit and save
3. **Export** — select tracks and download CSV

### Analysis runtime toggles

| Variable | Default | Purpose |
| --- | --- | --- |
| `ENABLE_CLAP` | `true` | Genre/mood/instrument CLAP inference |
| `ENABLE_ACOUSTID` | `false` | Chromaprint / AcoustID lookup |
| `ENABLE_ESSENTIA` | `false` | Essentia feature extractors |
| `CLAP_MAX_SECONDS` | `60` | Max audio seconds sent to CLAP |
| `ACOUSTID_API_KEY` | _(empty)_ | Required only if AcoustID lookup is enabled |

Example (fast local pass):

```bash
export ENABLE_CLAP=false ENABLE_ACOUSTID=false ENABLE_ESSENTIA=false
```

Genre/mood display mapping lives in `backend/mapping_rules.yaml`.

## AWS deployment (optional)

Use when you want occasional remote runs. Rough operator path:

1. Build/push the backend image to ECR (`mp3-tagger-backend`)
2. `sam deploy --guided`
3. Build the UI (`npm run build` in `ui`) and sync `dist/` to the frontend S3 bucket from SAM outputs
4. Point `ui/src/api/client.ts` at the API Gateway URL if you are not using the local default

Replace `YOUR_ACCOUNT_ID` / region with your own. Do not commit account IDs or credentials.

## Tests

```bash
# Repo smoke (also run in CI)
python tests/smoke.py

# Frontend
cd ui
npm run lint
npm run build
```

## Project structure

```
MP3-Meta-Tagger-Analyzer/
├── backend/                 # FastAPI + analysis services
│   ├── app/api/             # HTTP endpoints
│   ├── app/services/        # Analysis + storage
│   ├── mapping_rules.yaml
│   └── Dockerfile
├── ui/                      # React/TypeScript client
├── docs/images/             # README screenshots
├── docker-compose.yml
├── template.yaml            # AWS SAM
└── tests/smoke.py
```

## What I built / learned

- Wired a full operator loop around audio ML: ingest, background analysis, editable review, CSV export
- Kept heavy models behind lazy load and env toggles so local iteration stays usable
- Packaged the same backend for Docker and a Lambda container image with SAM
- Focused documentation on how to run and verify the product, not resume boilerplate

## Troubleshooting

If a file sticks on **ANALYZING**:

1. Confirm UI on `5173` and API on `8001`
2. Restart with `start.bat` (Windows) or restart uvicorn so port `8001` is clean
3. Try one short file first
4. Disable optional analyzers (`ENABLE_ACOUSTID=false`, `ENABLE_ESSENTIA=false`) or lower `CLAP_MAX_SECONDS`

## License

MIT — see [LICENSE](LICENSE).

## Acknowledgments

- LAION (CLAP), Kong et al. (PANNS), and the Librosa community
