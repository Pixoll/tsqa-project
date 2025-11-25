import { Page, Locator } from '@playwright/test';

export class AdminPage {
  readonly page: Page;
  readonly usersTab: Locator;
  readonly exercisesTab: Locator;
  readonly templatesTab: Locator;
  
  constructor(page: Page) {
    this.page = page;
    this.usersTab = page.getByRole('button', { name: /user management/i });
    this.exercisesTab = page.getByRole('button', { name: /exercise management/i });
    this.templatesTab = page.getByRole('button', { name: /workout templates/i });
  }
  
  async goto() {
    await this.page.goto('http://localhost:5173/admin');
  }
  
  async goToUsers() {
    await this.usersTab.click();
  }
  
  async goToExercises() {
    await this.exercisesTab.click();
  }
  
  async goToTemplates() {
    await this.templatesTab.click();
  }
}
