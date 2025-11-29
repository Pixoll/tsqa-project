import { expect, type Locator, type Page } from "@playwright/test";

export class AdminTemplateManagementPage {
  readonly page: Page;
  readonly createTemplateButton: Locator;
  readonly templateCards: Locator;
  readonly successMessage: Locator;
  readonly errorMessage: Locator;
  readonly searchInput: Locator;

  readonly modal: Locator;
  readonly nameInput: Locator;
  readonly descriptionInput: Locator;
  readonly publicRadio: Locator;
  readonly privateRadio: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.createTemplateButton = page.getByRole("button", { name: /create template|create first template/i });
    this.templateCards = page.locator("div.bg-white.shadow.rounded-lg.p-6");
    this.successMessage = page.locator(".bg-green-50");
    this.errorMessage = page.locator(".bg-red-50");
    this.searchInput = page.locator("input[placeholder=\"Search templates...\"]");

    this.modal = page.locator("div.bg-white.rounded-lg.p-6.max-w-4xl");
    this.nameInput = this.modal.getByLabel("Template Name *");
    this.descriptionInput = this.modal.getByLabel("Description");
    this.publicRadio = this.modal.getByLabel("Public");
    this.privateRadio = this.modal.getByLabel("Private");
    this.saveButton = this.modal.getByRole("button", { name: /create template|Update Template/i });
    this.cancelButton = this.modal.getByRole("button", { name: /cancel/i });
  }

  async openCreateTemplateModal() {
    await this.createTemplateButton.click();
    await expect(this.modal).toBeVisible();
  }

  async createTemplate({ name, description = "", is_public = false }: {
    name: string;
    description?: string;
    is_public?: boolean
  }) {
    await this.openCreateTemplateModal();
    await this.nameInput.fill(name);
    if (description) await this.descriptionInput.fill(description);
    if (is_public) {
      await this.publicRadio.check();
    } else {
      await this.privateRadio.check();
    }
    await this.saveButton.click();
    await expect(this.modal).toBeHidden();
  }

  async openEditTemplateModalByName(name: string) {
    const card = this.templateCards.filter({ hasText: name });
    await card.getByTitle("Edit template").click();
  }

  async editTemplate({ oldName, newName, description, is_public }: {
    oldName: string;
    newName?: string;
    description?: string;
    is_public?: boolean
  }) {
    await this.openEditTemplateModalByName(oldName);
    if (newName) await this.nameInput.fill(newName);
    if (description !== undefined) await this.descriptionInput.fill(description);
    if (is_public !== undefined) {
      if (is_public) await this.publicRadio.check();
      else await this.privateRadio.check();
    }
    await this.saveButton.click();
    await expect(this.modal).toBeHidden();
  }

  async deleteTemplateByName(name: string) {
    const card = this.templateCards.filter({ hasText: name });

    this.page.once("dialog", dialog => dialog.accept());
    await card.getByTitle("Delete template").click();
  }

  async searchTemplate(term: string) {
    await this.searchInput.fill(term);
  }

  async expectTemplateInList(name: string) {
    const card = this.templateCards.filter({ hasText: name });
    await expect(card).toBeVisible();
  }

  async expectTemplateNotInList(name: string) {
    const card = this.templateCards.filter({ hasText: name });
    await expect(card).toHaveCount(0);
  }
}
