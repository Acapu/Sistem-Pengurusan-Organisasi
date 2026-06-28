# SPOKU Architecture

SPOKU is split into four main boundaries: frontend, backend API, MySQL database, and tests. Docker Compose is the recommended way to run the complete system locally.

## System Boundaries

- **Frontend (`frontend/`)**: React and Vite single-page application. It owns routing, page composition, UI components, client state, and calls to `/api` and `/uploads`.
- **Backend (`backend/`)**: Express API written in TypeScript. It owns authentication, business logic, database access, uploads, email, payment webhook handling, chat, and error handling.
- **Database (`db` service)**: MySQL 8.0 container used by Sequelize models in the backend.
- **Tests (`tests/`)**: Playwright suites for API and end-to-end browser flows.

```mermaid
flowchart LR
  Browser["Browser\nhttp://localhost:3000"]
  Frontend["React + Vite\nfrontend service"]
  Backend["Express API\nhttp://localhost:5000"]
  Uploads["Static uploads\n/uploads"]
  Database["MySQL 8.0\nlocalhost:3307"]
  Tests["Playwright tests\nAPI + E2E"]

  Browser --> Frontend
  Frontend -->|"/api/*"| Backend
  Frontend -->|"/uploads/*"| Uploads
  Backend -->|Sequelize| Database
  Backend --> Uploads
  Tests -->|E2E| Frontend
  Tests -->|API| Backend
```

## Request Flow

1. A user interacts with the React app through routes in `frontend/src/App.tsx`.
2. Frontend service code sends requests to backend API routes under `/api`.
3. Express route modules in `backend/src/routes/` dispatch requests to controllers.
4. Controllers use services, middleware, and Sequelize models to apply business rules.
5. Sequelize reads and writes MySQL records.
6. The backend returns JSON responses to the frontend, which updates UI state and pages.

Uploads are served from the backend through `/uploads`. Payment callbacks and payment return flows are split between backend webhook routes and the frontend payment return page.

```mermaid
sequenceDiagram
  actor User
  participant UI as React route/page
  participant API as Express API
  participant Controller as Controller/service
  participant DB as MySQL via Sequelize

  User->>UI: Open page or submit form
  UI->>API: Request /api/* endpoint
  API->>Controller: Route to domain handler
  Controller->>DB: Read/write model data
  DB-->>Controller: Return records
  Controller-->>API: Build JSON response
  API-->>UI: Return response
  UI-->>User: Render updated state
```

## Backend Domains

The backend API is mounted in `backend/src/app.ts`:

- `/api/health`: API health check.
- `/api/auth`: registration, login, password reset, and auth-related flows.
- `/api/campaigns`: campaign browsing, detail, creation, editing, and donation-related campaign behavior.
- `/api/organizations`: organization registration, profile, listing, joining, and organization detail behavior.
- `/api/dashboard`: dashboard summaries and role-specific dashboard data.
- `/api/users`: user profile and user-related actions.
- `/api/admin`: admin management, review, settings, and audit flows.
- `/api/webhooks` and `/api/payments`: payment webhook and payment-related callback handling.
- `/api/chat`: chatbot and assistant-backed interactions.

## URL Map

The frontend routes in `frontend/src/App.tsx` are user-facing URLs. Most authenticated pages call one or more backend API domains under `/api`.

```mermaid
flowchart TD
  Public["Public URLs\n/campaigns\n/campaigns/:id\n/organizations\n/organizations/:id\n/about"]
  Auth["Auth URLs\n/login\n/register\n/forgot-password\n/reset-password"]
  Donor["Donor URLs\n/dashboard\n/profile\n/notifications\n/my-transactions"]
  Org["Organization URLs\n/org/setup\n/org/register\n/org/join\n/org/profile\n/org/dashboard\n/org/campaigns\n/donations/items"]
  Admin["Admin URLs\n/admin/dashboard\n/admin/users\n/admin/organizations\n/admin/organizations/:id\n/admin/settings\n/admin/audit"]
  Payment["Payment URL\n/payment/return"]
  Chat["Chatbot UI\nall app pages"]

  CampaignsAPI["/api/campaigns"]
  AuthAPI["/api/auth"]
  OrgsAPI["/api/organizations"]
  DashboardAPI["/api/dashboard"]
  UsersAPI["/api/users"]
  AdminAPI["/api/admin"]
  PaymentsAPI["/api/webhooks\n/api/payments"]
  ChatAPI["/api/chat"]

  Public --> CampaignsAPI
  Public --> OrgsAPI
  Auth --> AuthAPI
  Donor --> DashboardAPI
  Donor --> UsersAPI
  Donor --> CampaignsAPI
  Org --> OrgsAPI
  Org --> CampaignsAPI
  Org --> DashboardAPI
  Admin --> AdminAPI
  Payment --> PaymentsAPI
  Chat --> ChatAPI
```

## Data Model

The core Sequelize models are connected in `backend/src/model/index.ts`:

- **User**: platform user, donor, organization member, manager, or admin depending on role and associations.
- **Organization**: NGO or organization profile that owns campaigns and may have many managers.
- **Campaign**: fundraising or donation campaign created by a user for an organization.
- **Donation**: shared donation record connected to a user and campaign.
- **CashDonation**: cash-specific donation details linked to a donation.
- **ItemDonation**: item-specific donation details linked to a donation.
- **Notification**: user-facing notification records.
- **Report**: campaign-related reporting records.
- **AuditLog**: administrative audit trail.
- **PasswordResetToken**: password reset state for authentication flows.
- **JoinRequest**: request for a user to join an organization, including processing metadata.

The main relationships are:

- Organizations have many users and campaigns.
- Users can create campaigns and make donations.
- Campaigns receive many donations and reports.
- Donations can have one cash donation detail or one item donation detail.
- Users receive notifications and can submit organization join requests.

```mermaid
erDiagram
  USER ||--o{ CAMPAIGN : creates
  ORGANIZATION ||--o{ USER : has_managers
  ORGANIZATION ||--o{ CAMPAIGN : owns
  USER ||--o{ DONATION : makes
  CAMPAIGN ||--o{ DONATION : receives
  DONATION ||--o| CASH_DONATION : has
  DONATION ||--o| ITEM_DONATION : has
  USER ||--o{ NOTIFICATION : receives
  CAMPAIGN ||--o{ REPORT : has
  USER ||--o{ JOIN_REQUEST : submits
  ORGANIZATION ||--o{ JOIN_REQUEST : receives
  USER ||--o{ JOIN_REQUEST : processes
```

## Runtime Services

`docker-compose.yml` defines the local runtime:

- `db`: MySQL 8.0 exposed on host port `3307`.
- `backend`: Express API exposed on host port `5000`, connected to the database service as `db`.
- `frontend`: Vite frontend exposed on host port `3000`, proxying API calls to the backend container.

The backend uses `backend/.env` for application configuration. Docker Compose overrides database host and port so the backend can connect through the Docker network.
