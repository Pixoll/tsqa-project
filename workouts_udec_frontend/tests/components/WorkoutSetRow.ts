// components/WorkoutSetRow.ts
import { Locator, expect } from '@playwright/test';

export class WorkoutSetRow {
    readonly root: Locator;

    readonly setNumberCell: Locator;
    readonly weightInput: Locator;
    readonly repsInput: Locator;
    readonly restMinutesInput: Locator;
    readonly restSecondsInput: Locator;
    readonly notesInput: Locator;
    readonly completeButton: Locator;
    readonly deleteButton: Locator;

    constructor(root: Locator) {
        this.root = root;

        // Nº de set (primera columna, "1kgsms" / "2kgsms" etc. está en la fila)
        this.setNumberCell = root.locator('div').first();

        // Inputs de la fila (en orden: weight, reps, rest min, rest seg, notes)
        const inputs = root.locator('input, textarea');
        this.weightInput = inputs.nth(0);
        this.repsInput = inputs.nth(1);
        this.restMinutesInput = inputs.nth(2);
        this.restSecondsInput = inputs.nth(3);
        this.notesInput = inputs.nth(4);

        // Botones accesibles
        this.completeButton = root.getByRole('button', { name: 'Complete set' });
        this.deleteButton = root.getByRole('button', { name: 'Delete set' });
    }

    async fillAllWith30() {
        if (await this.weightInput.isVisible()) await this.weightInput.fill('30');
        if (await this.repsInput.isVisible()) await this.repsInput.fill('30');
        if (await this.restMinutesInput.isVisible()) await this.restMinutesInput.fill('30');
        if (await this.restSecondsInput.isVisible()) await this.restSecondsInput.fill('30');
        if (await this.notesInput.isVisible()) await this.notesInput.fill('30');
    }

    async markCompleted() {
        await this.completeButton.click();
    }

    async deleteSet() {
        await expect(this.deleteButton).toBeVisible();
        await this.deleteButton.click();
    }
}
