// components/WorkoutExerciseCard.ts
import { Page, Locator, expect } from '@playwright/test';
import { WorkoutSetRow } from './WorkoutSetRow';

export class WorkoutExerciseCard {
    readonly page: Page;
    readonly root: Locator;

    readonly title: Locator;
    readonly typeBadge: Locator;
    readonly notesToggleButton: Locator;
    readonly notesTextarea: Locator;
    readonly notesSaveButton: Locator;
    readonly notesCancelButton: Locator;

    readonly addSetButton: Locator;
    readonly setsEmptyState: Locator;
    readonly setsTableHeader: Locator;
    readonly setRows: Locator;

    constructor(page: Page, root: Locator) {
        this.page = page;
        this.root = root;

        this.title = root.getByRole('heading', { level: 3 });
        this.typeBadge = root.locator('span.rounded-full.text-xs.font-medium');

        // Botón de notas por nombre accesible
        this.notesToggleButton = root.getByRole('button', { name: 'Exercise notes' });
        this.notesTextarea = root.locator('textarea#exerciseNotes');
        this.notesSaveButton = root.getByRole('button', { name: /^Save$/i });
        this.notesCancelButton = root.getByRole('button', { name: /^Cancel$/i });

        this.addSetButton = root.getByRole('button', { name: /^Add Set$/i });
        this.setsEmptyState = root.getByText('No sets added yet. Click "Add Set" to start tracking.');
        this.setsTableHeader = root.locator('div.bg-gray-50.rounded-lg.p-3');
        this.setRows = root.locator('div.space-y-2 > div.grid.grid-cols-12.gap-4.items-center');
    }

    async expectTitle(name: string) {
        await expect(this.title).toHaveText(name);
    }

    // ----- Notes -----
    async openNotes() {
        await this.notesToggleButton.click();
        await expect(this.notesTextarea).toBeVisible();
    }

    async fillNotes(text: string) {
        await this.notesTextarea.fill(text);
    }

    async saveNotes(text: string) {
        await this.openNotes();
        await this.fillNotes(text);
        await this.notesSaveButton.click();
        await expect(this.notesTextarea).toBeHidden();
    }

    async cancelNotes() {
        await this.notesCancelButton.click();
        await expect(this.notesTextarea).toBeHidden();
    }

    // ----- Sets -----
    async expectNoSets() {
        await expect(this.setsEmptyState).toBeVisible();
    }

    async clickAddSet() {
        await this.addSetButton.click();
    }

    async addOneSetAndExpectHeader() {
        await this.clickAddSet();
        await expect(this.setsTableHeader).toBeVisible();
    }

    getFirstSetRow() {
        return new WorkoutSetRow(this.setRows.first());
    }
}
