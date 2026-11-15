import { useEffect, useState } from 'react';

import type { Task } from './types/Task';
import { getTasks, createTask, updateTaskCompletion, deleteTask } from './services/taskApi';
import CreateTaskDialog from './components/CreateTaskDialog';
import type { CreateTaskRequest } from './services/taskApi';

function App() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [error, setError] = useState('');
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

    useEffect(() => {
        getTasks()
            .then(setTasks)
            .catch(() => setError('Failed to load tasks'));
    }, []);

    async function handleCreateTask(taskData: CreateTaskRequest) {
        const newTask = await createTask(taskData);

        setTasks((currentTasks) => [...currentTasks, newTask]);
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

            <button onClick={() => setIsCreateDialogOpen(true)}>
                Create task
            </button>

            {isCreateDialogOpen && (
                <CreateTaskDialog
                    onClose={() => setIsCreateDialogOpen(false)}
                    onCreate={handleCreateTask}
                />
            )}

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