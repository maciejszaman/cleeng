export interface DNDWindow {
  start: string;
  end: string;
}

export interface EventSetting {
  enabled: boolean;
}

export interface UserPreferences {
  dnd: DNDWindow;
  eventSettings: Record<string, EventSetting>;
}

export interface IncomingEvent {
  eventId: string;
  userId: string;
  eventType: string;
  timestamp: string;
}

export interface NotificationDecision {
  decision: "PROCESS_NOTIFICATION" | "DO_NOT_NOTIFY";
  reason?: "DND_ACTIVE" | "USER_UNSUBSCRIBED_FROM_EVENT";
}
