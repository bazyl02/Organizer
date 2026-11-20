import { useState } from 'react';
import type { CreateTaskRequest } from '../services/taskApi';
import type { Task, TaskPriority } from '../types/Task';
import type { FormEvent } from 'react';

import "./TaskModal.css"

interface TaskDialogProps {
    task?: Task;
    onClose: () => void;
    onSubmit: (task: CreateTaskRequest) => Promise<void>;
}

function TaskModal({task, onClose, onSubmit, }: TaskDialogProps)
{
    const isEditing = task !== undefined;

    const [title, setTitle] = useState(task?.title ?? '');
    const [description, setDescription] = useState(task?.description ?? '');
    const [dueDate, setDueDate] = useState(task?.dueDate ?? '');
    const [priority, setPriority] = useState(task?.priority ?? 'MEDIUM');

    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!title.trim()) {
            setError('Task title is required.');
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            await onSubmit({
                title: title.trim(),
                description: description.trim(),
                dueDate: dueDate || null,
                priority,
            });

            onClose();
        } catch {
            setError('Could not save the task. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="modal-overlay" onMouseDown={onClose}>
            <div
                className="modal-content"
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
                onMouseDown={(e) => e.stopPropagation()}
            >
                <div className="modal-header">
                    <h2 id="modal-title">{isEditing ? 'Edit task' : 'Create task'}</h2>
                    <button
                        type="button"
                        className="modal-close"
                        onClick={onClose}
                    >
                        &times;
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Enter task title"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Describe your task..."
                            
                        />
                    </div>

                    <div className="form-group">
                        <label>Due date</label>
                        <input
                            type="date"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Priority</label>
                        <select
                            id="task-priority"
                            value={priority}
                            onChange={(event) => setPriority(event.target.value as TaskPriority)}
                        >
                            <option value="LOW">Low</option>
                            <option value="MEDIUM">Medium</option>
                            <option value="HIGH">High</option>
                            <option value="CRITICAL">Critical</option>
                        </select>
                    </div>

                    {error && (
                        <p className="dialog-error">{error}</p>
                    )}

                    <div className="modal-actions">
                        <button
                            type="button"
                            className="cancel-button"
                            onClick={onClose}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </button>

                        <button type="submit" className="create-button" disabled={isSubmitting}>
                            {isSubmitting ? 'Saving...' : isEditing ? 'Save' : 'Create task'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default TaskModal;