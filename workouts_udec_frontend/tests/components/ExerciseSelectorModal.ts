// components/ExerciseSelectorModal.ts
import { Page, Locator, expect } from '@playwright/test';

export class ExerciseSelectorModal {
  readonly page: Page;
  readonly overlay: Locator;
  readonly modal: Locator;
  readonly title: Locator;
  readonly closeButton: Locator;
  
  readonly searchInput: Locator;
  readonly typeSelect: Locator;
  readonly muscleGroupSelect: Locator;
  
  readonly exerciseCards: Locator;
  readonly noExercisesMessage: Locator;
  
  constructor(page: Page) {
    this.page = page;
    this.overlay = page.locator('div.fixed.inset-0.bg-black.bg-opacity-50');
    this.modal = page.locator('div.bg-white.rounded-lg.p-6.max-w-4xl');
    this.title = this.modal.getByRole('heading', { name: /Add Exercise to Workout/i });
    this.closeButton = this.modal.getByRole('button').filter({ has: page.locator('svg') });
    
    this.searchInput = this.modal.locator('input#search');
    this.typeSelect = this.modal.locator('select#exerciseType');
    this.muscleGroupSelect = this.modal.locator('select#muscleGroup');
    
    this.exerciseCards = this.modal.locator('div.p-4.border.rounded-lg');
    this.noExercisesMessage = this.modal.getByText('No exercises found');
  }
  
  async waitForOpen() {
    await this.overlay.waitFor({ state: 'visible' });
    await expect(this.title).toBeVisible();
  }
  
  async close() {
    await this.closeButton.click();
    await this.overlay.waitFor({ state: 'hidden' });
  }
  
  async search(term: string) {
    await this.searchInput.fill(term);
  }
  
  async filterByType(value: '' | 'WEIGHT_BASED' | 'TIME_BASED') {
    await this.typeSelect.selectOption(value);
  }
  
  async filterByMuscleGroup(group: string | '') {
    await this.muscleGroupSelect.selectOption(group);
  }
  
  async addExerciseByName(name: string) {
    const card = this.exerciseCards.filter({ hasText: name });
    await expect(card).toBeVisible();
    const addButton = card.getByRole('button', { name: /^Add$/i });
    await addButton.click();
  }
  
  async expectExercisePresent(name: string) {
    await expect(this.exerciseCards.filter({ hasText: name })).toBeVisible();
  }
  
  async expectExerciseAbsent(name: string) {
    await expect(this.exerciseCards.filter({ hasText: name })).toHaveCount(0);
  }
}
