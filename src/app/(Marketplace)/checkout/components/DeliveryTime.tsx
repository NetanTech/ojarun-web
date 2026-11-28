"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import { DeliveryOption, getDeliveryOptions } from "@/lib/deliverySchedule";

const ClockIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9.25" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M12 7.5V12l3 2"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Current time, refreshed every 30s; null while rendering on the server. */
const subscribeClock = (onTick: () => void) => {
  const id = window.setInterval(onTick, 30_000);
  return () => window.clearInterval(id);
};
const readClock = () => Math.floor(Date.now() / 30_000) * 30_000;
const readServerClock = () => null;

interface Props {
  /** Chosen run (ISO); null means "earliest". */
  value: string | null;
  onChange: (at: string) => void;
}

/**
 * Lets the customer pick a delivery run: the earliest one an order placed now
 * can make (the default), or any later run today or tomorrow. Options are
 * re-read every 30s; if the chosen run passes its cutoff, the earliest run is
 * selected instead.
 */
const DeliveryTime = ({ value, onChange }: Props) => {
  const nowMs = useSyncExternalStore(subscribeClock, readClock, readServerClock);
  // Runs depend on the customer's clock, so they're only worked out in the browser.
  const options = nowMs == null ? [] : getDeliveryOptions(new Date(nowMs));
  const selected = options.find((o) => o.at === value) ?? options[0];

  useEffect(() => {
    if (selected && value !== selected.at) onChange(selected.at);
  }, [value, selected, onChange]);

  const days = (["today", "tomorrow"] as const)
    .map((day) => ({ day, runs: options.filter((o) => o.day === day) }))
    .filter((group) => group.runs.length > 0);

  const renderRun = (option: DeliveryOption, earliest: boolean) => {
    const isSelected = option.at === selected?.at;
    return (
      <label
        key={option.at}
        className={`flex flex-col items-center border rounded-xl px-4 py-2 cursor-pointer min-w-20 ${
          isSelected ? "border-primary bg-primary/5" : "border-[#E7E7E7]"
        }`}
      >
        <input
          type="radio"
          name="delivery-time"
          value={option.at}
          checked={isSelected}
          onChange={() => onChange(option.at)}
          className="sr-only"
        />
        <span className="body-medium font-medium">{option.time}</span>
        {earliest && (
          <span className="text-grey-300 body-small">Earliest</span>
        )}
      </label>
    );
  };

  return (
    <fieldset className="flex flex-col gap-2 items-start w-full">
      <legend className="font-medium mb-2">Delivery time</legend>
      <div className="flex flex-col gap-4 w-full border border-[#E7E7E7] rounded-xl p-4">
        <div className="flex items-center gap-3">
          <ClockIcon />
          <p className="body-medium font-medium">
            {selected ? `Scheduled for ${selected.label}` : "Loading delivery times…"}
          </p>
        </div>

        {days.map(({ day, runs }) => (
          <div key={day} className="flex flex-col gap-2">
            <p className="text-grey-300 body-small">
              {day === "today" ? "Today" : "Tomorrow"} · {runs[0].dateLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {runs.map((run) => renderRun(run, run.at === options[0].at))}
            </div>
          </div>
        ))}

        <p className="text-grey-300 body-small">
          We deliver at 9 am, 12 pm, 3 pm and 6 pm. The earliest time is the
          soonest we can shop and bring your order.
        </p>
      </div>
    </fieldset>
  );
};

export default DeliveryTime;
