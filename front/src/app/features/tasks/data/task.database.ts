import Dexie, { EntityTable } from 'dexie';

import { MOCK_TASKS } from '../constants/mock-tasks.constants';
import { Task } from '../model/task.model';

// Base IndexedDB de l'appli : schéma, versions et données de départ
export class TaskDatabase extends Dexie {
  tasks!: EntityTable<Task, 'id'>;

  constructor() {
    super('todolist');
    // Chaque évolution du schéma ajoute une version (avec sa migration si besoin)
    this.version(1).stores({ tasks: 'id, date' });
    // Données de départ, à la création de la base uniquement
    this.on('populate', (tx) => tx.table('tasks').bulkAdd(MOCK_TASKS));
  }
}
