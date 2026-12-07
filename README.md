# ATLAS — Global Logistics & Supply Chain Intelligence

**Tagline:** Global movement. Absolute visibility.

ATLAS is a frontend enterprise showcase combining a complete corporate marketing website (`/`) with an interactive multi-modal logistics operating workspace (`/app/*`). All shipments, warehouses, fleet telemetry, analytics, and operational advisories are powered by deterministic local demonstration datasets persisted in browser `localStorage`.

## Quick Start

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

Run deterministic logic unit tests:

```bash
npx --yes tsx --test src/utils/logisticsLogic.test.ts
```

## Demo Access & Credentials

Visitors can explore the entire Operations Command Center immediately by clicking **Explore Demo** or **Launch Platform** without creating an account.

Optional demo login credentials (pre-filled on `/login`):
- **Email:** `elena.rostova@atlas-demo.io`
- **Password:** `atlas-demo-2026`

Sample public tracking numbers on `/track`:
- `ATL-2026-0001` (In Transit)
- `ATL-2026-0002` (Delayed)
- `ATL-2026-0003` (At Customs)
- `ATL-2026-0004` (Out for Delivery)
- `ATL-2026-0005` (Exception)

###  Gallery
<image src="gallery/r1-landing.png" alt="home">
<image src="gallery/r2-command-center.png" alt="home">

