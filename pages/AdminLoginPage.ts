import { expect, Locator, Page } from '@playwright/test';

export class AdminLoginPage {
  private readonly usernameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;

  constructor(private readonly page: Page) {
    this.usernameInput = page.getByRole('textbox', { name: 'Username' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password' });
    this.loginButton = page.getByRole('button', { name: 'Login' });
  }

  async open(): Promise<void> {
    await this.page.goto('/admin');
    await expect(this.usernameInput).toBeVisible();
  }

  async login(
    username = process.env.ADMIN_USERNAME || 'admin',
    password = process.env.ADMIN_PASSWORD || 'password'
  ): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async expectLoggedIn(): Promise<void> {
    await expect(
      this.page.getByRole('link', { name: /Messages/i })
    ).toBeVisible();
  }
}
