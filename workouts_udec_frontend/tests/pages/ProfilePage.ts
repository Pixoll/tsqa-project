import { Page, Locator } from '@playwright/test';

export class ProfilePage {
  readonly page: Page;
  readonly formHeader: Locator;
  readonly changePasswordSection: Locator;
  
  readonly usernameInput: Locator;
  readonly emailInput: Locator;
  readonly fullNameInput: Locator;
  
  readonly currentPasswordInput: Locator;
  readonly newPasswordInput: Locator;
  readonly confirmPasswordInput: Locator;
  
  readonly errorMessage: Locator;
  readonly successMessage: Locator;
  readonly updateButton: Locator;
  
  constructor(page: Page) {
    this.page = page;
    
    this.formHeader = page.locator('h2', { hasText: 'Profile Settings' });
    this.changePasswordSection = page.locator('h3', { hasText: 'Change Password' });
    
    this.usernameInput = page.locator('input[name="username"]');
    this.emailInput = page.locator('input[name="email"]');
    this.fullNameInput = page.locator('input[name="full_name"]');
    
    this.currentPasswordInput = page.locator('input[name="currentPassword"]');
    this.newPasswordInput = page.locator('input[name="newPassword"]');
    this.confirmPasswordInput = page.locator('input[name="confirmPassword"]');
    
    this.errorMessage = page.locator('.bg-red-50');
    this.successMessage = page.locator('.bg-green-50');
    this.updateButton = page.getByRole('button', { name: /update profile/i });
  }
  
  async goto() {
    await this.page.goto('http://localhost:5173/profile');
  }
  
  async updateProfile({
                        username,
                        email,
                        full_name,
                      }: { username?: string; email?: string; full_name?: string }) {
    if (username !== undefined) await this.usernameInput.fill(username);
    if (email !== undefined) await this.emailInput.fill(email);
    if (full_name !== undefined) await this.fullNameInput.fill(full_name);
    await this.updateButton.click();
  }
  
  async changePassword({
                         currentPassword,
                         newPassword,
                         confirmPassword,
                       }: { currentPassword: string; newPassword: string; confirmPassword: string }) {
    await this.currentPasswordInput.fill(currentPassword);
    await this.newPasswordInput.fill(newPassword);
    await this.confirmPasswordInput.fill(confirmPassword);
    await this.updateButton.click();
  }
}
