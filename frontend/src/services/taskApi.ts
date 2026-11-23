import type { Task, TaskPriority, Tag } from '../types/Task';
import type {
    Subtask,
    CreateSubtaskRequest,
    UpdateSubtaskRequest
} from '../types/Subtask';

const API_URL = '/api/tasks';

export interface CreateTaskRequest {
    title: string;
    description: string;
    dueDate: string | null;
    priority: TaskPriority;
    tags: string[];
}

export async function getTasks(): Promise<Task[]> {
    const response = await fetch(API_URL);

    if (!response.ok) {
        throw new Error('Failed to fetch tasks');
    }

    return response.json();
}

export async function getSubtasks(taskId: number): Promise<Subtask[]> {
    const response = await fetch(`/api/tasks/${taskId}/subtasks`);

    if (!response.ok) {
        throw new Error('Failed to fetch subtasks');
    }

    return response.json();
}

export async function getTags(): Promise<Tag[]> {
    const response = await fetch("/api/tags");

    if (!response.ok) {
        throw new Error('Failed to fetch tags');
    }

    return response.json();
}

export async function createTask(task: CreateTaskRequest): Promise<Task> {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            ...task,
            completed: false,
        }),
    });

    if (!response.ok) {
        throw new Error('Failed to create task');
    }

    return response.json();
}

export async function createSubtask(
    taskId: number,
    subtask: CreateSubtaskRequest
): Promise<Subtask> {
    const response = await fetch(`/api/tasks/${taskId}/subtasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subtask)
    });

    if (!response.ok) {
        throw new Error('Failed to create subtask');
    }

    return response.json();
}

export async function updateTask(id: number, task: CreateTaskRequest): Promise<Task> {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(task),
    });

    if (!response.ok) {
        throw new Error('Failed to update task');
    }

    return response.json();
}

export async function updateSubtask(
    taskId: number,
    subtaskId: number,
    updates: UpdateSubtaskRequest
): Promise<Subtask> {
    const response = await fetch(
        `/api/tasks/${taskId}/subtasks/${subtaskId}`,
        {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates)
        }
    );

    if (!response.ok) {
        throw new Error('Failed to update subtask');
    }

    return response.json();
}

export async function updateTaskCompletion(
    id: number,
    completed: boolean
): Promise<Task> {
    const response = await fetch(`${API_URL}/${id}/completion`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ completed }),
    });

    if (!response.ok) {
        throw new Error('Failed to update task');
    }

    return response.json();
}

export async function deleteTask(id: number): Promise<void> {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
    });

    if (!response.ok) {
        throw new Error('Failed to delete task');
    }
}

export async function deleteSubtask(
    taskId: number,
    subtaskId: number
): Promise<void> {
    const response = await fetch(
        `/api/tasks/${taskId}/subtasks/${subtaskId}`,
        { method: 'DELETE' }
    );

    if (!response.ok) {
        throw new Error('Failed to delete subtask');
    }
}