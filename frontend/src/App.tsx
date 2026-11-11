import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

import type { Task } from './types/Task';
import { getTasks, createTask, updateTaskCompletion, deleteTask } from './services/taskApi';

function App() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        getTasks()
            .then(setTasks)
            .catch(() => setError('Failed to load tasks'));
    }, []);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const title = newTaskTitle.trim();

        if (!title) return;

        try {
            const task = await createTask(title);

            setTasks((previousTasks) => [...previousTasks, task]);
            setNewTaskTitle('');
            setError('');
        } catch {
            setError('Failed to create task');
        }
    }

    async function handleCompletionChange(task: Task) {
        try {
            const updatedTask = await updateTaskCompletion(task.id, !task.completed);

            setTasks((previousTasks) =>
                previousTasks.map((previousTask) =>
                    previousTask.id == updatedTask.id ? updatedTask : previousTask));

            setError('');
        } catch {
            setError('Failed to update task');
        }
    }

    async function handleDelete(taskId: number) {
        try {
            await deleteTask(taskId);

            setTasks((previousTasks) =>
                previousTasks.filter((task) => task.id !== taskId)
            );

            setError('');
        } catch {
            setError('Failed to delete task');
        }
    }

    return (
        <main>
            <h1>My Organizer</h1>

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Enter task title"
                    value={newTaskTitle}
                    onChange={(event) => setNewTaskTitle(event.target.value)}
                />

                <button type="submit">Add Task</button>
            </form>

            {error && <p style={{ color: 'red' }}>{error}</p>}

            <h2>Tasks</h2>

            <ul>
                {tasks.map((task) => (
                    <li key={task.id}>
                        <input
                            type="checkbox"
                            checked={task.completed}
                            onChange={() => handleCompletionChange(task)}
                        />
                        <span
                            style={{
                                textDecoration: task.completed
                                    ? 'line-through'
                                    : 'none',
                            }}
                        >
                            {task.title}
                        </span>
                        <button onClick={() => handleDelete(task.id)}>
                            Delete
                        </button>
                    </li>
                ))}
            </ul>
        </main>
    );
}

export default App;