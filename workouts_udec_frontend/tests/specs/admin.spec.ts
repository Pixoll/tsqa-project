import { test } from '@playwright/test';
import { AdminPage } from '../pages/AdminPage';
import {LoginPage} from "../pages/LoginPage";
import { AdminExerciseManagementPage } from '../components/AdminExerciseManagementPage';
import {LayoutNavbar} from "../components/LayoutNavbar";
import {AdminUserManagementPage} from "../components/AdminUserManagementPage";
import { AdminTemplateManagementPage } from "../components/AdminTemplateManagementPage";

test.describe('Admin Panel', () => {
  let adminPage: AdminPage;
  let layoutNavbar: LayoutNavbar;
  
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.fillForm({
      email: 'admin@example.com',
      password: 'admin123',
    });
    await loginPage.submit();
    await page.waitForURL(/.*dashboard/);
    
    layoutNavbar = new LayoutNavbar(page);
    await layoutNavbar.goToAdmin()
    
    adminPage = new AdminPage(page);
  });

  test.describe('User Management', () => {

    test('create a user', async ({ page }) => {
      await adminPage.goToUsers();

      const userMgmt = new AdminUserManagementPage(page);

      await userMgmt.expectUserNotInList('testuser');

      await userMgmt.openAddUserModal();

      await userMgmt.page.locator('input[name="username"]').fill('testuser');
      await userMgmt.page.locator('input[name="email"]').fill('testuser@example.com');
      await userMgmt.page.locator('input[name="password"]').fill('testing123');
      await userMgmt.page.locator('input[name="full_name"]').fill('Test User');
      const adminCheckbox = userMgmt.page.locator('input[name="is_admin"]');
      if (await adminCheckbox.isChecked()) {
        await adminCheckbox.click();
      }
      await userMgmt.page.getByRole('button', { name: /save/i }).click();

      await userMgmt.expectUserInList('testuser');
    });

    test.describe('filters with our new user', () => {
      test('searching for a user by name displays it in the table', async ({ page }) => {
        await adminPage.goToUsers();
        const userMgmt = new AdminUserManagementPage(page);

        await userMgmt.searchUser('testuser');
        await userMgmt.expectUserInList('testuser');
      });

      test('searching for a user by name that does not exist does not display the result', async ({ page }) => {
        await adminPage.goToUsers();
        const userMgmt = new AdminUserManagementPage(page);

        await userMgmt.searchUser('usuarioQueNOexiste123');
        await userMgmt.expectUserNotInList('usuarioQueNOexiste123');
      });

      test('filtering by active user shows it', async ({ page }) => {
        await adminPage.goToUsers();
        const userMgmt = new AdminUserManagementPage(page);

        await userMgmt.filterByStatus('active');
        await userMgmt.expectUserInList('testuser');
      });

      test('filtering by inactive user does not show', async ({ page }) => {
        await adminPage.goToUsers();
        const userMgmt = new AdminUserManagementPage(page);

        await userMgmt.filterByStatus('inactive');
        await userMgmt.expectUserNotInList('testuser');
      });

      test('filtering by admin role does not show it', async ({ page }) => {
        await adminPage.goToUsers();
        const userMgmt = new AdminUserManagementPage(page);

        await userMgmt.filterByRole('admin');
        await userMgmt.expectUserNotInList('testuser');
      });

      test('filtering by user role does show it', async ({ page }) => {
        await adminPage.goToUsers();
        const userMgmt = new AdminUserManagementPage(page);

        await userMgmt.filterByRole('user');
        await userMgmt.expectUserInList('testuser');
      });

      test('clear filters shows all users', async ({ page }) => {
        await adminPage.goToUsers();
        const userMgmt = new AdminUserManagementPage(page);

        await userMgmt.searchUser('testuser');
        await userMgmt.clearFilters();
        await userMgmt.expectUserInList('testuser');
      });
    });

    test('edit a user (non admin)', async ({ page }) => {
      await adminPage.goToUsers();
      const userMgmt = new AdminUserManagementPage(page);

      await userMgmt.expectUserInList('testuser');

      await userMgmt.openEditUserModalByName('testuser');
      await userMgmt.page.locator('input[name="full_name"]').fill('User Modificado');
      await userMgmt.page.locator('input[name="email"]').fill('usereditado@example.com');
      const adminCheckbox = userMgmt.page.locator('input[name="is_admin"]');
      if (await adminCheckbox.isChecked()) {
        await adminCheckbox.click();
      }
      await userMgmt.page.getByRole('button', { name: /save/i }).click();

      await userMgmt.expectUserInList('User Modificado');
    });

    test('delete a user', async ({ page }) => {
      await adminPage.goToUsers();
      const userMgmt = new AdminUserManagementPage(page);

      await userMgmt.expectUserInList('User Modificado');
      await userMgmt.deleteUserByName('User Modificado');
      await userMgmt.expectUserNotInList('User Modificado');
    });
  });

  test.describe('Exercise Management', () => {
    test('create an exercise', async ({ page }) => {
      await adminPage.goToExercises();

      const exerciseMgmt = new AdminExerciseManagementPage(page);

      await exerciseMgmt.openAddExerciseModal();

      await exerciseMgmt.expectExerciseNotInList('Sentadilla Test')

      await exerciseMgmt.page.locator('input[name="name"]').fill('Sentadilla Test');
      await exerciseMgmt.page.locator('textarea[name="description"]').fill('Test E2E de creación de ejercicio');
      await exerciseMgmt.page.locator('select[name="exercise_type"]').selectOption('WEIGHT_BASED');
      await exerciseMgmt.page.locator('select[name="muscle_group"]').selectOption('Legs');
      await exerciseMgmt.page.locator('select[name="equipment"]').selectOption('Barbell');
      await exerciseMgmt.page.locator('textarea[name="instructions"]').fill('1. Posiciónate...\n2. Desciende...');

      await exerciseMgmt.page.getByRole('button', { name: /save/i }).click();


      await exerciseMgmt.expectExerciseInList('Sentadilla Test')

    });

    test('create other exercise', async ({ page }) => {
      await adminPage.goToExercises();

      const exerciseMgmt = new AdminExerciseManagementPage(page);

      await exerciseMgmt.openAddExerciseModal();

      await exerciseMgmt.expectExerciseNotInList('Abdominales Test')

      await exerciseMgmt.page.locator('input[name="name"]').fill('Abdominales Test');
      await exerciseMgmt.page.locator('textarea[name="description"]').fill('Test E2E de creación de ejercicio');
      await exerciseMgmt.page.locator('select[name="exercise_type"]').selectOption('TIME_BASED');
      await exerciseMgmt.page.locator('select[name="muscle_group"]').selectOption('Chest');
      await exerciseMgmt.page.locator('select[name="equipment"]').selectOption('Machine');
      await exerciseMgmt.page.locator('textarea[name="instructions"]').fill('1. Posiciónate...\n2. Desciende...');

      await exerciseMgmt.page.getByRole('button', { name: /save/i }).click();


      await exerciseMgmt.expectExerciseInList('Abdominales Test')

    });

    test.describe('Filters with our \'Abdominales Test\' exercise', () => {
      test('searching for an exercise by name displays it in the table.', async ({ page }) => {
        await adminPage.goToExercises();
        const exerciseMgmt = new AdminExerciseManagementPage(page);

        await exerciseMgmt.searchUser('Sentadilla Test');
        await exerciseMgmt.expectExerciseInList('Sentadilla Test');
      });

      test('searching for an exercise by name that does not exist will not display it', async ({ page }) => {
        await adminPage.goToExercises();
        const exerciseMgmt = new AdminExerciseManagementPage(page);

        await exerciseMgmt.searchUser('EjercicioInexistente123');
        await exerciseMgmt.expectExerciseNotInList('EjercicioInexistente123');
      });

      test('filtering by "Weight-Based" type, shows the exercise', async ({ page }) => {
        await adminPage.goToExercises();
        const exerciseMgmt = new AdminExerciseManagementPage(page);

        await exerciseMgmt.filterByType('Weight-Based');
        await exerciseMgmt.expectExerciseInList('Sentadilla Test');
      });

      test('filtering by "Time-Based" type, does not show the exercise', async ({ page }) => {
        await adminPage.goToExercises();
        const exerciseMgmt = new AdminExerciseManagementPage(page);

        await exerciseMgmt.filterByType('Time-Based');
        await exerciseMgmt.expectExerciseNotInList('Sentadilla Test');
      });

      test('filter by muscle "Legs" shows the exercise', async ({ page }) => {
        await adminPage.goToExercises();
        const exerciseMgmt = new AdminExerciseManagementPage(page);

        await exerciseMgmt.filterByMuscle('Legs');
        await exerciseMgmt.expectExerciseInList('Sentadilla Test');
      });

      test('filtering by muscle that does not match, does not show it', async ({ page }) => {
        await adminPage.goToExercises();
        const exerciseMgmt = new AdminExerciseManagementPage(page);

        await exerciseMgmt.filterByMuscle('Chest');
        await exerciseMgmt.expectExerciseNotInList('Sentadilla Test');
      });

      test('filtering by equipment "Barbell", shows it', async ({ page }) => {
        await adminPage.goToExercises();
        const exerciseMgmt = new AdminExerciseManagementPage(page);

        await exerciseMgmt.filterByEquipment('Barbell');
        await exerciseMgmt.expectExerciseInList('Sentadilla Test');
      });

      test('filtering by other equipment, does not show it', async ({ page }) => {
        await adminPage.goToExercises();
        const exerciseMgmt = new AdminExerciseManagementPage(page);

        await exerciseMgmt.filterByEquipment('Machine');
        await exerciseMgmt.expectExerciseNotInList('Sentadilla Test');
      });

      test('filtering by inactive status, does not show it', async ({ page }) => {
        await adminPage.goToExercises();
        const exerciseMgmt = new AdminExerciseManagementPage(page);

        await exerciseMgmt.filterByStatus('inactive');
        await exerciseMgmt.expectExerciseNotInList('Sentadilla Test');
      });

      test('clearing filters, reveals the exercises', async ({ page }) => {
        await adminPage.goToExercises();
        const exerciseMgmt = new AdminExerciseManagementPage(page);

        await exerciseMgmt.searchUser('Sentadilla Test');
        await exerciseMgmt.clearFiltersButton.click();
        await exerciseMgmt.expectExerciseInList('Sentadilla Test');
      });
    });


    test('edit a specific exercise', async ({ page }) => {
      await adminPage.goToExercises();
      const exerciseMgmt = new AdminExerciseManagementPage(page);

      await exerciseMgmt.expectExerciseInList('Sentadilla Test')

      await exerciseMgmt.openEditExerciseModalByName('Sentadilla Test')

      await exerciseMgmt.page.locator('input[name="name"]').fill('Nombre Diferente');
      await exerciseMgmt.page.locator('textarea[name="description"]').fill('Test E2E de creación de ejercicio especial');
      await exerciseMgmt.page.locator('select[name="exercise_type"]').selectOption('TIME_BASED');
      await exerciseMgmt.page.locator('select[name="muscle_group"]').selectOption('Chest');
      await exerciseMgmt.page.locator('select[name="equipment"]').selectOption('Machine');
      await exerciseMgmt.page.locator('textarea[name="instructions"]').fill('1. Posiciónate...\n2. Desciende... especial');

      await exerciseMgmt.page.getByRole('button', { name: /save/i }).click();

      await exerciseMgmt.expectExerciseInList('Nombre Diferente')
    });

    test('delete an exercise that has already been modified', async ({ page }) => {
      await adminPage.goToExercises();
      const exerciseMgmt = new AdminExerciseManagementPage(page);

      await exerciseMgmt.expectExerciseInList('Nombre Diferente')
      await exerciseMgmt.expectExerciseInList('Abdominales Test')

      await exerciseMgmt.deleteExerciseByName('Nombre Diferente')
      await exerciseMgmt.deleteExerciseByName('Abdominales Test')

      await exerciseMgmt.expectExerciseNotInList('Nombre Diferente')
      await exerciseMgmt.expectExerciseNotInList('Abdominales Test')
    });
  });
  
  
  test.describe('Template Management', () => {
    test('create a new template', async ({ page }) => {
      await adminPage.goToTemplates();
      const templateMgmt = new AdminTemplateManagementPage(page);
      
      await templateMgmt.expectTemplateNotInList('Plantilla Test');
      
      await templateMgmt.createTemplate({
        name: 'Plantilla Test',
        description: 'Temporada de tests automáticos',
        is_public: true,
      });
      
      await templateMgmt.expectTemplateInList('Plantilla Test');
    });
    
    test('search for template by name displays it', async ({ page }) => {
      await adminPage.goToTemplates();
      const templateMgmt = new AdminTemplateManagementPage(page);
      
      await templateMgmt.searchTemplate('Plantilla Test');
      await templateMgmt.expectTemplateInList('Plantilla Test');
    });
    
    test('search for non-existent template does not display any result', async ({ page }) => {
      await adminPage.goToTemplates();
      const templateMgmt = new AdminTemplateManagementPage(page);
      
      await templateMgmt.searchTemplate('NoExiste123');
      await templateMgmt.expectTemplateNotInList('NoExiste123');
    });
    
    test('edit a specific template', async ({ page }) => {
      await adminPage.goToTemplates();
      const templateMgmt = new AdminTemplateManagementPage(page);
      
      await templateMgmt.expectTemplateInList('Plantilla Test');
      
      await templateMgmt.editTemplate({
        oldName: 'Plantilla Test',
        newName: 'Nombre Plantilla Editado',
        description: 'Desc editada via E2E',
        is_public: true,
      });
      
      await templateMgmt.expectTemplateInList('Nombre Plantilla Editado');
    });
    
    test('delete a template', async ({ page }) => {
      await adminPage.goToTemplates();
      const templateMgmt = new AdminTemplateManagementPage(page);
      
      await templateMgmt.expectTemplateInList('Nombre Plantilla Editado');
      await templateMgmt.deleteTemplateByName('Nombre Plantilla Editado');
      await templateMgmt.expectTemplateNotInList('Nombre Plantilla Editado');
    });
    
  });
});


