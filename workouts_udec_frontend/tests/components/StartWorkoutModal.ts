import { type Locator, type Page } from "@playwright/test";

export class StartWorkoutModal {
  readonly page: Page;
  readonly modal: Locator;
  readonly workoutNameInput: Locator;
  readonly blankWorkoutRadio: Locator;
  readonly templateRadios: Locator;
  readonly startWorkoutButton: Locator;
  readonly cancelButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.modal = page.locator("div.fixed.inset-0.bg-black.bg-opacity-50");
    this.workoutNameInput = page.locator("input#workoutName");
    this.blankWorkoutRadio = page.locator("input[type=\"radio\"][name=\"template\"]").first();
    this.templateRadios = page.locator("input[type=\"radio\"][name=\"template\"]");
    this.startWorkoutButton = page.getByRole("button", { name: /Start Workout/i });
    this.cancelButton = page.getByRole("button", { name: /Cancel/i });
    this.errorMessage = page.locator(".bg-red-50");
  }

  async waitForModal() {
    await this.modal.waitFor({ state: "visible" });
  }

  async fillWorkoutName(name: string) {
    await this.workoutNameInput.fill(name);
  }

  async selectBlankWorkout() {
    await this.blankWorkoutRadio.check();
  }

  async selectTemplateByIndex(index: number) {
    await this.templateRadios.nth(index).check();
  }

  async clickStartWorkout() {
    await this.startWorkoutButton.click();
  }

  async clickCancel() {
    await this.cancelButton.click();
  }

  async startBlankWorkout(workoutName?: string) {
    await this.waitForModal();
    if (workoutName) {
      await this.fillWorkoutName(workoutName);
    }
    await this.selectBlankWorkout();
    await this.clickStartWorkout();
  }
}
