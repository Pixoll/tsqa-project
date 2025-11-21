import { test, expect } from '@playwright/test';
import { DashboardPage } from '../pages/DashboardPage';
import { StartWorkoutModal } from '../components/StartWorkoutModal';
import {LoginPage} from "../pages/LoginPage";

test.describe('Dashboard - Start New Workout Cases', () => {
  let dashboardPage: DashboardPage;
  let startWorkoutModal: StartWorkoutModal;
  
  // Se ejecuta antes de cada test
  test.beforeEach(async ({ page }) => {
    // Login antes de cada test
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    
    await loginPage.fillForm({
      email: 'usuario@test.com',
      password: 'nachota123',
    });
    
    await loginPage.submit();
    await page.waitForURL(/.*dashboard/);
    
    dashboardPage = new DashboardPage(page);
    startWorkoutModal = new StartWorkoutModal(page);
    
    await dashboardPage.clickStartNewWorkout();
    await startWorkoutModal.waitForModal();
  });
  
  test('Iniciar un nuevo workout en blanco redirige a /workout', async ({ page }) => {
    await startWorkoutModal.fillWorkoutName('Test Workout');
    await startWorkoutModal.selectBlankWorkout();
    await startWorkoutModal.clickStartWorkout();
    await expect(page).toHaveURL(/.*workout/);
  });
  
  test('Iniciar workout sin nombre redirige a /workout', async ({ page }) => {
    await startWorkoutModal.selectBlankWorkout();
    await startWorkoutModal.clickStartWorkout();
    await expect(page).toHaveURL(/.*\/workout/, { timeout: 10000 });
  });

  test('Cancelar el modal de start workout mantiene en dashboard', async ({ page }) => {
    await startWorkoutModal.clickCancel();
    await expect(page).toHaveURL(/.*dashboard/);
  });
});
