import type { Task } from '../types/Task';
import type { SortOption } from '../types/TaskSorting';

export function sortTasks(tasks: Task[], sortOption: SortOption): Task[] {

    const sortedTasks = [...tasks];

    if (sortOption.field == 'none') {
        return sortedTasks;
    }

    sortedTasks.sort((a, b) => {
        let comparison = 0;

        switch (sortOption.field) {
            case 'completion':
                comparison = Number(a.completed) - Number(b.completed);
                break;
            case 'title':
                comparison = a.title.localeCompare(b.title);
                break;
            case 'dueDate': {
                if (!a.dueDate && !b.dueDate) return 0;
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;

                comparison = a.dueDate.localeCompare(b.dueDate);
                break;
            }
            case 'priority': {
                const priorityOrder = {
                    LOW: 1,
                    MEDIUM: 2,
                    HIGH: 3,
                    CRITICAL: 4,
                };

                comparison =
                    priorityOrder[a.priority] - priorityOrder[b.priority];

                break;
            }
        }
        return sortOption.direction == 'asc' ? comparison : -comparison;
    });
    return sortedTasks;
}