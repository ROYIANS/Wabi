export interface HabitTemplate {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  frequency: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface HabitLog {
  id: string;
  userId: string;
  habitId: string;
  date: string;
  completed: boolean;
  note: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface DailyChecklist {
  date: string;
  habits: Array<{
    template: HabitTemplate;
    log: HabitLog | null;
  }>;
  completionRate: number;
}

export interface CreateHabitTemplateDto {
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  frequency?: string;
  order?: number;
}

export interface UpdateHabitTemplateDto {
  name?: string;
  description?: string;
  icon?: string;
  color?: string;
  frequency?: string;
  order?: number;
  isActive?: boolean;
}

export interface CompleteHabitDto {
  habitId: string;
  date: string;
  note?: string;
}
