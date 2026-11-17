import { useEffect, useState } from 'react';

import type { Task } from './types/Task';
import { getTasks, createTask, updateTaskCompletion, deleteTask } from './services/taskApi';
import CreateTaskModal from './components/CreateTaskModal';
import type { CreateTaskRequest } from './services/taskApi';

import "./App.css"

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
            <h1>Organizer</h1>

            {isCreateDialogOpen && (
                <CreateTaskModal
                    onClose={() => setIsCreateDialogOpen(false)}
                    onCreate={handleCreateTask}
                />
            )}

            {error && <p style={{ color: 'red' }}>{error}</p>}

            <table className="taskList">
                <tr className="taskList-Header">
                    <td className="listHeader-CheckBox">
                    
                    </td>
                    <td className="listHeader-Title">
                        Title
                    </td>
                    <td className="listHeader-Date">
                        Due Date
                    </td>
                    <td className="listHeader-Remove">
                        <button onClick={() => setIsCreateDialogOpen(true)} className="createTaskButton">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M12 5v14" />
                                <path d="M5 12h14" />
                            </svg>
                        </button>
                    </td>
                </tr>
                {tasks.map((task) => (
                    <tr className="task">
                        <td className="task-CheckBox">
                            <input
                                className="task-CheckBoxInput"
                                type="checkbox"
                                checked={task.completed}
                                onChange={() => handleCompletionChange(task)}
                            />
                        </td>
                        <td className="task-Title">
                            <span
                                style={{
                                    textDecoration: task.completed
                                        ? 'line-through'
                                        : 'none',
                                }} className="task-TitleText"
                            >
                                {task.title}
                            </span>
                        </td>
                        <td className="task-Date">
                            {task.dueDate}
                        </td>
                        <td className="task-Remove">
                            <button onClick={() => handleDelete(task.id)} className="task-RemoveButton">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M3 6h18" />
                                    <path d="M8 6V4h8v2" />
                                    <path d="M19 6l-1 14H6L5 6" />
                                    <path d="M10 11v6" />
                                    <path d="M14 11v6" />
                                </svg>
                            </button>
                        </td>
                    </tr>
                ))}

            </table>
        </main>
    );
}

export default App;