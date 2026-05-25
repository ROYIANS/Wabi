export type ScheduleItemType = 'task' | 'event' | 'reminder';
export type ScheduleItemStatus = 'pending' | 'done' | 'skipped';

export interface ScheduleItem {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  startAt: string;
  endAt: string | null;
  allDay: boolean;
  type: ScheduleItemType;
  status: ScheduleItemStatus;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface ScheduleAdjustment {
  id: string;
  scheduleId: string;
  originalData: Record<string, unknown>;
  newData: Record<string, unknown>;
  reason: string;
  adjustedBy: string;
  createdAt: string;
}

export interface CreateScheduleItemDto {
  title: string;
  description?: string;
  startAt: string;
  endAt?: string;
  allDay?: boolean;
  type?: ScheduleItemType;
}

export interface UpdateScheduleItemDto {
  title?: string;
  description?: string;
  startAt?: string;
  endAt?: string;
  allDay?: boolean;
  type?: ScheduleItemType;
  status?: ScheduleItemStatus;
}
