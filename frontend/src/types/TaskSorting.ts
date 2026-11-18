export type SortField = 'none' | 'completion' | 'title' | 'dueDate';

export type SortDirection = 'asc' | 'desc';

export interface SortOption {
    field: SortField;
    direction: SortDirection;
}