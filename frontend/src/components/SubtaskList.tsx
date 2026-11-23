import { useEffect, useState, type FormEvent } from 'react';
import type { Subtask } from '../types/Subtask';
import {
    getSubtasks,
    createSubtask,
    updateSubtask,
    deleteSubtask
} from '../services/taskApi';

import './SubtaskList.css';

interface SubtaskListProps {
    taskId: number;
}

function SubtaskList({ taskId }: SubtaskListProps) {
    const [subtasks, setSubtasks] = useState<Subtask[]>([]);
    const [newTitle, setNewTitle] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function loadSubtasks() {
            try {
                setLoading(true);
                setError('');

                const data = await getSubtasks(taskId);
                setSubtasks(data);
            } catch {
                setError('Failed to load subtasks.');
            } finally {
                setLoading(false);
            }
        }

        loadSubtasks();
    }, [taskId]);

    async function handleAddSubtask(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const title = newTitle.trim();

        if (!title) return;

        try {
            setError('');

            const created = await createSubtask(taskId, { title });

            setSubtasks(current => [...current, created]);
            setNewTitle('');
        } catch {
            setError('Failed to create subtask.');
        }
    }

    async function handleToggleSubtask(subtask: Subtask) {
        try {
            setError('');

            const updated = await updateSubtask(
                taskId,
                subtask.id,
                { completed: !subtask.completed }
            );

            setSubtasks(current =>
                current.map(item =>
                    item.id === updated.id ? updated : item
                )
            );
        } catch {
            setError('Failed to update subtask.');
        }
    }

    async function handleDeleteSubtask(subtaskId: number) {
        try {
            setError('');

            await deleteSubtask(taskId, subtaskId);

            setSubtasks(current =>
                current.filter(item => item.id !== subtaskId)
            );
        } catch {
            setError('Failed to delete subtask.');
        }
    }

    const completedCount = subtasks.filter(
        subtask => subtask.completed
    ).length;

    const progress = subtasks.length === 0
        ? 0
        : (completedCount / subtasks.length) * 100;

    if (loading) {
        return <p className="subtask-loading">Loading subtasks...</p>;
    }

    return (
        <div className="subtask-section">
            <div className="subtask-header">
                <h4>Subtasks</h4>
                <span>
                    {completedCount}/{subtasks.length} completed
                </span>
            </div>

            <div className="subtask-progress">
                <div
                    className="subtask-progress-fill"
                    style={{ width: `${progress}%` }}
                />
            </div>

            {error && (
                <p className="subtask-error">{error}</p>
            )}

            <div className="subtask-list">
                {subtasks.map(subtask => (
                    <div className="subtask-item" key={subtask.id}>
                        <input
                            type="checkbox"
                            checked={subtask.completed}
                            onChange={() => handleToggleSubtask(subtask)}
                        />

                        <span className={
                            subtask.completed
                                ? 'subtask-title completed'
                                : 'subtask-title'
                        }>
                            {subtask.title}
                        </span>

                        <button
                            type="button"
                            className="subtask-delete"
                            onClick={() => handleDeleteSubtask(subtask.id)}
                            aria-label={`Delete ${subtask.title}`}
                            title="Delete subtask"
                        >
                            ×
                        </button>
                    </div>
                ))}

                {subtasks.length === 0 && (
                    <p className="subtask-empty">
                        No subtasks yet.
                    </p>
                )}
            </div>

            <form className="subtask-add-form" onSubmit={handleAddSubtask}>
                <input
                    type="text"
                    placeholder="Add a subtask..."
                    value={newTitle}
                    onChange={event => setNewTitle(event.target.value)}
                />

                <button type="submit" disabled={!newTitle.trim()}>
                    Add
                </button>
            </form>
        </div>
    );
}

export default SubtaskList;