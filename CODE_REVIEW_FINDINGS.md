# Code Review Report

Project: Sistem Pengurusan Organisasi / SPOKU  
Review date: 2026-06-28  
Reviewer focus: backend authorization, payment flow, data exposure, input validation, and frontend API reliability.

## Executive Summary

The codebase has a clear separation between backend controllers, routes, Sequelize models, and frontend API normalization. The highest-risk issues are not structural; they are security and workflow enforcement gaps in backend routes.

The main concerns are:

- Organization members can update organization-level settings that should be restricted to organization admins.
- Campaign status transitions can bypass the dedicated approval workflow.
- ToyyibPay payment completion trusts callback data without independently verifying the transaction before marking donations complete.
- Public routes and static uploads expose documents and non-public campaign/organization states.

These should be addressed before production use, especially because the application handles donations, organization verification documents, and payment status.

## Review Scope

Reviewed areas:

- Backend route/controller authorization boundaries.
- Campaign and organization workflow transitions.
- Donation and ToyyibPay payment handling.
- Public data exposure through API responses and static uploads.
- Shared frontend API request handling.
- Configuration defaults relevant to authentication.

Not reviewed in depth:

- Full database migration/schema lifecycle.
- Runtime behavior against a live MySQL/ToyyibPay environment.
- Complete UI/UX behavior.
- Load/performance results.

## Verification

I attempted to run builds for both apps:

- `frontend`: `npm.cmd run build`
- `backend`: `npm.cmd run build`

Both stopped because dependencies are not installed locally and `tsc` is unavailable. The findings below are based on static code inspection.

## Findings

### 1. High - Organization members can modify organization profile and payment settings

**Location:** `backend/src/controllers/organizations.controller.ts:149`, `backend/src/controllers/organizations.controller.ts:157`, `backend/src/controllers/organizations.controller.ts:162`, `backend/src/controllers/organizations.controller.ts:179`

**Issue:**  
`updateOrganization` allows any authenticated user whose `idOrganisasi` matches the target organization to update organization data. The route does not require `perananOrg === 'PENTADBIR'` for organization users.

This is especially risky because the same payload accepts `toyyibPayCategoryCode`. A regular organization member could change payment routing metadata for future donations.

**Impact:**  
Unauthorized organization profile changes, possible payment misconfiguration, and loss of control over sensitive organization settings.

**Suggested fix:**  
Require organization admin ownership for non-system-admin updates. Fetch the requester and require `perananOrg === 'PENTADBIR'` before allowing updates. Move `toyyibPayCategoryCode` to a dedicated endpoint with stricter authorization, validation, and audit logging.

### 2. High - Campaign approval workflow can be bypassed

**Location:** `backend/src/routes/campaigns.routes.ts:28`, `backend/src/controllers/campaigns.controller.ts:194`, `backend/src/controllers/campaigns.controller.ts:205`, `backend/src/controllers/campaigns.controller.ts:224`

**Issue:**  
`PUT /api/campaigns/:id` accepts a raw `status` field and only checks whether the requester belongs to the same organization. This allows an organization member to set a campaign to statuses such as `ACTIVE`, `DITOLAK`, or `CANCELLED` without using the dedicated approval, return, or reject endpoints.

**Impact:**  
Campaigns can be activated or altered outside the intended review process, weakening approval controls and auditability.

**Suggested fix:**  
Remove `status` from the generic campaign update payload. Implement explicit transition endpoints such as activate, pause, cancel, and resubmit. Validate every transition against the current status and requester role. Approval and activation should require `PENTADBIR` or an equivalent trusted role.

### 3. High - Payment webhook trusts unauthenticated callback data

**Location:** `backend/src/routes/webhooks.routes.ts:9`, `backend/src/routes/webhooks.routes.ts:22`, `backend/src/controllers/donations.controller.ts:82`

**Issue:**  
The ToyyibPay webhook completes a donation when a request contains a known `billcode` and `status_id === '1'`. The webhook path does not independently verify the payment with ToyyibPay before calling `confirmPayment`.

`confirmPayment` also does not validate paid amount, transaction id, or external reference before marking the donation complete and incrementing campaign totals.

**Impact:**  
If an attacker obtains or guesses a bill code, they may be able to trigger false payment completion. This can corrupt campaign totals and donation records.

**Suggested fix:**  
Treat the webhook as a notification only. Before completing a donation, call ToyyibPay server-to-server using the configured secret and verify:

- Bill code exists.
- Payment status is successful.
- Paid amount matches `Donation.jumlah`.
- External reference matches `idSumbangan`.
- Gateway transaction id has not already been processed.

Store the gateway transaction id and enforce idempotency.

### 4. High - Public routes expose sensitive documents and non-public states

**Location:** `backend/src/app.ts:19`, `backend/src/controllers/organizations.controller.ts:7`, `backend/src/controllers/organizations.controller.ts:30`, `backend/src/controllers/campaigns.controller.ts:78`, `backend/src/controllers/organizations.controller.ts:226`

**Issue:**  
The app serves all uploaded files under `/uploads` as public static files. Public organization responses include `sijilPendaftaranUrl` and `dokumenSokongUrl`. Also, `GET /api/organizations/:id` does not require the organization to be approved.

Campaign detail lookup also returns any campaign by ID, including draft, pending approval, amendment-needed, and rejected campaigns. Organization campaign listing excludes only `DRAFT` and `PAUSED`, so review/rejected states can still appear.

**Impact:**  
Users may access registration/support documents or view organizations/campaigns that should still be private or under review.

**Suggested fix:**  
Remove sensitive document URLs from public organization attributes. Serve documents through authenticated, role-checked endpoints. Add public visibility filters:

- Public organization detail should only return approved organizations.
- Public campaign detail should only return public campaign states such as `ACTIVE` or `COMPLETED`.
- Owner/admin routes can return private states after authorization checks.

### 5. Medium - Donation inputs accept invalid numeric values

**Location:** `backend/src/controllers/donations.controller.ts:37`, `backend/src/controllers/donations.controller.ts:47`, `backend/src/controllers/donations.controller.ts:56`, `backend/src/controllers/donations.controller.ts:94`, `backend/src/controllers/donations.controller.ts:150`, `backend/src/controllers/donations.controller.ts:171`

**Issue:**  
Cash donation validation checks `amount` mostly by truthiness, then converts it with `Number(amount)`. Negative numbers, non-finite values, or malformed numeric strings can reach persistence and payment creation. Item donation fields such as `quantity` and `estimatedValue` are also converted without strict positive finite validation.

**Impact:**  
Invalid records can be stored or sent to the payment gateway. This may cause payment errors, accounting inconsistencies, or campaign total corruption.

**Suggested fix:**  
Validate numeric fields before persistence or payment creation:

- `amount`: finite positive decimal within accepted min/max limits.
- `quantity`: positive integer.
- `estimatedValue`: optional finite non-negative decimal.

Use a shared schema validation layer to keep controller checks consistent.

### 6. Medium - JWT has a hard-coded fallback secret

**Location:** `backend/src/config/index.ts:3`

**Issue:**  
If `JWT_SECRET` is missing, the backend falls back to `spoku-dev-secret-2024`.

**Impact:**  
A production deployment with a missing environment variable would sign and verify tokens using a public source-controlled value. That makes token forgery possible once the code is known.

**Suggested fix:**  
Fail fast when `JWT_SECRET` is not configured outside local development. For example, throw during config loading if `NODE_ENV === 'production'` and the secret is absent or too short. Keep any development default explicitly scoped to local/dev mode only.

### 7. Low - Frontend API client assumes all responses are JSON

**Location:** `frontend/src/services/api.ts:20`, `frontend/src/services/api.ts:32`

**Issue:**  
The shared `request` helper always calls `res.json()` before checking status or content type. Non-JSON errors from proxies, static servers, or empty responses will throw a parsing error and hide the real HTTP status/message.

**Impact:**  
Frontend errors become harder to debug and may show misleading generic messages to users.

**Suggested fix:**  
Check `res.ok` and `Content-Type` before parsing. Fall back to `res.text()` for non-JSON responses and include the HTTP status in the thrown error.

## Recommended Remediation Order

1. Lock down organization and campaign mutation authorization.
2. Rework ToyyibPay confirmation to verify payment server-to-server before completion.
3. Restrict public access to uploaded documents and non-public workflow states.
4. Add request validation for donations and campaign/organization update payloads.
5. Remove production fallback secrets.
6. Improve frontend API error parsing.

## Test Coverage Recommendations

Add focused tests for:

- Non-`PENTADBIR` organization member cannot update organization profile or payment category.
- Organization member cannot change campaign `status` through generic update.
- Campaign status transitions reject invalid current-state/role combinations.
- ToyyibPay webhook does not complete donation unless server-side verification succeeds.
- Public organization/campaign detail routes hide unapproved/private records.
- Donation endpoints reject negative, zero, `NaN`, infinite, and malformed numeric values.
