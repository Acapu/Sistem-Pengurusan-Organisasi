# SPOKU Features

This document summarizes the implemented product areas visible in the current repository. It is not a roadmap or a full API reference.

## Public Users

- Browse campaigns at `/campaigns`.
- View campaign details at `/campaigns/:id`.
- Browse organizations at `/organizations`.
- View organization details at `/organizations/:id`.
- Read the about page at `/about`.
- Register, log in, request password reset, and reset password.

## Donors

Authenticated donors can:

- Access a personal dashboard at `/dashboard`.
- Manage profile details at `/profile`.
- Review transactions at `/my-transactions`.
- View notifications at `/notifications`.
- Donate to campaigns through campaign detail flows.
- Return from payment processing through `/payment/return`.

The platform supports both cash and item donation concepts. Cash donations connect to payment processing, while item donations are represented separately for non-cash contributions.

## Organization Managers

Authenticated organization users can:

- Set up organization participation at `/org/setup`.
- Register an organization at `/org/register`.
- Request to join an organization at `/org/join`.
- Manage organization profile at `/org/profile`.
- View organization dashboard at `/org/dashboard`.
- Manage organization campaigns at `/org/campaigns`.
- Create or edit campaigns at `/campaigns/new` and `/campaigns/:id/edit`.
- Manage item donations at `/donations/items`.

Organization data connects users, campaigns, join requests, and donation activity.

## Administrators

Authenticated admin users can access:

- Admin dashboard at `/admin/dashboard`.
- User management at `/admin/users`.
- Organization management at `/admin/organizations`.
- Organization detail review at `/admin/organizations/:id`.
- Settings at `/admin/settings`.
- Audit activity at `/admin/audit`.

Admin-facing backend support includes admin routes, audit log model support, and organization/user management controllers.

## System Capabilities

- **Authentication**: JWT-backed authentication middleware protects private frontend routes and backend endpoints.
- **Notifications**: notification store, notification dropdown, notifications page, and notification model support user updates.
- **Payments**: Toyyibpay service and webhook/payment routes support payment processing callbacks.
- **Chat assistant**: chatbot UI and backend chat route/service support conversational assistance.
- **Uploads**: backend upload middleware and static `/uploads` serving support uploaded assets.
- **Reports and audit logs**: report and audit log models support platform review and administrative oversight.

## Tests

The repository includes Playwright API and E2E tests for core flows:

- API: admin, auth, campaigns, donations, and organizations.
- E2E: authentication, campaign browsing, and donation flow.
- Load scripts: auth and campaigns load checks.
