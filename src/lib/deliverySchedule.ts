/**
 * Delivery runs go out at 9 am, 12 pm, 3 pm and 6 pm WAT. Keep this in step
 * with getDeliveryWindow in ojarun-backend-whatsapp (src/webhooks/delivery.util.ts):
 *   7:00 am – 9:59 am  → 12 pm today
 *   10:00 am – 12:59 pm → 3 pm today
 *   1:00 pm – 3:59 pm  → 6 pm today
 *   4:00 pm – midnight → 9 am tomorrow
 *   midnight – 6:59 am → 9 am today (the "next day" run for overnight orders)
 */
export interface DeliverySlot {
  time: "9 am" | "12 pm" | "3 pm" | "6 pm";
  day: "today" | "tomorrow";
  /** e.g. "12 pm today" */
  label: string;
}

export const DELIVERY_TIMES = ["9 am", "12 pm", "3 pm", "6 pm"] as const;

/** Minutes since midnight in WAT (Africa/Lagos, UTC+1, no DST). */
function watMinutes(now: Date): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return hour * 60 + minute;
}

export function getDeliverySlot(now: Date = new Date()): DeliverySlot {
  const mins = watMinutes(now);
  const slot = (time: DeliverySlot["time"], day: DeliverySlot["day"]) => ({
    time,
    day,
    label: `${time} ${day}`,
  });

  if (mins < 7 * 60) return slot("9 am", "today");
  if (mins < 10 * 60) return slot("12 pm", "today");
  if (mins < 13 * 60) return slot("3 pm", "today");
  if (mins < 16 * 60) return slot("6 pm", "today");
  return slot("9 am", "tomorrow");
}

const RUN_HOURS: Record<DeliverySlot["time"], number> = {
  "9 am": 9,
  "12 pm": 12,
  "3 pm": 15,
  "6 pm": 18,
};

/** A specific run the customer can pick at checkout. */
export interface DeliveryOption extends DeliverySlot {
  /** Exact moment of the run (ISO), sent to the backend as deliveryAt. */
  at: string;
  /** e.g. "Sat 29 Nov" */
  dateLabel: string;
}

/** Today's date in WAT as [year, monthIndex, day]. */
function watToday(now: Date): [number, number, number] {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(now)
    .split("-")
    .map(Number);
  return [y, m - 1, d];
}

/** "Sat 29 Nov" in WAT. */
export function formatRunDate(at: Date | string): string {
  return new Date(at).toLocaleDateString("en-GB", {
    timeZone: "Africa/Lagos",
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

/**
 * Every run the customer may choose: from the earliest run (getDeliverySlot)
 * through the rest of today and all of tomorrow. The first is the default.
 * Keep in step with getDeliveryRuns in the backend's delivery.util.ts.
 */
export function getDeliveryOptions(now: Date = new Date()): DeliveryOption[] {
  const earliest = getDeliverySlot(now);
  const [y, m, d] = watToday(now);
  const options: DeliveryOption[] = [];

  (["today", "tomorrow"] as const).forEach((day, offset) => {
    if (earliest.day === "tomorrow" && day === "today") return;
    for (const time of DELIVERY_TIMES) {
      if (day === earliest.day && RUN_HOURS[time] < RUN_HOURS[earliest.time]) {
        continue;
      }
      // WAT is UTC+1 all year.
      const at = new Date(Date.UTC(y, m, d + offset, RUN_HOURS[time] - 1));
      options.push({
        time,
        day,
        label: `${time} ${day}`,
        at: at.toISOString(),
        dateLabel: formatRunDate(at),
      });
    }
  });

  return options;
}

/** The option at `at` if it can still be picked, otherwise the earliest run. */
export function resolveDeliveryOption(
  at: string | null,
  now: Date = new Date(),
): DeliveryOption {
  const options = getDeliveryOptions(now);
  return options.find((o) => o.at === at) ?? options[0];
}

