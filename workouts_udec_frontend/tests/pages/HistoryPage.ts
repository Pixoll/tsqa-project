import { type Locator, type Page } from "@playwright/test";

export class HistoryPage {
  readonly page: Page;

  readonly header: Locator;

  readonly errorMessage: Locator;
  readonly loadingSpinner: Locator;

  readonly searchInput: Locator;
  readonly dateFilterSelect: Locator;
  readonly sortBySelect: Locator;
  readonly refreshButton: Locator;

  readonly workoutListItems: Locator;
  readonly noWorkoutsMessage: Locator;

  readonly workoutModal: Locator;
  readonly closeModalButton: Locator;
  readonly workoutModalName: Locator;
  readonly workoutModalDate: Locator;
  readonly workoutModalDuration: Locator;
  readonly workoutModalNotes: Locator;
  readonly workoutModalExerciseTitle: Locator;
  readonly workoutModalExercises: Locator;
  readonly workoutModalSetsTable: Locator;

  constructor(page: Page) {
    this.page = page;

    this.header = page.locator("h1", { hasText: "Workout History" });

    this.errorMessage = page.locator(".bg-red-50");
    this.loadingSpinner = page.locator(".animate-spin");

    this.searchInput = page.locator("input#search");
    this.dateFilterSelect = page.locator("select#dateFilter");
    this.sortBySelect = page.locator("select#sortBy");
    this.refreshButton = page.getByRole("button", { name: /refresh/i });

    this.workoutListItems = page.locator("div.divide-y button");

    this.noWorkoutsMessage = page.locator("h3", { hasText: /no workouts/i });

    this.workoutModal = page.locator("div.fixed.inset-0.bg-black");
    this.closeModalButton = this.workoutModal.locator("button:has(svg)");
    this.workoutModalName = this.workoutModal.locator("h3.text-xl");
    this.workoutModalDate = this.workoutModal.locator("p.text-sm").nth(0);
    this.workoutModalDuration = this.workoutModal.locator("p.text-sm").nth(0); // Si fecha y duración en la misma
                                                                               // línea, puedes ajustar con
                                                                               // .textContent()
    this.workoutModalNotes = this.workoutModal.locator("p.bg-gray-50");
    this.workoutModalExerciseTitle = this.workoutModal.locator("h4", { hasText: /exercises/i });
    this.workoutModalExercises = this.workoutModal.locator("div.border.border-gray-200.rounded-lg.p-4");
    this.workoutModalSetsTable = this.workoutModal.locator("table.min-w-full");
  }

  async goto() {
    await this.page.goto("/history");
  }

  async searchWorkout(term: string) {
    await this.searchInput.fill(term);
  }

  async filterByDate(period: string) {
    await this.dateFilterSelect.selectOption(period);
  }

  async sortBy(option: string) {
    await this.sortBySelect.selectOption(option);
  }

  async refreshWorkouts() {
    await this.refreshButton.click();
  }

  async openWorkoutDetailsByIndex(index: number) {
    await this.workoutListItems.nth(index).click();
    await this.workoutModal.waitFor({ state: "visible" });
  }

  async closeWorkoutModal() {
    await this.closeModalButton.click();
    await this.workoutModal.waitFor({ state: "hidden" });
  }

  async getWorkoutDetails() {
    const name = await this.workoutModalName.textContent();
    const detailsText = await this.workoutModalDate.textContent();
    const notes = await this.workoutModalNotes.textContent();
    return { name, detailsText, notes };
  }
}
