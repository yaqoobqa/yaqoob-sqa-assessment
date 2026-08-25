import { expect, Page } from '@playwright/test';

export class MessagesPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.getByRole('link', { name: /Messages/i }).click();
    await expect(this.page).toHaveURL(/admin\/message/i);
  }

  async expectMessage(subject: string, name: string): Promise<void> {
    await expect(
      this.page.getByText(subject, { exact: true })
    ).toBeVisible();

    await expect(
      this.page.getByText(name, { exact: true })
    ).toBeVisible();
  }
}
