import { useEffect, useState, useMemo } from 'react';

import type { Task } from './types/Task';
import { getTasks, createTask, updateTask, updateTaskCompletion, deleteTask } from './services/taskApi';
import TaskModal from './components/TaskModal';
import type { CreateTaskRequest } from './services/taskApi';
import { sortTasks } from './utils/sortTasks';
import type { SortField, SortDirection } from './types/TaskSorting';
import type { SortOption } from './types/TaskSorting';

import wrench from './assets/wrench.svg';

import "./App.css"

function App() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [error, setError] = useState('');
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [expandedTaskId, setExpandedTaskId] = useState<number | null>(null);
    const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
    const [sortOption, setSortOption] = useState<SortOption>({
        field: 'none',
        direction: 'asc',
    });

    const sortedTasks = useMemo(
        () => sortTasks(tasks, sortOption),
        [tasks, sortOption]
    );

    useEffect(() => {
        getTasks()
            .then(setTasks)
            .catch(() => setError('Failed to load tasks'));
    }, []);

    function handleTaskExpand(taskId: number) {
        setExpandedTaskId((currentId) =>
            currentId === taskId ? null : taskId
        );
    }

    function handleSortChange(value: string) {
        const [field, direction] = value.split('-') as [
            SortField,
            SortDirection
        ];

        setSortOption({ field, direction });
    }

    async function handleSaveTask(taskData: CreateTaskRequest) {
        if (taskToEdit) {
            // Update existing task
            const updatedTask = await updateTask(taskToEdit.id, taskData);

            setTasks((currentTasks) =>
                currentTasks.map((task) =>
                    task.id === updatedTask.id ? updatedTask : task
                )
            );
        } else {
            // Create new task
            const newTask = await createTask(taskData);

            setTasks((currentTasks) => [...currentTasks, newTask]);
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
            <h1>Organizer</h1>

            {(isCreateDialogOpen || taskToEdit !== null)&&(
                <TaskModal
                    key={taskToEdit?.id ?? 'new-task'}
                    task={taskToEdit ?? undefined}
                    onClose={() => { setIsCreateDialogOpen(false); setTaskToEdit(null); }}
                    onSubmit={handleSaveTask}
                />
            )}

            {error && <p style={{ color: 'red' }}>{error}</p>}

            <div className="sorting-control">
                <label htmlFor="task-sort">Sort by:</label>

                <select
                    id="task-sort"
                    value={`${sortOption.field}-${sortOption.direction}`}
                    onChange={(event) => handleSortChange(event.target.value)}
                >
                    <option value="none-asc">Default order</option>

                    <option value="completion-asc">Incomplete first</option>
                    <option value="completion-desc">Completed first</option>

                    <option value="title-asc">Title (A-Z)</option>
                    <option value="title-desc">Title (Z-A)</option>

                    <option value="dueDate-asc">Due date (earliest first)</option>
                    <option value="dueDate-desc">Due date (latest first)</option>

                    <option value="priority-asc">Priority (Low-Critical)</option>
                    <option value="priority-desc">Priority (Critical-Low)</option>
                </select>
            </div>

            <table className="taskList">
                <thead>
                <tr className="taskList-Header">
                    <td className="listHeader-CheckBox">
                    
                    </td>
                    <td className="listHeader-Title">
                        Title
                    </td>
                    <td className="listHeader-Priority">
                        Priority
                    </td>
                    <td className="listHeader-Date">
                        Due Date
                    </td>
                    <td className="listHeader-Remove">
                            <button onClick={() => {
                                setTaskToEdit(null);
                                setIsCreateDialogOpen(true);
                            }} className="createTaskButton">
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
                </thead>
                <tbody>
                {sortedTasks.map((task) => {
                    const isExpanded = expandedTaskId === task.id;

                    return (
                    <> 
                        <tr className="task" onClick={() => {handleTaskExpand(task.id);}}>
                        <td className="task-CheckBox">
                            <input
                                className="task-CheckBoxInput"
                                type="checkbox"
                                checked={task.completed}
                                onClick={(event) => event.stopPropagation()}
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
                        <td className="task-Priority">
                            <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>
                                {task.priority.charAt(0) +
                                    task.priority.slice(1).toLowerCase()}
                            </span>
                        </td>
                        <td className="task-Date">
                            {task.dueDate || '-'}
                        </td>
                        <td className="task-Remove">
                            <button onClick={(event) => { event.stopPropagation(); handleDelete(task.id); }} className="task-RemoveButton">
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

                        {isExpanded && (
                            <tr>
                                <td colSpan={4} className="task-Description">
                                        {task.description || 'No description provided.'}
                                </td>
                                <td className="modifySpace">
                                        <button className="task-modifyButton" onClick={(event) => {
                                            event.stopPropagation();
                                            setTaskToEdit(task);
                                        }}>
                                         <img
                                             src={wrench}
                                             alt="Modify"
                                             width="18"
                                             height="18"
                                         />
                                     </button>
                                </td>
                            </tr>
                        )} 
                    </>
                    )
                })}
                </tbody>
            </table>
        </main>
    );
}

export default App;