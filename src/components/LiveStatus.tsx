import { useEffect, useState } from "react";
import { profile } from "../data/portfolio";

// Shows Christopher's local time and a playful guess at what he's doing right now.
const TZ = "Asia/Manila";

function statusFor(hour: number): { text: string; online: boolean } {
  if (hour < 6) return { text: "Probably asleep", online: false };
  if (hour < 8) return { text: "Starting the day", online: true };
  if (hour < 12) return { text: "In class or coding", online: true };
  if (hour < 13) return { text: "On lunch break", online: true };
  if (hour < 18) return { text: "Building something", online: true };
  if (hour < 22) return { text: "Online, replies fast", online: true };
  return { text: "Winding down", online: false };
}

export default function LiveStatus() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const time = now.toLocaleTimeString("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" });
  const hour = parseInt(now.toLocaleString("en-US", { timeZone: TZ, hour: "numeric", hour12: false }), 10) % 24;
  const { text, online } = statusFor(hour);
  const place = profile.location.split(",")[0];

  return (
    <div className="min-w-0">
      <p className="truncate text-xs text-fg/80">
        {time} in {place}
      </p>
      <p className="flex items-center gap-1.5 text-[11px] text-soft">
        <span className={online ? "pulse-dot" : "size-[7px] rounded-full bg-soft/60"} />
        {text}
      </p>
    </div>
  );
}
