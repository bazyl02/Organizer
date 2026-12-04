import { useState, useEffect } from 'react';
import type { CreateTaskRequest } from '../services/taskApi';
import type { Task, TaskPriority, Tag } from '../types/Task';
import type { FormEvent } from 'react';

import "./TaskModal.css"

interface TaskDialogProps {
    task?: Task;
    availableTags: Tag[];
    onClose: () => void;
    onSubmit: (task: CreateTaskRequest) => Promise<void>;
}

function TaskModal({ task, availableTags, onClose, onSubmit, }: TaskDialogProps)
{
    const isEditing = task !== undefined;

    const [title, setTitle] = useState(task?.title ?? '');
    const [description, setDescription] = useState(task?.description ?? '');
    const [dueDate, setDueDate] = useState(task?.dueDate ?? '');
    const [priority, setPriority] = useState(task?.priority ?? 'MEDIUM');

    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [selectedTags, setSelectedTags] = useState<string[]>(
        task?.tags.map(tag => tag.name) ?? []
    );

    const [tagInput, setTagInput] = useState('');

    useEffect(() => {
        setSelectedTags(task?.tags.map(tag => tag.name) ?? []);
        setTagInput('');
    }, [task]);

    function addTag(name: string) {
        const normalizedName = name.trim().toLowerCase();

        if (!normalizedName) {
            return;
        }

        const alreadySelected = selectedTags.some(
            tag => tag.toLowerCase() === normalizedName
        );

        if (!alreadySelected) {
            setSelectedTags(current => [...current, normalizedName]);
        }

        setTagInput('');
    }

    function removeTag(name: string) {
        setSelectedTags(current =>
            current.filter(tag => tag !== name)
        );
    }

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
                tags: selectedTags,
            });

            onClose();
        } catch {
            setError('Could not save the task. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    }

    const filteredSuggestions = availableTags.filter(tag => {
        const matchesInput = tag.name.includes(tagInput.toLowerCase());

        const alreadySelected = selectedTags.includes(tag.name);

        return matchesInput && !alreadySelected;
    });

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

                    <div className="tagInputSection">

                        <label>Tags</label>

                        <div className="selectedTags">
                            {selectedTags.map(tag => (
                                <span key={tag} className="tagChip">
                                    {tag}

                                    <button
                                        type="button"
                                        onClick={() => removeTag(tag)}
                                        aria-label={`Remove ${tag}`}
                                    >
                                        ×
                                    </button>
                                </span>
                            ))}
                        </div>

                        <input
                            className="tagInput"
                            type="text"
                            placeholder="Add a tag..."
                            value={tagInput}
                            onChange={event => setTagInput(event.target.value)}
                            onKeyDown={event => {
                                if (event.key === 'Enter') {
                                    event.preventDefault();
                                    addTag(tagInput);
                                }
                            }}
                        />

                        {tagInput.trim() && (
                            <div className="tagSuggestions">

                                {filteredSuggestions.map(tag => (
                                    <button
                                        type="button"
                                        key={tag.id}
                                        onClick={() => addTag(tag.name)}
                                    >
                                        {tag.name}
                                        <span>+</span>
                                    </button>
                                ))}

                                {!availableTags.some(
                                    tag => tag.name === tagInput.trim().toLowerCase()
                                ) && (
                                        <button
                                            type="button"
                                            onClick={() => addTag(tagInput)}
                                        >
                                            Create "{tagInput.trim()}"
                                            <span>+</span>
                                        </button>
                                    )}

                            </div>
                        )}

                    </div>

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