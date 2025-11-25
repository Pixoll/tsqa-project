import { test, expect } from '@playwright/test';
import { RegisterPage } from '../pages/RegisterPage';

test.describe('User Registration', () => {
  
  test('register user with valid data', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.goto();
    await registerPage.fillForm({
      username: 'usuarioTest',
      email: 'usuario@test.com',
      password: 'securePassword',
      confirmPassword: 'securePassword',
      full_name: 'Usuario Prueba'
    });
    await registerPage.submit();
    await expect(registerPage.successMessage).toBeVisible();
  });
  
  test('it displays an error if the user already exists.', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.goto();
    await registerPage.fillForm({
      username: 'usuarioTest',
      email: 'usuario@test.com',
      password: 'securePassword2',
      confirmPassword: 'securePasswor2',
      full_name: 'Usuario Prueba'
    });
    await registerPage.submit();
    await expect(registerPage.errorMessage).toBeVisible();
  });
  
  test('it displays an error if the passwords do not match', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.goto();
    await registerPage.fillForm({
      username: 'usuarioTest',
      email: 'usuario@test.com',
      password: 'securePassword',
      confirmPassword: 'securePassword',
      full_name: 'Usuario Prueba'
    });
    await registerPage.submit();
    await expect(registerPage.errorMessage).toBeVisible();
  });
});
