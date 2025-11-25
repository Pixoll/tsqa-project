import { Page, Locator } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;
  readonly header: Locator;
  
  readonly activeWorkoutBanner: Locator;
  readonly continueWorkoutButton: Locator;
  readonly activeWorkoutName: Locator;
  readonly activeWorkoutExercisesCount: Locator;
  
  readonly startWorkoutButton: Locator;
  readonly viewProfileButton: Locator;
  readonly adminPanelButton: Locator;
  
  readonly totalWorkoutsStat: Locator;
  readonly thisWeekWorkoutsStat: Locator;
  readonly totalExercisesStat: Locator;
  
  readonly recentWorkoutItems: Locator;
  readonly viewAllWorkoutsButton: Locator;
  
  readonly startWorkoutModal: Locator;
  readonly workoutNameInput: Locator;
  readonly startWorkoutModalStartButton: Locator;
  readonly startWorkoutModalCancelButton: Locator;
  readonly workoutTemplateRadios: Locator;
  
  readonly errorMessage: Locator;
  
  constructor(page: Page) {
    this.page = page;
    
    this.header = page.locator('h1.text-3xl');
    
    this.activeWorkoutBanner = page.locator('div.bg-gradient-to-r');
    this.activeWorkoutName = this.activeWorkoutBanner.locator('h2');
    this.activeWorkoutExercisesCount = this.activeWorkoutBanner.locator('p:has-text("exercises added")');
    this.continueWorkoutButton = this.activeWorkoutBanner.getByRole('button', { name: /continue workout/i });
    
    this.startWorkoutButton = page.getByRole('button', { name: /start new workout|start your first workout/i });
    this.viewProfileButton = page.getByRole('button', { name: /view profile/i });
    this.adminPanelButton = page.getByRole('button', { name: /admin panel/i });
    
    this.totalWorkoutsStat = page.locator('div.text-indigo-600').first();
    this.thisWeekWorkoutsStat = page.locator('div.text-green-600').first();
    this.totalExercisesStat = page.locator('div.text-purple-600').first();
    
    this.recentWorkoutItems = page.locator('div.border.border-gray-200.rounded-lg.p-4');
    this.viewAllWorkoutsButton = page.getByRole('button', { name: /view all/i });
    
    this.startWorkoutModal = page.locator('div.fixed.inset-0.bg-black');
    this.workoutNameInput = page.locator('input#workoutName');
    this.startWorkoutModalStartButton = page.getByRole('button', { name: /start workout/i });
    this.startWorkoutModalCancelButton = page.getByRole('button', { name: /cancel/i });
    this.workoutTemplateRadios = page.locator('input[type="radio"][name="template"]');
    
    this.errorMessage = page.locator('.bg-red-50');
  }
  
  async goto() {
    await this.page.goto('/dashboard');
  }
  
  async openStartWorkoutModal() {
    await this.startWorkoutButton.click();
    await this.startWorkoutModal.waitFor({ state: 'visible' });
  }
  
  async startNewWorkout({ name, templateId }: { name?: string; templateId?: number } = {}) {
    await this.openStartWorkoutModal();
    if (name) {
      await this.workoutNameInput.fill(name);
    }
    if (typeof templateId === "number") {
      const radio = this.workoutTemplateRadios.filter({ has: this.page.locator(`[value="${templateId}"]`) });
      await radio.check();
    }
    await this.startWorkoutModalStartButton.click();
    await this.startWorkoutModal.waitFor({ state: 'hidden' });
  }
  
  async cancelStartWorkout() {
    await this.startWorkoutModalCancelButton.click();
    await this.startWorkoutModal.waitFor({ state: 'hidden' });
  }
  
  async continueWorkout() {
    await this.continueWorkoutButton.click();
    await this.page.waitForURL('**/workout');
  }
  
  async viewProfile() {
    await this.viewProfileButton.click();
    await this.page.waitForURL('**/profile');
  }
  
  async openAdminPanel() {
    await this.adminPanelButton.click();
    await this.page.waitForURL('**/admin');
  }
  
  async checkStats() {
    const total = await this.totalWorkoutsStat.textContent();
    const week = await this.thisWeekWorkoutsStat.textContent();
    const exers = await this.totalExercisesStat.textContent();
    return { total, week, exers };
  }
  
  async getRecentWorkouts() {
    return await this.recentWorkoutItems.allTextContents();
  }
  
  async getErrorMessage() {
    if (await this.errorMessage.isVisible()) {
      return await this.errorMessage.textContent();
    }
    return null;
  }
}
