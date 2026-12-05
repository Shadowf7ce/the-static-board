# THE STATIC BOARD

A fictional, pseudonymous discussion archive with a restrained archival interface, a REST API, and a descriptive analytics layer. Every included record is fictional.

## Current implementation

- React + Vite interface with archive and analytics views
- Express REST API for listing, creating, replying to, and updating records
- Persistent local JSON storage for a zero-configuration demo
- API-derived metrics for record status, category and reply counts
- Python/pandas analysis pipeline with CSV, JSON and chart outputs
- Responsive Cold Signal visual system and reduced-motion support

## Run locally

Terminal 1:
```bash
cd backend
npm install
npm start
```

Terminal 2:
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The API runs at http://localhost:5000.

## Analytics

```bash
cd analytics
python -m pip install -r requirements.txt
python analyze.py
```

## Data and privacy

This is a portfolio demonstration. The bundled seed records are fictional. The demo API does not include production authentication, file uploads, abuse reporting, or hardened moderation. Do not enter real personal or sensitive information. The JSON store is suitable for local demonstration, not concurrent production use.

## Planned production extensions

A managed MongoDB deployment, authenticated user accounts, secure media storage, pagination, automated tests, deployment, and a Figma case study are future milestones and should not be represented as completed until implemented and verified.
