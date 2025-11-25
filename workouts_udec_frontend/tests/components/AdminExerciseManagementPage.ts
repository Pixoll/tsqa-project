import { Page, Locator, expect } from '@playwright/test';

export class AdminExerciseManagementPage {
  readonly page: Page;
  readonly addExerciseButton: Locator;
  readonly exerciseTableRows: Locator;
  readonly editButtons: Locator;
  readonly deleteButtons: Locator;
  readonly successMessage: Locator;
  readonly errorMessage: Locator;
  
  readonly searchInput: Locator;
  readonly typeSelect: Locator;
  readonly muscleSelect: Locator;
  readonly equipmentSelect: Locator;
  readonly statusSelect: Locator;
  readonly clearFiltersButton: Locator;
  
  
  constructor(page: Page) {
    this.page = page;
    this.addExerciseButton = page.getByRole('button', { name: /add exercise/i });
    this.exerciseTableRows = page.locator('table tbody tr');
    this.editButtons = page.getByRole('button', { name: /^edit$/i });
    this.deleteButtons = page.getByRole('button', { name: /^delete$/i });
    this.successMessage = page.locator('.bg-green-50');
    this.errorMessage = page.locator('.bg-red-50');
    
    this.searchInput = page.locator('input[placeholder="Search exercises..."]');
    this.typeSelect = page.locator('select').filter({ hasText: /All Types|Weight-Based|Time-Based/ });
    this.muscleSelect = page.locator('select').filter({ hasText: 'All Muscles' });
    this.equipmentSelect = page.locator('select').filter({ hasText: 'All Equipment' });
    this.statusSelect = page.locator('select').filter({ hasText: /All Status|Active|Inactive/ });
    this.clearFiltersButton = page.getByRole('button', { name: /clear/i });
  }
  
  async openAddExerciseModal() {
    await this.addExerciseButton.click();
  }
  
  async openEditExerciseModalByName(name: string) {
    const row = this.exerciseTableRows.filter({ hasText: name });
    const editBtn = row.locator('button', { hasText: /^edit$/i });
    await editBtn.click();
  }
  
  async deleteExerciseByName(name: string) {
    const row = this.exerciseTableRows.filter({ hasText: name });
    const deleteBtn = row.locator('button', { hasText: /^delete$/i });
    await deleteBtn.click();
    const confirmBtn = row.locator('button', { hasText: /^confirm$/i });
    await confirmBtn.click();
  }
  
  async expectExerciseNotInList(name: string) {
    const row = this.exerciseTableRows.filter({ hasText: name });
    await expect(row).toHaveCount(0);
  }
  
  async expectExerciseInList(name: string) {
    const row = this.exerciseTableRows.filter({ hasText: name });
    await expect(row).toBeVisible();
  }
  
  async searchUser(term: string) {
    await this.searchInput.fill(term);
  }
  
  async filterByType(status: 'Weight-Based' | 'Time-Based' | '') {
    await this.typeSelect.selectOption(status);
  }
  
  async filterByMuscle(muscle: string) {
    await this.muscleSelect.waitFor({ state: 'visible' });
    await this.muscleSelect.selectOption({ label: muscle });
  }
  
  async filterByEquipment(equipment: string) {
    await this.equipmentSelect.waitFor({ state: 'visible' });
    await this.equipmentSelect.selectOption({ label: equipment });
  }
  
  async filterByStatus(status: 'active' | 'inactive' | '') {
    await this.statusSelect.selectOption(status);
  }
  
}
