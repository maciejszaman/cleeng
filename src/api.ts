import express, { Request, Response } from "express";
import * as Types from "./types/types";

// "database"
const userPreferences = new Map<string, Types.UserPreferences>();

const parseTimeToMinutes = (timeStr: string): number => {
  const [hours = 0, minutes = 0] = timeStr.split(":").map(Number);
  return hours * 60 + minutes;
};

const getMinutesFromTimestamp = (timestamp: string): number => {
  const date = new Date(timestamp);
  return date.getUTCHours() * 60 + date.getUTCMinutes();
};

export const isWithinDNDWindow = (
  timestamp: string,
  dndWindow: Types.DNDWindow
): boolean => {
  const eventMinutes = getMinutesFromTimestamp(timestamp);
  const startMinutes = parseTimeToMinutes(dndWindow.start);
  const endMinutes = parseTimeToMinutes(dndWindow.end);

  if (startMinutes > endMinutes) {
    return eventMinutes >= startMinutes || eventMinutes <= endMinutes;
  } else {
    return eventMinutes >= startMinutes && eventMinutes <= endMinutes;
  }
};

const shouldNotifyUser = (
  event: Types.IncomingEvent,
  preferences: Types.UserPreferences
): Types.NotificationDecision => {
  const eventSetting = preferences.eventSettings[event.eventType];
  if (!eventSetting || !eventSetting.enabled) {
    return {
      decision: "DO_NOT_NOTIFY",
      reason: "USER_UNSUBSCRIBED_FROM_EVENT",
    };
  }

  if (isWithinDNDWindow(event.timestamp, preferences.dnd)) {
    return {
      decision: "DO_NOT_NOTIFY",
      reason: "DND_ACTIVE",
    };
  }

  return { decision: "PROCESS_NOTIFICATION" };
};

const isValidTimeFormat = (time: string): boolean => {
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(time);
};

const validatePreferences = (
  preferences: any
): preferences is Types.UserPreferences => {
  if (!preferences || typeof preferences !== "object") return false;

  if (!preferences.dnd || typeof preferences.dnd !== "object") return false;
  if (
    !isValidTimeFormat(preferences.dnd.start) ||
    !isValidTimeFormat(preferences.dnd.end)
  )
    return false;

  if (
    !preferences.eventSettings ||
    typeof preferences.eventSettings !== "object"
  )
    return false;

  for (const [eventType, setting] of Object.entries(
    preferences.eventSettings
  )) {
    if (
      !setting ||
      typeof setting !== "object" ||
      typeof (setting as any).enabled !== "boolean"
    ) {
      return false;
    }
  }

  return true;
};

const validateEvent = (event: any): event is Types.IncomingEvent => {
  if (!event || typeof event !== "object") return false;

  const requiredFields = ["eventId", "userId", "eventType", "timestamp"];
  for (const field of requiredFields) {
    if (!event[field] || typeof event[field] !== "string") return false;
  }

  try {
    const date = new Date(event.timestamp);
    return !isNaN(date.getTime());
  } catch {
    return false;
  }
};

// express routes

const app = express();
app.use(express.json());

app.get("/preferences/:userId", (req: Request, res: Response) => {
  const { userId } = req.params;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  const preferences = userPreferences.get(userId);

  if (!preferences) {
    return res.status(404).json({ error: "User preferences not found" });
  }

  return res.json(preferences);
});

app.post("/preferences/:userId", (req: Request, res: Response) => {
  const { userId } = req.params;
  const preferences = req.body;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  if (!validatePreferences(preferences)) {
    return res.status(400).json({ error: "Invalid preferences format" });
  }

  userPreferences.set(userId, preferences);
  return res.status(201).json({ message: "Preferences saved successfully" });
});

app.post("/events", (req: Request, res: Response) => {
  const event = req.body;

  if (!validateEvent(event)) {
    return res.status(400).json({ error: "Invalid event format" });
  }

  const preferences = userPreferences.get(event.userId);

  if (!preferences) {
    return res.status(404).json({ error: "User preferences not found" });
  }

  const decision = shouldNotifyUser(event, preferences);

  if (decision.decision === "PROCESS_NOTIFICATION") {
    return res.status(202).json(decision);
  } else {
    return res.status(200).json(decision);
  }
});

app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

app.use((err: Error, req: Request, res: Response, next: Function) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

app.use((req: Request, res: Response) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// server

const PORT = process.env.PORT || 3000;

const startServer = () => {
  app.listen(PORT, () => {
    console.log(`Notification preference service running on port ${PORT}`);
  });
};

export { app, startServer };

if (require.main === module) {
  startServer();
}
