import Dexie, { EntityTable } from 'dexie';

import { DEFAULT_CATEGORIES } from '../constants/categories.constants';
import { MOCK_TASKS } from '../constants/mock-tasks.constants';
import { Category, Task } from '../model/task.model';

// Base IndexedDB de l'appli : schéma, versions et données de départ
export class TaskDatabase extends Dexie {
  tasks!: EntityTable<Task, 'id'>;
  categories!: EntityTable<Category, 'id'>;

  constructor() {
    super('todolist');
    // Chaque évolution du schéma ajoute une version (avec sa migration si besoin)
    this.version(1).stores({ tasks: 'id, date' });
    // Base déjà existante : on y ajoute les catégories de départ
    this.version(2)
      .stores({ categories: 'id' })
      .upgrade((tx) => tx.table('categories').bulkAdd(DEFAULT_CATEGORIES));
    // Données de départ, à la création de la base uniquement
    this.on('populate', async (tx) => {
      await tx.table('tasks').bulkAdd(MOCK_TASKS);
      await tx.table('categories').bulkAdd(DEFAULT_CATEGORIES);
    });
  }
}
