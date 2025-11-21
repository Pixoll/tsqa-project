import { Page, Locator } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;
  readonly welcomeHeading: Locator;
  readonly startWorkoutButton: Locator;
  readonly viewProfileButton: Locator;
  readonly adminPanelButton: Locator;
  readonly totalWorkoutsStat: Locator;
  readonly thisWeekWorkoutsStat: Locator;
  readonly totalExercisesStat: Locator;
  readonly continueWorkoutButton: Locator;
  
  constructor(page: Page) {
    this.page = page;
    this.welcomeHeading = page.locator('h1', { hasText: /Welcome back/i });
    this.startWorkoutButton = page.getByRole('button', { name: /Start New Workout/i });
    this.viewProfileButton = page.getByRole('button', { name: /View Profile/i });
    this.adminPanelButton = page.getByRole('button', { name: /Admin Panel/i });
    this.continueWorkoutButton = page.getByRole('button', { name: /Continue Workout/i });
    this.totalWorkoutsStat = page.locator('div.text-3xl.font-bold.text-indigo-600');
    this.thisWeekWorkoutsStat = page.locator('div.text-3xl.font-bold.text-green-600');
    this.totalExercisesStat = page.locator('div.text-3xl.font-bold.text-purple-600');
  }
  
  async goto() {
    await this.page.goto('http://localhost:5173/login/dashboard');
    await this.welcomeHeading.waitFor({ state: 'visible' });
  }
  
  async clickStartNewWorkout() {
    await this.startWorkoutButton.click();
  }
  
  async isWelcomeVisible(): Promise<boolean> {
    return await this.welcomeHeading.isVisible();
  }
}
