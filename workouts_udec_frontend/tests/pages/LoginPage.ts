import { type Locator, type Page } from "@playwright/test";

export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;
  readonly registerButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.locator("input[name=\"email\"]");
    this.passwordInput = page.locator("input[name=\"password\"]");
    this.submitButton = page.getByRole("button", { name: /sign in/i });
    this.errorMessage = page.locator(".bg-red-50");
    this.registerButton = page.getByRole("link", { name: /create a new account/i });

  }

  async goto() {
    await this.page.goto("http://localhost:5173/login");
  }

  async fillForm({ email, password }: { email: string; password: string }) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
  }

  async submit() {
    await this.submitButton.click();
  }

  async createAccount() {
    await this.registerButton.click();
  }

  async loginUser(data: { email: string; password: string }) {
    await this.goto();
    await this.fillForm(data);
    await this.submit();
  }
}
