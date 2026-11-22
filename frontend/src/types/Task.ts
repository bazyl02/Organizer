export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Tag {
    id: number;
    name: string;
}
export interface Task {
    id: number;
    title: string;
    description: string;
    completed: boolean;
    dueDate: string | null;
    priority: TaskPriority;
    tags: Tag[];
}