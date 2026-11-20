export type SortField = 'none' | 'completion' | 'title' | 'dueDate' | 'priority';

export type SortDirection = 'asc' | 'desc';

export interface SortOption {
    field: SortField;
    direction: SortDirection;
}