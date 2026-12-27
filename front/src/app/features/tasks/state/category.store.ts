import { Injectable, computed, inject, signal } from '@angular/core';

import { CATEGORY_COLORS } from '@core/constants/category-colors.constants';
import { TaskRepository } from '../data/task.repository';
import { Category } from '../model/task.model';
import { TaskStore } from './task.store';

// Chargé une fois avant le premier écran (main.ts) : les catégories sont toujours disponibles
@Injectable({ providedIn: 'root' })
export class CategoryStore {
  private readonly repository = inject(TaskRepository);
  private readonly taskStore = inject(TaskStore);
  private readonly list = signal<Category[]>([]);

  readonly categories = this.list.asReadonly();
  readonly defaultCategory = computed(() => this.list().find((category) => category.isDefault));

  async load(): Promise<void> {
    this.list.set(await this.repository.listCategories());
  }

  categoryById(id: string): Category {
    return this.list().find((category) => category.id === id)!;
  }

  async create(label: string, color: Category['color']): Promise<Category> {
    const category = await this.repository.createCategory({ label: label.trim(), color });
    this.list.update((list) => [...list, category]);
    return category;
  }

  async update(id: string, label: string, color: Category['color']): Promise<void> {
    const changes = { label: label.trim(), color };
    await this.repository.updateCategory(id, changes);
    this.list.update((list) => list.map((category) => (category.id === id ? { ...category, ...changes } : category)));
  }

  // Les tâches de l'écran changent de catégorie avant qu'elle disparaisse de la liste
  async delete(id: string, replacementId: string): Promise<void> {
    await this.repository.deleteCategory(id, replacementId);
    this.taskStore.replaceCategory(id, replacementId);
    this.list.update((list) => list.filter((category) => category.id !== id));
  }

  async setDefault(id?: string): Promise<void> {
    await this.repository.setDefaultCategory(id);
    this.list.update((list) => list.map((category) => ({ ...category, isDefault: category.id === id })));
  }

  // Mise à jour immédiate de l'écran, puis enregistrement de l'ordre
  move(from: number, to: number): void {
    this.list.update((list) => {
      const next = [...list];
      next.splice(to, 0, ...next.splice(from, 1));
      return next.map((category, order) => ({ ...category, order }));
    });
    void this.repository.reorderCategories(this.list().map((category) => category.id));
  }

  taskCounts(): Promise<Record<string, number>> {
    return this.repository.countTasksByCategory();
  }

  // Nom déjà pris par une autre catégorie, sans tenir compte des majuscules ni des espaces autour
  hasLabel(label: string, exceptId?: string): boolean {
    const key = label.trim().toLocaleLowerCase();
    return this.list().some((category) => category.id !== exceptId && category.label.toLocaleLowerCase() === key);
  }

  // Première couleur de la palette encore libre, sinon la première
  freeColor(): Category['color'] {
    const used = new Set(this.list().map((category) => category.color));
    return CATEGORY_COLORS.find((color) => !used.has(color)) ?? 1;
  }
}
