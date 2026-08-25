import { expect, Locator, Page } from '@playwright/test';

export interface ContactData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  description: string;
}

export class HomePage {
  private readonly nameInput: Locator;
  private readonly emailInput: Locator;
  private readonly phoneInput: Locator;
  private readonly subjectInput: Locator;
  private readonly descriptionInput: Locator;
  private readonly submitButton: Locator;
  private readonly successMessage: Locator;

  constructor(private readonly page: Page) {
    this.nameInput = page.getByRole('textbox', { name: 'Name' });
    this.emailInput = page.getByRole('textbox', { name: 'Email' });
    this.phoneInput = page.getByRole('textbox', { name: 'Phone' });
    this.subjectInput = page.getByRole('textbox', { name: 'Subject' });
    this.descriptionInput = page.getByRole('textbox').filter({ hasNotText: /.+/ }).last();
    this.submitButton = page.getByRole('button', { name: 'Submit' });
    this.successMessage = page.getByText(/Thanks for getting in touch/i);
  }

  async open(): Promise<void> {
    await this.page.goto('/');
    await this.dismissIntroIfPresent();
    await expect(this.submitButton).toBeVisible();
  }

  async dismissIntroIfPresent(): Promise<void> {
    const hackButton = this.page.getByRole('button', { name: /Let me hack!/i });
    if (await hackButton.isVisible({ timeout: 1500 }).catch(() => false)) {
      await hackButton.click();
    }
  }

  async fillContactForm(data: ContactData): Promise<void> {
    await this.nameInput.fill(data.name);
    await this.emailInput.fill(data.email);
    await this.phoneInput.fill(data.phone);
    await this.subjectInput.fill(data.subject);
    await this.descriptionInput.fill(data.description);
  }

  async submitContactForm(data: ContactData): Promise<void> {
    await this.fillContactForm(data);
    await this.submitButton.click();
  }

  async expectSubmissionSuccess(): Promise<void> {
    await expect(this.successMessage).toBeVisible();
  }

  async expectSubmissionNotSuccessful(): Promise<void> {
    await expect(this.successMessage).not.toBeVisible();
  }

  async expectNameValue(value: string): Promise<void> {
    await expect(this.nameInput).toHaveValue(value);
  }
}
