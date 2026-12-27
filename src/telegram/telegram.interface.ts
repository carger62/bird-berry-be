export interface MotionNotification {
  recordedAt: Date;
  videoUrl: string;
}

export interface TelegramUsers {
  subscribers: string[];
  invites: string[];
}
