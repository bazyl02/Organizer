export interface Subtask {
    id: number;
    title: string;
    completed: boolean;
}

export interface CreateSubtaskRequest {
    title: string;
}

export interface UpdateSubtaskRequest {
    title?: string;
    completed?: boolean;
}