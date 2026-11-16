import { useState } from 'react';
import type { CreateTaskRequest } from '../services/taskApi';

import "./CreateTaskModal.css"

interface CreateTaskDialogProps {
    onClose: () => void;
    onCreate: (task: CreateTaskRequest) => Promise<void>;
}

function CreateTaskModal({ onClose, onCreate, }: CreateTaskDialogProps)
{
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [dueDate, setDueDate] = useState("");

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        await onCreate({
            title: title.trim(),
            description: description.trim(),
            dueDate: dueDate || null,
        });

        onClose();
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
                    <h2 id="modal-title">Create task</h2>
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

                    <div className="modal-actions">
                        <button
                            type="button"
                            className="cancel-button"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button type="submit" className="create-button">
                            Create task
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default CreateTaskModal;