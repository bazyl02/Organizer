import { useState } from 'react';
import type { CreateTaskRequest } from '../services/taskApi';

interface CreateTaskDialogProps {
    onClose: () => void;
    onCreate: (task: CreateTaskRequest) => Promise<void>;
}

function CreateTaskDialog({
    onClose,
    onCreate,
}: CreateTaskDialogProps) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [dueDate, setDueDate] = useState('');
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
            await onCreate({
                title: title.trim(),
                description: description.trim(),
                dueDate: dueDate || null,
            });

            onClose();
        } catch {
            setError('Could not create the task. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="dialog-backdrop" onClick={onClose}>
            <div
                className="dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-task-title"
                onClick={(event) => event.stopPropagation()}
            >
                <h2 id="create-task-title">Create task</h2>

                <form onSubmit={handleSubmit}>
                    <label htmlFor="task-title">Title</label>
                    <input
                        id="task-title"
                        type="text"
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        placeholder="Enter task title"
                        required
                        autoFocus
                    />

                    <label htmlFor="task-description">Description</label>
                    <textarea
                        id="task-description"
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        placeholder="Add some details..."
                        rows={4}
                    />

                    <label htmlFor="task-due-date">Due date</label>
                    <input
                        id="task-due-date"
                        type="date"
                        value={dueDate}
                        onChange={(event) => setDueDate(event.target.value)}
                    />

                    {error && <p className="dialog-error">{error}</p>}

                    <div className="dialog-actions">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </button>

                        <button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? 'Creating...' : 'Create task'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default CreateTaskDialog;