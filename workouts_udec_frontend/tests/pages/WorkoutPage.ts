// pages/WorkoutPage.ts
import { Page, Locator, expect } from '@playwright/test';

export class WorkoutPage {
  readonly page: Page;
  
  readonly startWorkoutEmptyStateTitle: Locator;
  readonly startWorkoutButton: Locator;
  
  readonly workoutHeader: Locator;
  readonly workoutTitle: Locator;
  readonly workoutTimerText: Locator;
  readonly addExerciseButton: Locator;
  readonly completeButton: Locator;
  readonly cancelButton: Locator;
  
  readonly noExercisesEmptyState: Locator;
  readonly addFirstExerciseButton: Locator;
  
  readonly errorBanner: Locator;
  readonly errorCloseButton: Locator;
  
  // Complete confirm modal
  readonly completeConfirmModal: Locator;
  readonly completeConfirmCancelButton: Locator;
  readonly completeConfirmOkButton: Locator;
  
  constructor(page: Page) {
    this.page = page;
    
    // Estado sin workout activo
    this.startWorkoutEmptyStateTitle = page.getByText('Ready to start your workout?');
    this.startWorkoutButton = page.getByRole('button', { name: /Start Workout/i });
    
    // Header workout activo
    this.workoutHeader = page.getByRole('heading', { level: 1 }).filter({ hasText: /Workout|Current Workout/ });
    this.workoutTitle = this.workoutHeader;
    this.workoutTimerText = page.locator('span.font-mono.text-lg.text-indigo-600');
    
    this.addExerciseButton = page.getByRole('button', { name: /^Add Exercise$/i });
    this.completeButton = page.getByRole('button', { name: /^Complete$/i });
    this.cancelButton = page.getByRole('button', { name: /^Cancel$/i }).filter({ hasText: 'Cancel' });
    
    this.noExercisesEmptyState = page.getByText('No exercises yet');
    this.addFirstExerciseButton = page.getByRole('button', { name: /Add First Exercise/i });
    
    this.errorBanner = page.locator('.bg-red-50.border-red-200');
    this.errorCloseButton = this.errorBanner.getByRole('button');
    
    this.completeConfirmModal = page.locator('div.bg-white.rounded-lg.p-6.max-w-md').filter({ hasText: 'Complete Workout?' });
    this.completeConfirmCancelButton = this.completeConfirmModal.getByRole('button', { name: /^Cancel$/i });
    this.completeConfirmOkButton = this.completeConfirmModal.getByRole('button', { name: /Complete Workout/i });
  }
  
  async goto() {
    await this.page.goto('/workout');
  }
  
  async expectEmptyState() {
    await expect(this.startWorkoutEmptyStateTitle).toBeVisible();
    await expect(this.startWorkoutButton).toBeVisible();
  }
  
  async clickStartWorkoutButton() {
    await this.startWorkoutButton.click();
  }
  
  async expectActiveWorkoutHeader() {
    await expect(this.workoutHeader).toBeVisible();
    await expect(this.workoutTimerText).toBeVisible();
  }
  
  async openExerciseSelector() {
    await this.addExerciseButton.click();
  }
  
  async openCompleteConfirm() {
    await this.completeButton.click();
    await expect(this.completeConfirmModal).toBeVisible();
  }
  
  async confirmCompleteWorkout() {
    await this.openCompleteConfirm();
    await this.completeConfirmOkButton.click();
  }
  
  async cancelCompleteWorkout() {
    await this.openCompleteConfirm();
    await this.completeConfirmCancelButton.click();
  }
  
  async cancelWorkoutViaButtonAndConfirmDialog() {
    this.page.once('dialog', dialog => dialog.accept());
    await this.cancelButton.click();
  }
}
