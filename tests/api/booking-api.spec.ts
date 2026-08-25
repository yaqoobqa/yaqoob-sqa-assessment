import { expect, test, APIRequestContext } from '@playwright/test';

const API_BASE_URL = 'https://restful-booker.herokuapp.com';

type Booking = {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: {
    checkin: string;
    checkout: string;
  };
  additionalneeds?: string;
};

const validBooking: Booking = {
  firstname: 'Yaqoob',
  lastname: 'Assessment',
  totalprice: 150,
  depositpaid: true,
  bookingdates: {
    checkin: '2026-09-10',
    checkout: '2026-09-15'
  },
  additionalneeds: 'Breakfast'
};

async function createBooking(request: APIRequestContext, suffix = '') {
  const payload: Booking = {
    ...validBooking,
    firstname: `Yaqoob${suffix}`
  };

  const response = await request.post(`${API_BASE_URL}/booking`, {
    headers: { 'Content-Type': 'application/json' },
    data: payload
  });

  expect(response.status()).toBe(200);
  const body = await response.json();

  return {
    id: body.bookingid as number,
    booking: body.booking as Booking,
    payload
  };
}

async function getToken(request: APIRequestContext): Promise<string> {
  const response = await request.post(`${API_BASE_URL}/auth`, {
    data: {
      username: process.env.ADMIN_USERNAME || 'admin',
      password: process.env.ADMIN_PASSWORD || 'password123'
    }
  });

  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.token).toBeTruthy();
  return body.token;
}

function assertBookingShape(booking: unknown): asserts booking is Booking {
  expect(booking).toBeTruthy();
  expect(typeof booking).toBe('object');

  const actualKeys = Object.keys(booking as object).sort();
  const expectedKeys = [
    'additionalneeds',
    'bookingdates',
    'depositpaid',
    'firstname',
    'lastname',
    'totalprice'
  ];

  expect(actualKeys).toEqual(expectedKeys);

  const value = booking as Booking;
  expect(typeof value.firstname).toBe('string');
  expect(typeof value.lastname).toBe('string');
  expect(typeof value.totalprice).toBe('number');
  expect(typeof value.depositpaid).toBe('boolean');
  expect(value.bookingdates).toBeTruthy();
  expect(typeof value.bookingdates.checkin).toBe('string');
  expect(typeof value.bookingdates.checkout).toBe('string');
  expect(typeof value.additionalneeds).toBe('string');
}

test.describe('Restful-Booker Authentication', () => {
  test('POST /auth with valid credentials returns a token @smoke', async ({ request }) => {
    const response = await request.post(`${API_BASE_URL}/auth`, {
      data: {
        username: process.env.ADMIN_USERNAME || 'admin',
        password: process.env.ADMIN_PASSWORD || 'password123'
      }
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty('token');
    expect(typeof body.token).toBe('string');
    expect(body.token.length).toBeGreaterThan(0);
  });

  test('POST /auth with invalid credentials returns Bad credentials @regression', async ({ request }) => {
    const response = await request.post(`${API_BASE_URL}/auth`, {
      data: {
        username: 'invalid-user',
        password: 'invalid-password'
      }
    });

    // The API intentionally returns HTTP 200 for authentication failures.
    // Therefore the meaningful assertion is the response body reason.
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toEqual({ reason: 'Bad credentials' });
  });
});

test.describe('Restful-Booker Create Booking', () => {
  test('POST /booking creates a booking with the exact expected structure @smoke', async ({ request }) => {
    const { id, booking, payload } = await createBooking(request, `-${Date.now()}`);

    expect(Number.isInteger(id)).toBeTruthy();
    expect(id).toBeGreaterThan(0);

    assertBookingShape(booking);
    expect(booking).toEqual(payload);
  });

  test('POST /booking without firstname asserts the API actual behaviour @regression', async ({ request }) => {
    const invalidBooking = {
      lastname: 'MissingFirstName',
      totalprice: 100,
      depositpaid: true,
      bookingdates: {
        checkin: '2026-09-20',
        checkout: '2026-09-25'
      },
      additionalneeds: 'Breakfast'
    };

    const response = await request.post(`${API_BASE_URL}/booking`, {
      headers: { 'Content-Type': 'application/json' },
      data: invalidBooking
    });

    // The sandbox currently returns 500 for this validation failure.
    // A production-quality API should normally return 400 Bad Request.
    expect(response.status()).toBe(500);
  });
});

test.describe('Restful-Booker Get Booking', () => {
  test('GET /booking/:id returns the booking just created @smoke', async ({ request }) => {
    const { id, booking } = await createBooking(request, `-${Date.now()}`);

    const response = await request.get(`${API_BASE_URL}/booking/${id}`);
    expect(response.status()).toBe(200);

    const returnedBooking = await response.json();
    assertBookingShape(returnedBooking);
    expect(returnedBooking).toEqual(booking);
  });

  test('GET /booking/:id for a non-existent booking returns 404 @regression', async ({ request }) => {
    const response = await request.get(`${API_BASE_URL}/booking/99999999`);
    expect(response.status()).toBe(404);
  });
});

test.describe('Restful-Booker Update Booking', () => {
  test('PUT /booking/:id with a valid token updates the booking @smoke', async ({ request }) => {
    const { id } = await createBooking(request, `-${Date.now()}`);
    const token = await getToken(request);

    const updatedBooking: Booking = {
      firstname: 'Updated',
      lastname: 'Yaqoob',
      totalprice: 999,
      depositpaid: false,
      bookingdates: {
        checkin: '2026-10-01',
        checkout: '2026-10-05'
      },
      additionalneeds: 'Dinner'
    };

    const response = await request.put(`${API_BASE_URL}/booking/${id}`, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Cookie: `token=${token}`
      },
      data: updatedBooking
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    assertBookingShape(body);
    expect(body).toEqual(updatedBooking);
  });

  test('PUT /booking/:id without an auth token returns 403 @regression', async ({ request }) => {
    const { id } = await createBooking(request, `-${Date.now()}`);

    const response = await request.put(`${API_BASE_URL}/booking/${id}`, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      data: validBooking
    });

    expect(response.status()).toBe(403);
  });
});

test.describe('Restful-Booker Delete Booking', () => {
  test('DELETE /booking/:id with a valid token returns 201 @smoke', async ({ request }) => {
    const { id } = await createBooking(request, `-${Date.now()}`);
    const token = await getToken(request);

    const response = await request.delete(`${API_BASE_URL}/booking/${id}`, {
      headers: {
        Cookie: `token=${token}`
      }
    });

    // Known sandbox quirk: successful DELETE returns 201 Created.
    expect(response.status()).toBe(201);

    const getResponse = await request.get(`${API_BASE_URL}/booking/${id}`);
    expect(getResponse.status()).toBe(404);
  });
});

test.describe('Restful-Booker Bonus Coverage', () => {
  // Bonus reason: PATCH is the documented partial-update operation and is a
  // distinct CRUD risk from full PUT replacement.
  test('PATCH /booking/:id changes only the requested field @regression', async ({ request }) => {
    const { id } = await createBooking(request, `-${Date.now()}`);
    const token = await getToken(request);

    const response = await request.patch(`${API_BASE_URL}/booking/${id}`, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Cookie: `token=${token}`
      },
      data: {
        firstname: 'PartiallyUpdated'
      }
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    assertBookingShape(body);
    expect(body.firstname).toBe('PartiallyUpdated');
    expect(body.lastname).toBe(validBooking.lastname);
    expect(body.totalprice).toBe(validBooking.totalprice);
    expect(body.depositpaid).toBe(validBooking.depositpaid);
    expect(body.bookingdates).toEqual(validBooking.bookingdates);
  });

  // Bonus reason: filtering is an important read-path capability and verifies
  // that a newly created booking can be discovered through supported criteria.
  test('GET /booking filtered by firstname returns the created booking @regression', async ({ request }) => {
    const uniqueFirstName = `Filter-${Date.now()}`;
    const { id } = await createBooking(request, `-${Date.now()}`);
    const updateToken = await getToken(request);

    await request.put(`${API_BASE_URL}/booking/${id}`, {
      headers: {
        'Content-Type': 'application/json',
        Cookie: `token=${updateToken}`
      },
      data: {
        ...validBooking,
        firstname: uniqueFirstName
      }
    });

    const response = await request.get(`${API_BASE_URL}/booking`, {
      params: { firstname: uniqueFirstName }
    });

    expect(response.status()).toBe(200);
    const body = await response.json();

    expect(body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ bookingid: id })
      ])
    );
  });
});
