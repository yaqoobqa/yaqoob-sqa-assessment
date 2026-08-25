# Restful-Booker Booking CRUD — Test Plan & Strategy

## 1.1 Scope & Objectives

### Objective

Validate the core Booking CRUD lifecycle of Restful-Booker through API automation using Playwright's `APIRequestContext`. The objective is to confirm that bookings can be created, retrieved, fully updated, partially updated, and deleted while protected operations enforce authentication.

### In Scope

- `POST /auth`
- `POST /booking`
- `GET /booking/:id`
- `PUT /booking/:id`
- `PATCH /booking/:id`
- `DELETE /booking/:id`
- Positive, negative, authentication, response-contract, and persistence checks.
- Verification that a deleted booking can no longer be retrieved.

### Explicitly Out of Scope

- Performance/load/stress testing.
- Penetration testing and exhaustive security testing.
- Database-level validation.
- Infrastructure/server monitoring.
- XML and form-urlencoded contract coverage.
- Full API contract testing for every query parameter.
- UI booking flow beyond the specific UI scenarios required by the assessment.
- Cross-browser UI coverage beyond the assessment's primary Chromium execution.

## 1.2 Risk-Based Test Coverage

| Risk | Why It Matters | Testing Approach |
|---|---|---|
| Authentication/token failure or expiry | Unauthorized users could modify/delete bookings, or valid users could be blocked. | Test valid/invalid credentials, missing token, protected PUT/PATCH/DELETE, and repeat authenticated operations. |
| Incorrect CRUD persistence | A successful HTTP response may not mean the record was actually changed/deleted. | Create → GET, PUT → GET, PATCH → GET, DELETE → GET and assert the persisted representation. |
| Boundary and invalid input handling | Bad data can corrupt booking records or cause server errors. | Missing required fields, invalid data types, empty strings, boundary prices, invalid dates, and response-code assertions. |
| Concurrent/conflicting updates | Last-write-wins or stale updates can silently overwrite another user's changes. | In a full suite, execute parallel PUT/PATCH operations and verify the agreed concurrency strategy; monitor for lost updates. |
| Non-existent/stale booking IDs | Clients need predictable behavior when resources disappear or IDs are invalid. | GET/PUT/PATCH/DELETE against invalid IDs and verify documented/actual status codes; include these behaviors in regression coverage. |

## 1.3 Test Coverage Matrix

Legend:
- **✓** = covered
- **—** = not a primary target for that test category

| Operation | Smoke | Regression | Negative |
|---|---:|---:|---:|
| Create Booking | ✓ | ✓ | ✓ |
| Get Booking | ✓ | ✓ | ✓ |
| Update Booking | ✓ | ✓ | ✓ |
| Partial Update | — | ✓ | ✓ |
| Delete Booking | ✓ | ✓ | ✓ |

### Smoke Suite

The smoke suite contains the smallest set of must-pass checks needed to establish that the core system is operational:

- Valid authentication.
- Create booking and validate response contract.
- Retrieve a newly created booking.
- Update a booking with valid authentication.
- Delete a booking and confirm it is gone.
- Happy-path UI contact form.
- UI admin login.

### Regression Suite

The regression suite adds:

- Invalid authentication.
- Missing required field.
- Non-existent booking.
- Missing authentication.
- PATCH partial update.
- Filtering/discovery.
- UI validation.
- Public-to-admin message persistence flow.

## Test Data Strategy

- Use unique first names/subjects where records could collide.
- Create data during the test rather than depending on pre-existing IDs.
- Use the API to generate deterministic setup data.
- Avoid committing secrets; credentials can be supplied with environment variables and default to the sandbox credentials supplied by the assessment.

## Exit Criteria

- All smoke tests pass.
- No unexplained regression failures remain.
- Known sandbox quirks are documented rather than silently ignored.
- Any discovered defects are recorded in `BUG-REPORT.md`.
