import { useEffect, useMemo, useState } from 'react';
import type {Task } from "../types/Task"

import "./CalendarModal.css"

interface CalendarProps {
    tasks: Task[];
    onClose: () => void;
}

const weekdays = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday'
];

function formatDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function CalendarModal({ tasks, onClose }: CalendarProps)
{
    const [currentMonth, setCurrentMonth] = useState(() => {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), 1);
    });

    // Close the modal when Escape is pressed.
    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                onClose();
            }
        }

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose]);

    const todayKey = formatDateKey(new Date());

    const tasksByDate = useMemo(() => {
        const result: Record<string, Task[]> = {};

        tasks.forEach(task => {
            if (!task.dueDate) return;

            if (!result[task.dueDate]) {
                result[task.dueDate] = [];
            }

            result[task.dueDate].push(task);
        });

        return result;
    }, [tasks]);

    const calendarDays = useMemo(() => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();

        const firstDay = new Date(year, month, 1);

        // Convert Sunday-based index to Monday-based index.
        const startOffset = (firstDay.getDay() + 6) % 7;

        const gridStart = new Date(year, month, 1 - startOffset);

        return Array.from({ length: 42 }, (_, index) => {
            const date = new Date(
                gridStart.getFullYear(),
                gridStart.getMonth(),
                gridStart.getDate() + index
            );

            return {
                date,
                key: formatDateKey(date),
                isCurrentMonth: date.getMonth() === month,
                isToday: formatDateKey(date) === todayKey
            };
        });
    }, [currentMonth, todayKey]);

    function changeMonth(offset: number) {
        setCurrentMonth(previous =>
            new Date(
                previous.getFullYear(),
                previous.getMonth() + offset,
                1
            )
        );
    }

    function goToToday() {
        const today = new Date();
        setCurrentMonth(
            new Date(today.getFullYear(), today.getMonth(), 1)
        );
    }

    const monthLabel = currentMonth.toLocaleDateString(undefined, {
        month: 'long',
        year: 'numeric'
    });

    return (
        <div
            className="calendar-backdrop"
            onClick={onClose}
        >
            <div
                className="calendar-modal"
                role="dialog"
                aria-modal="true"
                aria-label="Task calendar"
                onClick={event => event.stopPropagation()}
            >
                <div className="calendar-header">
                    <h2>Calendar</h2>

                    <button
                        type="button"
                        className="calendar-close"
                        onClick={onClose}
                        aria-label="Close calendar"
                    >
                        ×
                    </button>
                </div>

                <div className="calendar-navigation">
                    <div className="calendar-month-navigation">
                        <button
                            type="button"
                            onClick={() => changeMonth(-1)}
                            aria-label="Previous month"
                        >
                            ‹
                        </button>

                        <h3>{monthLabel}</h3>

                        <button
                            type="button"
                            onClick={() => changeMonth(1)}
                            aria-label="Next month"
                        >
                            ›
                        </button>
                    </div>

                    <button
                        type="button"
                        className="calendar-today-button"
                        onClick={goToToday}
                    >
                        Today
                    </button>
                </div>

                <div className="calendar-grid">
                    {weekdays.map(day => (
                        <div className="calendar-weekday" key={day}>
                            {day}
                        </div>
                    ))}

                    {calendarDays.map(({ date, key, isCurrentMonth, isToday }) => {
                        const dayTasks = tasksByDate[key] ?? [];

                        return (
                            <div
                                className={[
                                    'calendar-day',
                                    !isCurrentMonth && 'outside-month',
                                    isToday && 'today'
                                ].filter(Boolean).join(' ')}
                                key={key}
                            >
                                <span className="calendar-day-number">
                                    {date.getDate()}
                                </span>

                                <div className="calendar-day-tasks">
                                    {dayTasks.map(task => (
                                        <div
                                            key={task.id}
                                            className={[
                                                'calendar-task',
                                                task.completed && 'completed'
                                            ].filter(Boolean).join(' ')}
                                            title={task.title}
                                        >
                                            {task.title}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export default CalendarModal;