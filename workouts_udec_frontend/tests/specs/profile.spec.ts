import { test, expect } from '@playwright/test';
import { ProfilePage } from '../pages/ProfilePage';
import { LoginPage } from '../pages/LoginPage';
import {DashboardPage} from "../pages/DashboardPage";
import {LayoutNavbar} from "../components/LayoutNavbar";

test.describe('Profile modifications', () => {
  let dashboardPage: DashboardPage;
  let profilePage: ProfilePage;
  let layoutNavbar: LayoutNavbar;
  
  let actual = {
    username: 'usuarioTest',
    email: 'usuario@test.com',
    full_name: 'Usuario Prueba',
    password: 'securePassword',
  };
  
  let initial = {
    username: 'usuarioTest',
    email: 'usuario@test.com',
    full_name: 'Usuario Prueba',
    password: 'securePassword',
  };
  
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.fillForm({
      email: actual.email,
      password: actual.password,
    });
    await loginPage.submit();
    await page.waitForURL(/.*dashboard/);
    
    layoutNavbar = new LayoutNavbar(page);
    await layoutNavbar.goToProfile()
    
    profilePage = new ProfilePage(page);
  });
  
  test('modify the username and show success', async ({ page }) => {
    await profilePage.updateProfile({ username: 'nuevoUsuario' });
    await expect(profilePage.successMessage).toHaveText(/profile updated successfully/i);
    await expect(profilePage.usernameInput).toHaveValue('nuevoUsuario');
    
    actual.username = 'nuevoUsuario';
  });
  
  test('modify the email and show success', async ({ page }) => {
    await profilePage.updateProfile({ email: 'nuevo@email.com' });
    await expect(profilePage.successMessage).toHaveText(/profile updated successfully/i);
    await expect(profilePage.emailInput).toHaveValue('nuevo@email.com');
    
    actual.email = 'nuevo@email.com';
  });
  
  test('modify the full name and show success', async ({ page }) => {
    await profilePage.updateProfile({ full_name: 'Nuevo Nombre' });
    await expect(profilePage.successMessage).toHaveText(/profile updated successfully/i);
    await expect(profilePage.fullNameInput).toHaveValue('Nuevo Nombre');
    
    actual.full_name = 'Nuevo Nombre';
  });
  
  test('change the password and it will show success', async ({ page }) => {
    await profilePage.changePassword({
      currentPassword: 'securePassword',
      newPassword: 'nuevoPassword123',
      confirmPassword: 'nuevoPassword123',
    });
    await expect(profilePage.successMessage).toHaveText(/profile updated successfully/i);
    
    actual.password = 'nuevoPassword123';
  });
  
  test('incorrect current password shows error', async ({ page }) => {
    await profilePage.changePassword({
      currentPassword: 'contrasenaIncorrecta',
      newPassword: 'nuevoPassword123',
      confirmPassword: 'nuevoPassword123',
    });
    await expect(profilePage.errorMessage).toHaveText(/current password is incorrect/i);
  });
  
  test('new passwords do not match - error displayed', async ({ page }) => {
    await profilePage.changePassword({
      currentPassword: 'securePassword',
      newPassword: 'nuevoPassword123',
      confirmPassword: 'diferentePassword',
      
    });
    await expect(profilePage.errorMessage).toHaveText(/new passwords do not match/i);
  });
  
  test('restore initial values and show success', async ({ page }) => {
    await profilePage.updateProfile({
      username: initial.username,
      email: initial.email,
      full_name: initial.full_name,
    });
    await expect(profilePage.successMessage).toHaveText(/profile updated successfully/i);
    await expect(profilePage.usernameInput).toHaveValue(initial.username);
    await expect(profilePage.emailInput).toHaveValue(initial.email);
    await expect(profilePage.fullNameInput).toHaveValue(initial.full_name);
    await profilePage.changePassword({
      currentPassword: 'nuevoPassword123',
      newPassword: 'securePassword',
      confirmPassword: 'securePassword',
    });
    await expect(profilePage.successMessage).toHaveText(/profile updated successfully/i);
    
  });
});
