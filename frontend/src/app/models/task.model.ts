export type PriorityLevel = 'low' | 'medium' | 'high';

export interface Task {
  id: number;
  title: string;
  description?: string;
  priority: PriorityLevel;
  completed: boolean;
  priority_score: number;
  created_at: string;
  updated_at?: string;
}

export interface TaskCreate {
  title: string;
  description?: string;
  priority: PriorityLevel;
}

export interface TaskUpdate {
  title?: string;
  description?: string;
  priority?: PriorityLevel;
  completed?: boolean;
}

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  by_priority: Record<PriorityLevel, number>;
}

export const PRIORITY_CONFIG: Record<PriorityLevel, { label: string; color: string; icon: string }> = {
  low:    { label: 'Baja',  color: 'secondary', icon: 'chevron-down-outline' },
  medium: { label: 'Media', color: 'warning',   icon: 'remove-outline'       },
  high:   { label: 'Alta',  color: 'danger',    icon: 'trending-up-outline'  },
};
