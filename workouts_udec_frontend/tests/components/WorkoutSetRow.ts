import { Locator, expect } from '@playwright/test';

export class WorkoutSetRowPOM {
    readonly root: Locator;

    readonly setNumberCell: Locator;
    readonly weightInput: Locator;
    readonly repsInput: Locator;
    readonly durationInput: Locator;
    readonly restInput: Locator;
    readonly notesInput: Locator;
    readonly statusCheckbox: Locator;

    constructor(root: Locator) {
        this.root = root;

        // asumiendo que SetTracker renderiza inputs/selects en columnas
        this.setNumberCell = root.locator('div').first();

        this.weightInput = root.locator('input[name*="weight"]');
        this.repsInput = root.locator('input[name*="reps"]');
        this.durationInput = root.locator('input[name*="duration"]');
        this.restInput = root.locator('input[name*="rest"]');
        this.notesInput = root.locator('input, textarea').filter({ hasText: '' }); // ajustar a tu markup real
        this.statusCheckbox = root.locator('input[type="checkbox"]');
    }

    async fillWeight(value: string) {
        if (await this.weightInput.isVisible()) {
            await this.weightInput.fill(value);
        }
    }

    async fillReps(value: string) {
        if (await this.repsInput.isVisible()) {
            await this.repsInput.fill(value);
        }
    }

    async fillDuration(value: string) {
        if (await this.durationInput.isVisible()) {
            await this.durationInput.fill(value);
        }
    }

    async toggleCompleted() {
        await this.statusCheckbox.check();
    }
}
