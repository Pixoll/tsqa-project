import { expect, type Locator, type Page } from "@playwright/test";

export class WorkoutsPage {
  readonly page: Page;
  readonly headerTitle: Locator;
  readonly quickStartCard: Locator;
  readonly startEmptyWorkoutButton: Locator;
  readonly viewHistoryButton: Locator;
  readonly templatesSectionTitle: Locator;
  readonly templateCards: Locator;
  readonly templateCardByName: (name: string) => Locator;
  readonly continueWorkoutButton: Locator;
  readonly activeWorkoutBanner: Locator;
  readonly errorMessage: Locator;
  readonly previewButtons: Locator;
  readonly startButtons: Locator;

  readonly templatePreviewModal: Locator;
  readonly templatePreviewTitle: Locator;
  readonly templatePreviewCloseButton: Locator;
  readonly templatePreviewStartThisWorkoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.headerTitle = page.getByRole("heading", { name: "Workouts" });
    this.quickStartCard = page.getByRole("heading", { name: "Quick Start" }).locator("..").locator("..");
    this.startEmptyWorkoutButton = page.getByRole("button", { name: /Start Empty Workout/i });
    this.viewHistoryButton = page.getByRole("button", { name: /View Workout History/i });
    this.templatesSectionTitle = page.getByRole("heading", { name: /Workout Templates/i });
    this.templateCards = page.locator("div.border.border-gray-200.rounded-lg.p-6");
    this.templateCardByName = (name: string) =>
      this.templateCards.filter({ hasText: name });
    this.continueWorkoutButton = page.getByRole("button", { name: /Continue Workout/i });
    this.activeWorkoutBanner = page.getByText("Workout in Progress").locator("..").locator("..");
    this.errorMessage = page.locator(".bg-red-50");

    this.previewButtons = page.getByRole("button", { name: /^Preview$/i });
    this.startButtons = page.getByRole("button", { name: /^Start$/i });

    this.templatePreviewModal = page.locator("div.bg-white.rounded-lg.p-6.max-w-2xl");
    this.templatePreviewTitle = this.templatePreviewModal.getByRole("heading");
    this.templatePreviewCloseButton = this.templatePreviewModal.getByRole("button", { name: /Close/i });
    this.templatePreviewStartThisWorkoutButton =
      this.templatePreviewModal.getByRole("button", { name: /Start This Workout/i });
  }

  async goto() {
    await this.page.goto("/workouts");
    await expect(this.headerTitle).toBeVisible();
  }

  async isWorkoutActive(): Promise<boolean> {
    return await this.viewHistoryButton.isVisible();
  }

  async continueWorkout() {
    await this.continueWorkoutButton.click();
  }

  async openStartEmptyWorkout() {
    await this.startEmptyWorkoutButton.click();
  }

  async openHistory() {
    await this.viewHistoryButton.click();
  }

  async openTemplatePreviewByName(name: string) {
    const card = this.templateCardByName(name);
    await expect(card).toBeVisible();
    await card.getByRole("button", { name: /^Preview$/i }).click();
    await expect(this.templatePreviewModal).toBeVisible();
  }

  async startTemplateByName(name: string) {
    const card = this.templateCardByName(name);
    await expect(card).toBeVisible();
    await card.getByRole("button", { name: /^Start$/i }).click();
  }

  async expectTemplateVisible(name: string) {
    await expect(this.templateCardByName(name)).toBeVisible();
  }

  async expectNoTemplatesMessage() {
    await expect(this.page.getByText("No templates available")).toBeVisible();
  }

}
