import { Page, Locator } from '@playwright/test';

export class LayoutNavbar {
  readonly page: Page;
  readonly appTitle: Locator;
  readonly dashboardLink: Locator;
  readonly profileLink: Locator;
  readonly workoutsLink: Locator;
  readonly historyLink: Locator;
  readonly adminLink: Locator;
  readonly logoutButton: Locator;
  
  constructor(page: Page) {
    this.page = page;
    
    // Texto titulo
    this.appTitle = page.locator('h1', { hasText: /Workout Tracker/i });
    
    // Urls de navegación
    this.dashboardLink = page.getByRole('link', { name: /Dashboard/i });
    this.profileLink = page.getByRole('link', { name: /Profile/i });
    this.workoutsLink = page.getByRole('link', { name: /Workouts/i });
    this.historyLink = page.getByRole('link', { name: /History/i });
    this.adminLink = page.getByRole('link', { name: /Admin/i });
    this.logoutButton = page.getByRole('button', { name: /Logout/i });
  }
  
  // Métodos de navegación
  async goToDashboard() {
    await this.dashboardLink.click();
    await this.page.waitForURL(/.*dashboard/);
  }
  
  async goToProfile() {
    await this.profileLink.click();
    await this.page.waitForURL(/.*profile/);
  }
  
  async goToWorkouts() {
    await this.workoutsLink.click();
    await this.page.waitForURL(/.*workouts/);
  }
  
  async goToHistory() {
    await this.historyLink.click();
    await this.page.waitForURL(/.*history/);
  }
  
  async goToAdmin() {
    await this.adminLink.click();
    await this.page.waitForURL(/.*admin/);
  }
  
  async logout() {
    await this.logoutButton.click();
    await this.page.waitForURL(/.*login/);
  }
  
  async isAdminLinkVisible(): Promise<boolean> {
    return await this.adminLink.isVisible();
  }
}
