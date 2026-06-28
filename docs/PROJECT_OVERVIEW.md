# SPOKU Project Overview

SPOKU is a full-stack donation and organization management platform for Malaysian NGOs that serve Orang Kurang Upaya (OKU) communities. The system helps donors discover campaigns, contribute cash or items, and track their activity while giving organizations and administrators tools to manage campaigns, donations, membership, and platform oversight.

## Purpose

SPOKU is designed to make charitable giving easier to discover, easier to manage, and more transparent. The product connects three groups:

- **Donors** who browse campaigns, donate cash or goods, review transaction history, and receive updates.
- **Organization managers** who register or join organizations, create campaigns, manage donation activity, and monitor organization performance.
- **Administrators** who review platform users and organizations, inspect audit activity, and manage platform settings.

## Core Capabilities

- **Campaign discovery and management**: public campaign browsing, campaign detail pages, campaign creation, organization campaign lists, and campaign editing flows.
- **Cash donations**: donation records, payment return handling, Toyyibpay integration points, and transaction history.
- **Item donations**: item donation management for non-cash contributions.
- **Organization management**: organization registration, profile management, joining existing organizations, and public organization pages.
- **Dashboards**: donor, organization, and admin dashboards for role-specific activity.
- **Notifications**: user notification pages and dropdown UI for status and activity updates.
- **Payments and webhooks**: backend webhook routes for payment callbacks and frontend payment return handling.
- **Chat assistant**: frontend chatbot component backed by backend chat routes and service integration.
- **Reporting and audit support**: report and audit log models used by administrative and platform oversight flows.

## System Summary

The repository is organized as a full-stack application:

- **Frontend**: React 18, TypeScript, Vite, React Router, Zustand, Tailwind CSS, Framer Motion, Chart.js, and supporting UI libraries.
- **Backend**: Express, TypeScript, Sequelize, MySQL, JWT authentication, email service, file upload middleware, payment service, and chat service.
- **Database**: MySQL 8.0, managed locally through Docker Compose and accessed through Sequelize models.
- **Runtime orchestration**: Docker Compose runs MySQL, backend API, and frontend app together.
- **Tests**: Playwright API and E2E tests live under `tests/`.

## Main Application Areas

The frontend routes show the main user-facing areas:

- Public pages: campaigns, campaign details, organizations, organization details, and about page.
- Authentication: login, registration, forgot password, and reset password.
- Donor area: dashboard, profile, notifications, and transaction history.
- Organization area: setup, registration, join flow, profile, dashboard, campaigns, and item donations.
- Admin area: dashboard, users, organizations, organization detail, settings, and audit pages.
- Payment return page: handles users returning from payment flow.

The backend API is mounted under `/api` and groups behavior by domain: authentication, campaigns, organizations, dashboards, users, admin, webhooks/payments, and chat.
