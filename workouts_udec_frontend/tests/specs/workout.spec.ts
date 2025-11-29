import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { LayoutNavbar } from '../components/LayoutNavbar';
import { WorkoutsPage } from '../pages/WorkoutsPage';
import { StartWorkoutModal } from '../components/StartWorkoutModal';
import {WorkoutPage} from "../pages/WorkoutPage";
import {ExerciseSelectorModal} from "../components/ExerciseSelectorModal";
import {WorkoutExerciseCard} from "../components/WorkoutExerciseCard";
import {HistoryPage} from "../pages/HistoryPage";

test.describe('Workout/Workouts flow', () => {
    let workoutsPage: WorkoutsPage;
    let layoutNavbar: LayoutNavbar;

    test.describe('Admin Interaction', () => {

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
            await layoutNavbar.goToWorkouts();
            workoutsPage = new WorkoutsPage(page);
        });

        test('create empty workout', async ({page}) => {
            await workoutsPage.openStartEmptyWorkout();

            const startModal = new StartWorkoutModal(page);
            await startModal.startBlankWorkout('Workout vacío admin');

            await expect(page).toHaveURL(/.*workout/);
        });

        test('continue active workout and add existing exercise', async ({ page }) => {
            await workoutsPage.isWorkoutActive();
            await workoutsPage.continueWorkout();
            await expect(page).toHaveURL(/.*workout/);

            const workoutPage = new WorkoutPage(page);
            await workoutPage.openExerciseSelector();

            const exerciseSelector = new ExerciseSelectorModal(page);
            await exerciseSelector.waitForOpen();

            await exerciseSelector.addExerciseByName('Planchas Test');

            await expect(page).toHaveURL(/.*workout/);
            await expect(page.getByText('Planchas Test')).toBeVisible();
        });

        test('continue active workout and add two new sets and complete workout', async ({ page }) => {
            await workoutsPage.isWorkoutActive();
            await workoutsPage.continueWorkout();
            await expect(page).toHaveURL(/.*workout/);

            const workoutPage = new WorkoutPage(page);

            const cardRoot = workoutPage.exerciseCards.filter({ hasText: 'Planchas Test' });
            const card = new WorkoutExerciseCard(page, cardRoot);

            await card.expectNoSets();

            await card.addOneSetAndExpectHeader();
            await card.clickAddSet();

            await workoutPage.confirmCompleteWorkout();
            await expect(page).toHaveURL(/.*dashboard/);
        });

        test('completed workout appears in history', async ({ page }) => {
            // Venimos de haber completado al menos un workout en tests anteriores del describe

            // Ir a History desde el navbar
            await layoutNavbar.goToHistory();
            const historyPage = new HistoryPage(page);

            // Ver que la página de historial cargó
            await expect(historyPage.header).toBeVisible();

            // Refrescar la lista (opcional pero útil)
            await historyPage.refreshWorkouts();
            await page.waitForTimeout(5000); // 1s de margen
            await historyPage.refreshWorkouts();

            const count = await historyPage.workoutListItems.count();
            expect(count).toBeGreaterThan(0);

            // Abrir el primero y comprobar que muestra detalles
            await historyPage.openWorkoutDetailsByIndex(0);

            // Cerrar el modal
            await historyPage.closeWorkoutModal();
        });
    });

    test.describe('User Interaction', () => {

        test.beforeEach(async ({ page }) => {
            const loginPage = new LoginPage(page);
            await loginPage.goto();
            await loginPage.fillForm({
                email: 'usuario@test.com',
                password: 'securePassword',
            });
            await loginPage.submit();
            await page.waitForURL(/.*dashboard/);

            layoutNavbar = new LayoutNavbar(page);
            await layoutNavbar.goToWorkouts();
            workoutsPage = new WorkoutsPage(page);
        });

        test('create empty workout', async ({page}) => {
            await workoutsPage.openStartEmptyWorkout();

            const startModal = new StartWorkoutModal(page);
            await startModal.startBlankWorkout('Workout vacío user');

            await expect(page).toHaveURL(/.*workout/);
        });

        test('continue active workout and add existing exercise', async ({ page }) => {
            await workoutsPage.isWorkoutActive();
            await workoutsPage.continueWorkout();
            await expect(page).toHaveURL(/.*workout/);

            const workoutPage = new WorkoutPage(page);
            await workoutPage.openExerciseSelector();

            const exerciseSelector = new ExerciseSelectorModal(page);
            await exerciseSelector.waitForOpen();

            await exerciseSelector.addExerciseByName('Press banca Test');

            await expect(page).toHaveURL(/.*workout/);
            await expect(page.getByText('Press banca Test')).toBeVisible();
        });

        test('continue active workout and add two new sets and complete workout', async ({ page }) => {
            await workoutsPage.isWorkoutActive();
            await workoutsPage.continueWorkout();
            await expect(page).toHaveURL(/.*workout/);

            const workoutPage = new WorkoutPage(page);

            const cardRoot = workoutPage.exerciseCards.filter({ hasText: 'Press banca Test' });
            const card = new WorkoutExerciseCard(page, cardRoot);

            await card.expectNoSets();

            await card.addOneSetAndExpectHeader();
            await card.clickAddSet();

            await workoutPage.cancelWorkoutViaButtonAndConfirmDialog();
            await expect(page).toHaveURL(/.*dashboard/);
        });
    });
});
