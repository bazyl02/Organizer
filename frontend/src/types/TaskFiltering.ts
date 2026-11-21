export type FilterCompletion = 'ALL' | 'COMPLETED' | 'INCOMPLETE';
export type FilterPriority = 'ALL' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type FilterDate = 'ALL' | 'OVERDUE' | 'TODAY' | 'UPCOMING' | 'NO_DATE';

export interface FilterOption {
    completion: FilterCompletion;
    priority: FilterPriority;
    date: FilterDate;
}