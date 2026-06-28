# SPOKU Setup

Docker Compose is the recommended local setup because it runs the frontend, backend, and MySQL services with the expected container networking.

## Prerequisites

- Docker and Docker Compose
- Node.js and npm, only needed for manual service startup or test execution outside Docker
- Git

## Recommended Setup: Docker Compose

1. Create the backend environment file:

   ```bash
   cp backend/.env.example backend/.env
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item backend/.env.example backend/.env
   ```

2. Review `backend/.env` and set local values as needed.

   Important defaults:

   - `PORT=5000`
   - `FRONTEND_URL=http://localhost:3000`
   - `DB_NAME=spoku`
   - Toyyibpay values for payment integration
   - SMTP values for email flows
   - chat service API key and model values

3. Start the stack:

   ```bash
   docker compose up --build
   ```

4. Open the application:

   - Frontend: `http://localhost:3000`
   - Backend health check: `http://localhost:5000/api/health`
   - MySQL host port: `3307`

## Local Ports

| Service | Container port | Host port | Notes |
| --- | ---: | ---: | --- |
| Frontend | `3000` | `3000` | Vite app served by the frontend container |
| Backend | `5000` | `5000` | Express API |
| MySQL | `3306` | `3307` | Host access uses port `3307`; containers use `db:3306` |

## Manual Backend Setup

Manual backend startup is supported by `backend/package.json`.

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

For manual local backend startup, ensure database values in `.env` point to the database you are actually running. If using the Compose database from the host, use `DB_HOST=localhost` and `DB_PORT=3307`.

Useful backend scripts:

- `npm run dev`: start the backend with `tsx` and `.env`.
- `npm run start`: same runtime command as development.
- `npm run build`: compile TypeScript.

## Manual Frontend Setup

Manual frontend startup is supported by `frontend/package.json`.

```bash
cd frontend
npm install
npm run dev
```

The current Vite config proxies `/api` and `/uploads` to `http://backend:5000`, which works inside Docker Compose. For fully manual host-only frontend development, adjust the proxy target to `http://localhost:5000` or run the frontend through Compose.

Useful frontend scripts:

- `npm run dev`: start Vite.
- `npm run build`: type-check and build.
- `npm run lint`: run ESLint.
- `npm run preview`: preview production build.

## Tests

The test suite lives under `tests/` and uses Playwright.

```bash
cd tests
npm install
npm run test:api
npm run test:e2e
npm run test:all
```

The API tests expect the backend at `http://localhost:5000`. E2E tests expect the frontend at `http://localhost:3000`.
