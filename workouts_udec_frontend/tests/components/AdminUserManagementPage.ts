import { Page, Locator, expect } from '@playwright/test';

export class AdminUserManagementPage {
  readonly page: Page;
  readonly addButton: Locator;
  readonly userTableRows: Locator;
  readonly editButtons: Locator;
  readonly deleteButtons: Locator;
  readonly successMessage: Locator;
  readonly errorMessage: Locator;
  
  readonly searchInput: Locator;
  readonly statusSelect: Locator;
  readonly roleSelect: Locator;
  readonly clearFiltersButton: Locator;
  
  constructor(page: Page) {
    this.page = page;
    this.addButton = page.getByRole('button', { name: /add user/i });
    this.userTableRows = page.locator('table tbody tr');
    this.editButtons = page.getByRole('button', { name: /^edit$/i });
    this.deleteButtons = page.getByRole('button', { name: /^delete$/i });
    this.successMessage = page.locator('.bg-green-50');
    this.errorMessage = page.locator('.bg-red-50');
    
    this.searchInput = page.locator('input[placeholder="Search users by name, username, or email..."]');
    this.statusSelect = page.locator('select').filter({ hasText: /All Status|Active|Inactive/ });
    this.roleSelect = page.locator('select').filter({ hasText: /All Roles|Admin|User/ });
    this.clearFiltersButton = page.getByRole('button', { name: /clear/i });
  }
  
  async openAddUserModal() {
    await this.addButton.click();
  }
  
  async openEditUserModalByName(username: string) {
    const row = this.userTableRows.filter({ hasText: username });
    const editBtn = row.locator('button', { hasText: /^edit$/i });
    await editBtn.click();
  }
  
  async deleteUserByName(username: string) {
    const row = this.userTableRows.filter({ hasText: username });
    const deleteBtn = row.locator('button', { hasText: /^delete$/i });
    await deleteBtn.click();
    const confirmBtn = row.locator('button', { hasText: /^confirm$/i });
    await confirmBtn.click();
  }
  
  async expectUserInList(username: string) {
    const row = this.userTableRows.filter({ hasText: username });
    await expect(row).toBeVisible();
  }
  
  async expectUserNotInList(username: string) {
    const row = this.userTableRows.filter({ hasText: username });
    await expect(row).toHaveCount(0);
  }
  
  async searchUser(term: string) {
    await this.searchInput.fill(term);
  }
  
  async filterByStatus(status: 'active' | 'inactive' | '') {
    await this.statusSelect.selectOption(status);
  }
  
  async filterByRole(role: 'admin' | 'user' | '') {
    await this.roleSelect.selectOption(role);
  }
  
  async clearFilters() {
    await this.clearFiltersButton.click();
  }
}
