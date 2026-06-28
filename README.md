# SPOKU

SPOKU is a full-stack donation and organization management platform for Malaysian NGOs serving Orang Kurang Upaya (OKU) communities.

The platform helps donors discover campaigns and contribute cash or items, gives organization managers tools to manage campaigns and donations, and provides administrators with oversight for users, organizations, audit activity, and platform settings.

## Features

- Campaign browsing, campaign detail pages, and campaign management flows.
- Cash donation and item donation support.
- Organization registration, profile management, and organization join requests.
- Donor, organization manager, and administrator dashboards.
- Notifications, file uploads, payment return and webhook handling, chat assistant support, reports, and audit logs.

## Tech Stack

### Frontend

- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Zustand
- Framer Motion
- Chart.js

### Backend

- Express
- TypeScript
- Sequelize
- MySQL
- JWT authentication
- Multer uploads
- Nodemailer email support
- Toyyibpay payment integration points
- OpenAI-backed chat service

### Runtime and Tests

- Docker Compose
- MySQL 8.0
- Playwright API and end-to-end tests

## Quick Start

Docker Compose is the recommended way to run the complete local stack.

### Prerequisites

- Docker and Docker Compose
- Git
- Node.js and npm, only needed for manual service startup or test execution

### Run with Docker Compose

1. Create the backend environment file:

   ```powershell
   Copy-Item backend/.env.example backend/.env
   ```

   On macOS or Linux:

   ```bash
   cp backend/.env.example backend/.env
   ```

2. Review `backend/.env` and set local values where needed.

3. Start the stack:

   ```bash
   docker compose up --build
   ```

4. Open the application:

   - Frontend: `http://localhost:3000`
   - Backend health check: `http://localhost:5000/api/health`
   - MySQL host port: `3307`

## Manual Development

### Backend

```bash
cd backend
npm install
npm run dev
npm run build
```

When running the backend manually against the Compose database from the host, use `DB_HOST=localhost` and `DB_PORT=3307` in `backend/.env`.

### Frontend

```bash
cd frontend
npm install
npm run dev
npm run build
npm run lint
```

The Vite proxy is configured for the Docker network by default. For a fully manual host-only setup, set the proxy target to the local backend at `http://localhost:5000`.

### Tests

```bash
cd tests
npm install
npm run test:api
npm run test:e2e
npm run test:all
```

API tests expect the backend at `http://localhost:5000`. End-to-end tests expect the frontend at `http://localhost:3000`.

## Repository Structure

```text
.
|-- backend/              # Express API, Sequelize models, services, routes, uploads
|-- frontend/             # React + Vite single-page application
|-- tests/                # Playwright API, E2E, and load test files
|-- docs/                 # Project overview, setup, feature, and architecture docs
|-- docker-compose.yml    # Local MySQL, backend, and frontend services
`-- README.md
```

## Documentation

- [Project Overview](docs/PROJECT_OVERVIEW.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Setup](docs/SETUP.md)
- [Features](docs/FEATURES.md)

## Application Areas

- Public pages: campaigns, campaign details, organizations, organization details, and about page.
- Authentication: login, registration, forgot password, and reset password.
- Donor area: dashboard, profile, notifications, transaction history, and donation flows.
- Organization area: setup, registration, join flow, profile, dashboard, campaigns, and item donations.
- Admin area: dashboard, users, organizations, settings, and audit activity.

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Make focused changes with clear commits.
4. Run the relevant build, lint, or test commands.
5. Open a pull request with a short summary and test notes.

## License

No license file is currently included. Add a license before publishing this project for reuse.

