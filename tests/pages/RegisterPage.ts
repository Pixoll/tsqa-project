import { Page, Locator } from '@playwright/test';

export class RegisterPage {
    readonly page: Page;
    readonly usernameInput: Locator;
    readonly emailInput: Locator;
    readonly passwordInput: Locator;
    readonly confirmPasswordInput: Locator;
    readonly fullNameInput: Locator;
    readonly submitButton: Locator;
    readonly errorMessage: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;
        this.usernameInput = page.locator('input[name="username"]');
        this.emailInput = page.locator('input[name="email"]');
        this.passwordInput = page.locator('input[name="password"]');
        this.confirmPasswordInput = page.locator('input[name="confirmPassword"]');
        this.fullNameInput = page.locator('input[name="full_name"]');
        this.submitButton = page.getByRole('button', { name: /create account/i });
        this.errorMessage = page.locator('.bg-red-50');
        this.successMessage = page.locator('.bg-green-50');
    }

    async goto() {
        await this.page.goto('http://localhost:5173/register');
    }

    async fillForm({ username, email, password, confirmPassword, full_name }:
                       { username: string; email: string; password: string; confirmPassword: string; full_name?: string }) {
        await this.fullNameInput.fill(full_name ?? '');
        await this.usernameInput.fill(username);
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.confirmPasswordInput.fill(confirmPassword);
    }

    async submit() {
        await this.submitButton.click();
    }

    async registerUser(data: { username: string; email: string; password: string; confirmPassword: string; full_name?: string }) {
        await this.goto();
        await this.fillForm(data);
        await this.submit();
    }
}
