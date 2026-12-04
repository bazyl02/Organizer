import { useEffect, useState, useMemo, useRef } from 'react';

import type { Task, Tag } from './types/Task';
import { getTasks, createTask, updateTask, updateTaskCompletion, deleteTask, getTags } from './services/taskApi';
import TaskModal from './components/TaskModal';
import type { CreateTaskRequest } from './services/taskApi';
import { sortTasks } from './utils/sortTasks';
import type { SortField, SortDirection } from './types/TaskSorting';
import type { SortOption } from './types/TaskSorting';

import { filterTasks } from './utils/filterTasks';
import type { FilterCompletion, FilterPriority, FilterDate } from './types/TaskFiltering';
import type { FilterOption } from './types/TaskFiltering';

import CalendarModal from './components/CalendarModal';

import wrench from './assets/wrench.svg';

import SubtaskList from './components/SubtaskList';

import "./styles/themes.css"
import "./App.css"

function App() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [availableTags, setAvailableTags] = useState<Tag[]>([]);
    const [error, setError] = useState('');
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [isTagFilterOpen, setTagFilterOpen] = useState(false);
    const [expandedTaskId, setExpandedTaskId] = useState<number | null>(null);
    const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
    const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
    const [showCalendar, setShowCalendar] = useState(false);

    const [deletedTask, setDeletedTask] = useState<Task | null>(null);

    const deletionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const [timeLeft, setTimeLeft] = useState(100);
    const deletionDeadline = useRef<number | null>(null);

    type Theme = 'light' | 'dark';

    const [theme, setTheme] = useState<Theme>(() => {
        const savedTheme = localStorage.getItem('theme');

        return savedTheme === 'dark' ? 'dark' : 'light';
    });

    const [sortOption, setSortOption] = useState<SortOption>({
        field: 'none',
        direction: 'asc',
    });
    const [filterOption, setFilterOption] = useState<FilterOption>({
        completion: 'ALL',
        priority: 'ALL',
        date: 'ALL',
    });
    const [selectedTagFilters, setSelectedTagFilters] = useState<string[]>([]);

    const [searchQuery, setSearchQuery] = useState('');

    const searchedTasks = tasks.filter(task => {
        const query = searchQuery.toLowerCase();

        return (
            task.title.toLowerCase().includes(query) ||
            task.description.toLowerCase().includes(query)
        );
    });

    const filteredTasks = useMemo(
        () => filterTasks(searchedTasks, filterOption, selectedTagFilters),
        [searchedTasks, filterOption, selectedTagFilters]
    );

    const sortedTasks = useMemo(
        () => sortTasks(filteredTasks, sortOption),
        [filteredTasks, sortOption]
    );

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => {
        async function loadData() {
            try {
                const [loadedTasks, loadedTags] = await Promise.all([
                    getTasks(),
                    getTags()
                ]);

                setTasks(loadedTasks);
                setAvailableTags(loadedTags);
            } catch (error) {
                console.error('Failed to load data:', error);
            }
        }

        loadData();
    }, []);

    function handleTaskExpand(taskId: number) {
        setExpandedTaskId((currentId) =>
            currentId === taskId ? null : taskId
        );
    }

    function handleFilterChange(valueCompletion: string, valuePriority: string, valueDate: string) {
        const completion = valueCompletion as FilterCompletion;
        const priority = valuePriority as FilterPriority;
        const date = valueDate as FilterDate;

        setFilterOption({ completion, priority, date });
    }

    function handleSortChange(value: string) {
        const [field, direction] = value.split('-') as [
            SortField,
            SortDirection
        ];

        setSortOption({ field, direction });
    }

    async function handleUndoDeletion() {
        if (!deletedTask) return;

        if (deletionTimer.current) {
            clearTimeout(deletionTimer.current);
            deletionTimer.current = null;
        }

        setTasks(current => [...current, deletedTask]);

        setDeletedTask(null);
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

        const [updatedTasks, updatedTags] = await Promise.all([
            getTasks(),
            getTags()
        ]);

        setTasks(updatedTasks);
        setAvailableTags(updatedTags);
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

    useEffect(() => {
        if (!deletedTask) return;

        const interval = setInterval(() => {
            if (deletionDeadline.current === null) return;

            const remaining = Math.max(
                0,
                deletionDeadline.current - Date.now()
            );

            setTimeLeft((remaining / 5000) * 100);
        }, 50);

        return () => clearInterval(interval);
    }, [deletedTask]);

    async function handleDelete(task: Task) {

        if (deletionTimer.current) {
            clearTimeout(deletionTimer.current);
        }

        if (deletedTask) {
            deleteTask(deletedTask.id).catch(console.error);
        }

        // Remove the task from the visible list.
        setTasks(current =>
            current.filter(item => item.id !== task.id)
        );

        setDeletedTask(task);


        const deadline = Date.now() + 5000;
        deletionDeadline.current = deadline;
        setTimeLeft(100);


        deletionTimer.current = setTimeout(async () => {
            try {
                await deleteTask(task.id);

                setError('');
            } catch { 
                setError('Failed to delete task');

                // Restore the task if deletion failed.
                setTasks(current => [...current, task]);
            } finally {
                setDeletedTask(null);
                deletionTimer.current = null;
                deletionDeadline.current = null;
            }
        }, 5000);
    }

    return (
        <main className="mainScreen">
            <h1 className="mainLabel">Organizer</h1>

            {(isCreateDialogOpen || taskToEdit !== null)&&(
                <TaskModal
                    key={taskToEdit?.id ?? 'new-task'}
                    task={taskToEdit ?? undefined}
                    availableTags={availableTags}
                    onClose={() => { setIsCreateDialogOpen(false); setTaskToEdit(null); }}
                    onSubmit={handleSaveTask}
                />
            )}


            {(isDeleteDialogOpen || taskToDelete !== null) && (
                <div className="delete-confirmMain">
                    <div className="delete-confirmWin">
                        <h2>Delete task?</h2>
                        <div className="delete-confirmButtons">
                            <button className="delete-confirmButtonsYes" onClick={() => { setDeleteDialogOpen(false); handleDelete(taskToDelete); setTaskToDelete(null); }}>
                                Yes
                            </button>
                            <button className="delete-confirmButtonsNo" onClick={() => { setTaskToDelete(null); setDeleteDialogOpen(false); }}>
                                No
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showCalendar && (
                <CalendarModal
                    tasks={tasks}
                    onClose={() => setShowCalendar(false)}
                />
            )}

            {error && <p style={{ color: 'red' }}>{error}</p>}

            <div className="taskControls">
                <div className="searchRow">
                    <div className="searchInput">
                        <span className="searchIcon">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                            >
                                <circle cx="11" cy="11" r="8" />
                                <path d="m21 21-4.35-4.35" />
                            </svg>
                        </span>

                        <input
                            type="text"
                            placeholder="Search tasks..."
                            value={searchQuery}
                            onChange={event => setSearchQuery(event.target.value)}
                        />
                    </div>
                </div>

                {/* Filters section */}
                <div className="filtersSection">

                    <div className="filtersHeader">
                        <h3>Filter by</h3>

                        <button
                            className="clearFilters"
                            onClick={() => {
                                handleFilterChange("ALL", "ALL", "ALL");
                                setSelectedTagFilters([]);
                            }}
                        >
                            Clear filters
                        </button>
                    </div>

                    <div className="filtersRow">

                        <div className="filter">
                            <label htmlFor="completionFilter">Completion</label>
                            <select
                                id="completionFilter"
                                value={filterOption.completion}
                                onChange={event => handleFilterChange(event.target.value, filterOption.priority, filterOption.date)}
                            >
                                <option value="ALL">All</option>
                                <option value="COMPLETED">Completed</option>
                                <option value="INCOMPLETE">Incomplete</option>
                            </select>
                        </div>

                        <div className="filter">
                            <label htmlFor="priorityFilter">Priority</label>
                            <select
                                id="priorityFilter"
                                value={filterOption.priority}
                                onChange={event => handleFilterChange(filterOption.completion, event.target.value, filterOption.date)}
                            >
                                <option value="ALL">All</option>
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                                <option value="CRITICAL">Critical</option>
                            </select>
                        </div>

                        <div className="filter">
                            <label htmlFor="dueDateFilter">Due date</label>
                            <select
                                id="dueDateFilter"
                                value={filterOption.date}
                                onChange={event => handleFilterChange(filterOption.completion, filterOption.priority, event.target.value)}
                            >
                                <option value="ALL">All</option>
                                <option value="OVERDUE">Overdue</option>
                                <option value="TODAY">Due today</option>
                                <option value="UPCOMING">Upcoming</option>
                                <option value="NO_DATE">No due date</option>
                            </select>
                        </div>

                        <div className="filter">
                            <label>Tag</label>
                            <div className="tagFiltersMain">
                                <div className="tagFiltersButton" onClick={() => { setTagFilterOpen(!isTagFilterOpen) }}>
                                    <div>Select tags...</div>
                                </div>

                                {isTagFilterOpen && (<div className="tagFiltersList">
                                    {availableTags.map(tag => (
                                        <div className="tagFilterListItem">
                                            <input
                                                type="checkbox"
                                                checked={selectedTagFilters.includes(tag.name)}
                                                onChange={event => {
                                                    if (event.target.checked) {
                                                        setSelectedTagFilters(current => [
                                                            ...current,
                                                            tag.name
                                                        ]);
                                                    } else {
                                                        setSelectedTagFilters(current =>
                                                            current.filter(name => name !== tag.name)
                                                        );
                                                    }
                                                }} />
                                            <div>
                                                {tag.name}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>



                {/* Sorting and result count */}
                <div className="sortingRow">

                    <span className="taskCount">
                        Showing {sortedTasks.length} of {tasks.length} tasks
                    </span>

                    <div className="sortingControl">

                        {deletedTask !== null && (
                            <button
                                type="button"
                                className="undo-button"
                                style={{ '--progress': `${timeLeft}%` } as React.CSSProperties}
                                onClick={handleUndoDeletion}
                            >
                                Undo
                            </button>
                        )}


                        <button
                            type="button"
                            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                            className="themeButton"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="32"
                                height="32"
                                viewBox="0 0 32 32"
                                fill="none"
                                className={`theme-icon ${theme === 'dark' ? 'dark' : ''}`}
                            >
                                <g className="sun">
                                    <circle cx="16" cy="16" r="6"
                                        stroke="currentColor" stroke-width="2" />
                                    <path
                                        d="M16 3V6 M16 26V29 M3 16H6 M26 16H29
         M6.8 6.8L8.9 8.9 M23.1 23.1L25.2 25.2
         M25.2 6.8L23.1 8.9 M8.9 23.1L6.8 25.2"
                                        stroke="currentColor"
                                        stroke-width="2"
                                        stroke-linecap="round"
                                    />
                                </g>

                                <path className="moon"
                                    d="M23.5 20.5A11 11 0 0 1 11.5 8.5
       A11 11 0 1 0 23.5 20.5Z"
                                    fill="currentColor"
                                />
                            </svg>


                        </button>

                        <button
                            className="calendar-button"
                            type="button"
                            onClick={() => setShowCalendar(true)}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg"
                                width="32"
                                height="32"
                                viewBox="0 0 20 20"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="1.5"
                                stroke-linecap="round"
                                stroke-linejoin="round">
                                <rect x="2.5" y="4.5" width="15" height="13" rx="2" />
                                <path d="M6.5 2.5v4M13.5 2.5v4M2.5 8.5h15" />
                                <path d="M6.5 11.5h.01M10 11.5h.01M13.5 11.5h.01M6.5 14.5h.01M10 14.5h.01" />
                            </svg>
                        </button>

                        <label htmlFor="taskSorting">Sort by</label>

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
                </div>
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
                <>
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
                                    <button onClick={(event) => { event.stopPropagation(); setDeleteDialogOpen(true); setTaskToDelete(task); }} className="task-RemoveButton">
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
                                     <div>{task.description || 'No description provided.'}</div>
                                     <SubtaskList taskId={task.id} />
                                     <div className="taskTags">
                                         {task.tags.map(tag => (
                                             <span key={tag.id} className="tagChip">
                                                 {tag.name}
                                             </span>
                                         ))}
                                     </div>
                                        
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
                    {sortedTasks.length === 0 && (
                        <tr>
                            <td colSpan={5}>
                                <label>No tasks here! Go add some :D</label>
                            </td>
                        </tr>
                    )}
                </>
                </tbody>
            </table>
        </main>
    );
}

export default App;