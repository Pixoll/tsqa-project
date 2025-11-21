import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

test.describe('----- Ingreso de Usuario - Casos de Prueba ----', () => {
  test('CASO EXITOSO: Login exitoso redirige al dashboard', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    
    await loginPage.fillForm({
      email: 'usuario@test.com',
      password: 'nachota123',
    });
    
    await loginPage.submit();
    
    await expect(page).toHaveURL(/.*dashboard/);
  });
  
  test('CASO FALLIDO: Login incorrecto muestra mensaje de error', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    
    await loginPage.fillForm({
      email: 'noexiste@correo.com',
      password: 'ContraseñaMala',
    });
    
    await loginPage.submit();
    
    await expect(loginPage.errorMessage).toBeVisible();
  });
});
