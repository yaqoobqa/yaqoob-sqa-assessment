# Exploratory Testing & Bug Report

> **Exploratory evidence note:** Bug 1 and Bugs 3-5 were reproduced against the live sandbox on 2026-08-25. Bug 2 remains an unconfirmed candidate because the current run returned `403 Forbidden`.

### Bug 1: Missing required `firstname` causes HTTP 500 instead of client validation

**Severity:** High  
**Layer:** API  
**Environment:** `POST https://restful-booker.herokuapp.com/booking`

**Steps to Reproduce:**
1. Send a `POST` request to `/booking`.
2. Set `Content-Type: application/json`.
3. Omit the required `firstname` field.
4. Send a payload such as:

```json
{
  "lastname": "MissingFirstName",
  "totalprice": 100,
  "depositpaid": true,
  "bookingdates": {
    "checkin": "2026-09-20",
    "checkout": "2026-09-25"
  },
  "additionalneeds": "Breakfast"
}
```

**Expected Result:**

The API should reject invalid client input with `400 Bad Request` and a useful validation message identifying the missing `firstname` field.

**Actual Result:**

The sandbox returned HTTP `500 Internal Server Error` with body `Internal Server Error` during exploratory testing on 2026-08-25.

**Why This Matters:**

A malformed client request should not be represented as a server failure because it makes API monitoring misleading and gives consumers poor diagnostic information.

---

### Bug 2: DELETE of a non-existent booking returns 405 instead of 404

**Severity:** Medium  
**Layer:** API  
**Environment:** `DELETE https://restful-booker.herokuapp.com/booking/{non-existent-id}`

**Steps to Reproduce:**
1. Obtain a valid authentication token from `POST /auth`.
2. Choose a booking ID that does not exist, for example `99999999`.
3. Send `DELETE /booking/99999999` with `Cookie: token=<valid-token>`.
4. Record the response status and body.

**Expected Result:**

The API should return `404 Not Found` because the requested booking resource does not exist.

**Actual Result:**

This was not reproduced during the 2026-08-25 exploratory run. The request returned HTTP `403 Forbidden` with body `Forbidden`, so the documented `405 Method Not Allowed` result remains unconfirmed.

**Why This Matters:**

Clients cannot distinguish a missing resource from an unsupported operation using the most appropriate HTTP semantics, which complicates error handling and monitoring.

---

### Bug 3: Empty `firstname` is accepted when creating a booking

**Severity:** High  
**Layer:** API  
**Environment:** `POST https://restful-booker.herokuapp.com/booking`

**Steps to Reproduce:**
1. Send a `POST` request to `/booking` with a valid booking payload.
2. Set `firstname` to an empty string.
3. Send the request with `Content-Type: application/json`.

**Expected Result:**

The API should reject the booking with `400 Bad Request` and identify that `firstname` cannot be empty.

**Actual Result:**

The API returned HTTP `200 OK` and created booking `1584` with body `{"bookingid":1584,"booking":{"firstname":"","lastname":"Exploration","totalprice":100,"depositpaid":true,"bookingdates":{"checkin":"2026-09-20","checkout":"2026-09-25"},"additionalneeds":"Breakfast"}}` on 2026-08-25.

**Why This Matters:**

Bookings without a customer name can enter downstream operational and reporting workflows as incomplete records.

### Bug 4: Negative `totalprice` is accepted when creating a booking

**Severity:** High  
**Layer:** API  
**Environment:** `POST https://restful-booker.herokuapp.com/booking`

**Steps to Reproduce:**
1. Send a `POST` request to `/booking` with an otherwise valid booking payload.
2. Set `totalprice` to `-10`.
3. Send the request with `Content-Type: application/json`.

**Expected Result:**

The API should reject a negative price with `400 Bad Request` and a useful validation message.

**Actual Result:**

The API returned HTTP `200 OK` and created booking `1589` with body `{"bookingid":1589,"booking":{"firstname":"Negative","lastname":"Exploration","totalprice":-10,"depositpaid":true,"bookingdates":{"checkin":"2026-09-20","checkout":"2026-09-25"},"additionalneeds":"Breakfast"}}` on 2026-08-25.

**Why This Matters:**

Invalid negative prices can corrupt booking totals, invoices, revenue reports, and payment workflows.

### Bug 5: Checkout date earlier than check-in date is accepted

**Severity:** High  
**Layer:** API  
**Environment:** `POST https://restful-booker.herokuapp.com/booking`

**Steps to Reproduce:**
1. Send a `POST` request to `/booking` with an otherwise valid booking payload.
2. Set `checkin` to `2026-09-25` and `checkout` to `2026-09-20`.
3. Send the request with `Content-Type: application/json`.

**Expected Result:**

The API should reject the invalid date range with `400 Bad Request` and explain that checkout must not precede check-in.

**Actual Result:**

The API returned HTTP `200 OK` and created booking `1592` with body `{"bookingid":1592,"booking":{"firstname":"Dates","lastname":"Exploration","totalprice":100,"depositpaid":true,"bookingdates":{"checkin":"2026-09-25","checkout":"2026-09-20"},"additionalneeds":"Breakfast"}}` on 2026-08-25.

**Why This Matters:**

Reversed stay dates can produce impossible reservations and incorrect availability, duration, and billing calculations.

## Exploratory Testing Notes

During the final 30-minute exploratory session, also check:

- Create booking with negative `totalprice`.
- Create booking with empty `firstname`.
- Create booking with checkout earlier than check-in.
- DELETE the same booking twice.
- PUT/PATCH a deleted booking.
- Invalid/expired authentication token.
- Booking list filters by `firstname`, `lastname`, `checkin`, and `checkout`.
- UI contact form boundary values for phone, subject, and description.
- Admin message persistence after public contact submission.

