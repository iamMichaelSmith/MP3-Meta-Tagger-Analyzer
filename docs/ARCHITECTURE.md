# Architecture

## Overview

Browser UI talks to a FastAPI backend. Uploads are stored locally; analysis runs as a background task and writes JSON results. The UI polls track status, lets operators edit tags, and downloads CSV.

## Components

- **UI (`ui/`)** — React/TypeScript pages: Upload, Results, Export. API client defaults to `http://127.0.0.1:8001/api`.
- **API (`backend/app/api/endpoints.py`)** — upload, list/get tracks, persist edits, CSV export.
- **Storage (`backend/app/services/storage.py`)** — files under `backend/data/uploads`, track JSON under `backend/data/results`.
- **Analysis (`backend/app/services/analysis.py`)** — Librosa BPM/key; optional CLAP, AcoustID, Essentia via env flags.

## Data flow

```mermaid
sequenceDiagram
  participant U as Operator
  participant UI as React UI
  participant API as FastAPI
  participant S as Storage
  participant A as AnalysisService

  U->>UI: Upload audio
  UI->>API: POST /api/upload
  API->>S: Save file + queued track
  API-->>UI: Track id
  API->>A: Background analyze
  A->>S: Status analyzing → complete
  UI->>API: GET /api/tracks/{id} (poll)
  U->>UI: Edit tags
  UI->>API: PUT /api/tracks/{id}/edits
  U->>UI: Export
  UI->>API: GET /api/export/csv
```

## Deployment shapes

| Mode | Frontend | Backend |
| --- | --- | --- |
| Local | Vite `5173` | Uvicorn `8001` |
| Docker Compose | Nginx `:80` | Uvicorn `:8000` |
| AWS (optional) | S3 + CloudFront | Lambda container + API Gateway |
