export interface PushSubscription {
  id: string;
  userId: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  userAgent: string | null;
  createdAt: string;
}

export interface SubscribePushDto {
  endpoint: string;
  p256dh: string;
  auth: string;
  userAgent?: string;
}
