import type { FilterOption } from '../types/TaskFiltering'
import type { Task } from '../types/Task';

export function filterTasks(tasks: Task[], FilterOptions: FilterOption, filteredTags: string[]): Task[] {
    return tasks.filter(task => {
        // Completion filter
        if (FilterOptions.completion === 'COMPLETED' && !task.completed) {
            return false;
        }

        if (FilterOptions.completion === 'INCOMPLETE' && task.completed) {
            return false;
        }

        // Priority filter
        if (FilterOptions.priority !== 'ALL' && task.priority !== FilterOptions.priority) {
            return false;
        }

        // Due date filter
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (FilterOptions.date !== 'ALL') {
            if (FilterOptions.date === 'NO_DATE' && task.dueDate !== null) {
                return false;
            }

            if (FilterOptions.date !== 'NO_DATE') {
                if (task.dueDate === null) {
                    return false;
                }

                const dueDate = new Date(task.dueDate + 'T00:00:00');

                if (FilterOptions.date === 'OVERDUE' &&
                    (dueDate >= today || task.completed)) {
                    return false;
                }

                if (FilterOptions.date === 'TODAY' &&
                    dueDate.getTime() !== today.getTime()) {
                    return false;
                }

                if (FilterOptions.date === 'UPCOMING' &&
                    dueDate <= today) {
                    return false;
                }
            }
        }

        if (filteredTags.length > 0) {
            const taskTagNames = task.tags.map(tag => tag.name);

            const hasMatchingTag = filteredTags.some(
                selectedTag => taskTagNames.includes(selectedTag)
            );

            if (!hasMatchingTag) {
                return false;
            }
        }

        return true;
    });
}