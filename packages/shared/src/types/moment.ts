export interface Moment {
  id: string;
  userId: string;
  content: string;
  images: string[];
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CreateMomentDto {
  content: string;
  images?: string[];
  isPublic?: boolean;
}

export interface UpdateMomentDto {
  content?: string;
  images?: string[];
  isPublic?: boolean;
}
