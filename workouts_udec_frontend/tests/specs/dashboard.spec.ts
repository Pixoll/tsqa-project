import { expect, test } from "@playwright/test";
import { StartWorkoutModal } from "../components/StartWorkoutModal";
import { DashboardPage } from "../pages/DashboardPage";
import { LoginPage } from "../pages/LoginPage";

test.describe("User Dashboard", () => {
  let dashboardPage: DashboardPage;
  let startWorkoutModal: StartWorkoutModal;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.fillForm({
      email: "usuario@test.com",
      password: "securePassword",
    });
    await loginPage.submit();
    await page.waitForURL(/.*dashboard/);

    dashboardPage = new DashboardPage(page);
    startWorkoutModal = new StartWorkoutModal(page);
  });

  test("open and cancel the new workout modal", async ({ page }) => {
    await dashboardPage.startWorkoutButton.click();
    await startWorkoutModal.waitForModal();
    await startWorkoutModal.clickCancel();
    await expect(startWorkoutModal.modal).toBeHidden();
    await expect(page).toHaveURL(/.*dashboard/);
  });

  test("the \"View Profile\" button redirects to /profile", async ({ page }) => {
    await dashboardPage.viewProfileButton.click();
    await expect(page).toHaveURL(/.*\/profile/);
  });

  test("admin panel is NOT displayed to normal user", async () => {
    await expect(dashboardPage.adminPanelButton).toBeHidden();
  });
});

test.describe("Admin Dashboard", () => {
  let dashboardPage: DashboardPage;
  let startWorkoutModal: StartWorkoutModal;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.fillForm({
      email: "admin@example.com",
      password: "admin123",
    });
    await loginPage.submit();
    await page.waitForURL(/.*dashboard/);

    dashboardPage = new DashboardPage(page);
    startWorkoutModal = new StartWorkoutModal(page);
  });

  test("open and cancel the new workout modal", async ({ page }) => {
    await dashboardPage.startWorkoutButton.click();
    await startWorkoutModal.waitForModal();
    await startWorkoutModal.clickCancel();
    await expect(startWorkoutModal.modal).toBeHidden();
    await expect(page).toHaveURL(/.*dashboard/);
  });

  test("the \"View Profile\" button redirects to /profile", async ({ page }) => {
    await dashboardPage.viewProfileButton.click();
    await expect(page).toHaveURL(/.*\/profile/);
  });

  test("the admin panel IS displayed for admins", async () => {
    await expect(dashboardPage.adminPanelButton).toBeVisible();
  });

  test("the \"Admin Panel\" button redirects to /admin", async ({ page }) => {
    await dashboardPage.adminPanelButton.click();
    await expect(page).toHaveURL(/.*\/admin/);
  });
});
