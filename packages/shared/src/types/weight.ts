export interface WeightRecord {
  id: string;
  userId: string;
  weight: number;
  date: string;
  note: string | null;
  createdAt: string;
}

export interface CreateWeightRecordDto {
  weight: number;
  date: string;
  note?: string;
}
