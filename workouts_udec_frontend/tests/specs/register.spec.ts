import { test, expect } from '@playwright/test';
import { RegisterPage } from '../pages/RegisterPage';

test.describe('----- Registro de Usuario - Casos de Prueba ----', () => {
  
  test('CASO EXITOSO: Se registra un nuevo usuario con datos validos', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.goto();
    await registerPage.fillForm({
      username: 'usuarioTest1',
      email: 'usuario1@test.com',
      password: 'nachota1231',
      confirmPassword: 'nachota1231',
      full_name: 'Usuario Prueba1'
    });
    await registerPage.submit();
    await expect(registerPage.successMessage).toBeVisible();
  });
  
  test('CASO FALLIDO: Intento de registro con usuario ya existente', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.goto();
    await registerPage.fillForm({
      username: 'usuarioTest',
      email: 'usuario@test.com',
      password: 'nachota123',
      confirmPassword: 'nachota123',
      full_name: 'Usuario Prueba'
    });
    await registerPage.submit();
    await expect(registerPage.errorMessage).toBeVisible();
  });
  
  test('CASO FALLIDO: Las contraseñas no coinciden', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.goto();
    await registerPage.fillForm({
      username: 'usuarioTest',
      email: 'usuario@test.com',
      password: 'nachota124',
      confirmPassword: 'nachota123',
      full_name: 'Usuario Prueba'
    });
    await registerPage.submit();
    await expect(registerPage.errorMessage).toBeVisible();
  });
});
