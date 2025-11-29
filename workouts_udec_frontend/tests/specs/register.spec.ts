import { test, expect } from '@playwright/test';
import { RegisterPage } from '../pages/RegisterPage';
import {LoginPage} from "../pages/LoginPage";

test.describe('User Registration', () => {
  let registerPage: RegisterPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.createAccount();

    registerPage = new RegisterPage(page);
  });

  test('register user with valid data', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.fillForm({
      username: 'usuarioNuevo',
      email: 'usuarioNuevo@test.com',
      password: 'securePassword',
      confirmPassword: 'securePassword',
      full_name: 'Usuario Nuevo'
    });
    await registerPage.submit();
    await expect(registerPage.successMessage).toBeVisible();
  });

  test('it displays an error if the user already exists.', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.fillForm({
      username: 'usuarioNuevo',
      email: 'usuarioNuevo@test.com',
      password: 'securePassword',
      confirmPassword: 'securePassword',
      full_name: 'Usuario Nuevo'
    });
    await registerPage.submit();
    await expect(registerPage.errorMessage).toBeVisible();
  });

  test('it displays an error if the passwords do not match', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.fillForm({
      username: 'usuarioUnico',
      email: 'usuarioUnico@test.com',
      password: 'securePassword',
      confirmPassword: 'securePasswor2',
      full_name: 'Usuario Unico'
    });
    await registerPage.submit();
    await expect(registerPage.errorMessage).toBeVisible();
  });
});