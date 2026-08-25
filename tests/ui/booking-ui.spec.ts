import { expect, test } from '@playwright/test';
import { HomePage, ContactData } from '../../pages/HomePage';
import { AdminLoginPage } from '../../pages/AdminLoginPage';
import { MessagesPage } from '../../pages/MessagesPage';

const validContact: ContactData = {
  name: 'Muhammad Yaqoob',
  email: 'qa.assessment@example.com',
  phone: '07123456789',
  subject: 'Senior SQA Engineer Assessment',
  description:
    'This is a Playwright TypeScript assessment message containing enough detail for the contact form validation rules.'
};

test.describe('Contact Form', () => {
  test('submits a valid contact form successfully @smoke', async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.open();
    await homePage.submitContactForm({
      ...validContact,
      email: `qa.${Date.now()}@example.com`
    });

    await homePage.expectSubmissionSuccess();
  });

  test('rejects invalid contact form data @regression', async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.open();

    await homePage.fillContactForm({
      name: '',
      email: 'not-an-email',
      phone: '123',
      subject: 'Short',
      description: 'Too short'
    });

    await page.getByRole('button', { name: 'Submit' }).click();

    // The form must not report a successful submission when required/invalid
    // contact data is supplied. We also verify the invalid name remains in the
    // form so the user can correct the input.
    await homePage.expectSubmissionNotSuccessful();
    await homePage.expectNameValue('');
  });
});

test.describe('Admin Login', () => {
  test('logs into the admin panel with valid credentials @smoke', async ({ page }) => {
    const loginPage = new AdminLoginPage(page);

    await loginPage.open();
    await loginPage.login();
    await loginPage.expectLoggedIn();
  });
});

test.describe('Contact message is visible to an admin', () => {
  // Chosen because it crosses the public UI and admin workflow boundary:
  // submitting a message is only useful if it is persisted and subsequently
  // visible to the staff/admin user. This catches integration and persistence
  // failures that isolated form/login checks can miss.
  test('submitted contact message appears in the admin Messages page @regression', async ({ page }) => {
    const homePage = new HomePage(page);
    const loginPage = new AdminLoginPage(page);
    const messagesPage = new MessagesPage(page);

    const uniqueSubject = `E2E Message ${Date.now()}`;
    const uniqueName = `QA User ${Date.now()}`;

    await homePage.open();
    await homePage.submitContactForm({
      ...validContact,
      name: uniqueName,
      email: `message.${Date.now()}@example.com`,
      subject: uniqueSubject
    });

    await homePage.expectSubmissionSuccess();

    await loginPage.open();
    await loginPage.login();
    await loginPage.expectLoggedIn();

    await messagesPage.open();

    await expect.poll(
      async () => {
        return await page.getByText(uniqueSubject, { exact: true }).count();
      },
      { timeout: 10_000 }
    ).toBeGreaterThan(0);

    await messagesPage.expectMessage(uniqueSubject, uniqueName);
  });
});
