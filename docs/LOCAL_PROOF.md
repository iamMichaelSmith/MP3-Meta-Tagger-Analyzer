# Local verification

## Commands

```bash
python tests/smoke.py
cd ui && npm run lint && npm run build
```

## Surfaces to review

### Backend

- Entry: `backend/app/main.py`
- API: `backend/app/api/endpoints.py`
- Analysis: `backend/app/services/analysis.py`
- Storage/export helpers: `backend/app/services/storage.py`
- Schemas: `backend/app/models/schemas.py`

### Frontend

- Upload: `ui/src/pages/UploadPage.tsx`
- Results: `ui/src/pages/ResultsPage.tsx`
- Export: `ui/src/pages/ExportPage.tsx`
- Client: `ui/src/api/client.ts`

## Screenshots

Captured from a running local UI + API with demo track JSON under `backend/data/` (gitignored):

- `docs/images/upload.png`
- `docs/images/results.png`
- `docs/images/export.png`
