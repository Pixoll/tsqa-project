import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

test.describe('User Login', () => {
  test('login user with valid data', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    
    await loginPage.fillForm({
      email: 'usuario@test.com',
      password: 'securePassword',
    });
    
    await loginPage.submit();
    
    await expect(page).toHaveURL(/.*dashboard/);
  });
  
  test('login admin with valid data', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    
    await loginPage.fillForm({
      email: 'admin@example.com',
      password: 'admin123',
    });
    
    await loginPage.submit();
    
    await expect(page).toHaveURL(/.*dashboard/);
  });
  
  test('it displays an error if the email does not exist.', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    
    await loginPage.fillForm({
      email: 'noexiste@correo.com',
      password: 'securePassword',
    });
    
    await loginPage.submit();
    
    await expect(loginPage.errorMessage).toBeVisible();
  });
  
  test('it displays an error if the password is invalid', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    
    await loginPage.fillForm({
      email: 'usuario@test.com',
      password: 'ContraseñaMala',
    });
    
    await loginPage.submit();
    
    await expect(loginPage.errorMessage).toBeVisible();
  });
});
