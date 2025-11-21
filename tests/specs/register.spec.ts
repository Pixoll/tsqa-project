import { test, expect } from '@playwright/test';
import { RegisterPage } from '../pages/RegisterPage';

test('Registro exitoso de nuevo usuario', async ({ page }) => {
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
  await expect(registerPage.successMessage).toBeVisible();
});
