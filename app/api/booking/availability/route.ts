import { bookableDates, timeLabel } from "@/lib/booking";
import { getFreshContent } from "@/lib/server/content-store";
import { slotHolders } from "@/lib/server/booking-store";

// Which days and times can a student pick right now? Computed on the server in Pakistan time,
// so the visitor's own clock (or time zone) never decides what is bookable.
export async function GET() {
  const { settings } = await getFreshContent();
  const dates = bookableDates();
  const holders = await slotHolders(dates, settings.times);
  const days = dates.map((date) => {
    const slots = settings.times.map((time) => ({ time, label: timeLabel(time), available: !holders[date]?.[time] }));
    return { date, available: slots.some((s) => s.available), slots };
  });
  return Response.json(
    { days, fee: { eur: settings.feeEur, pkr: settings.feeEur * settings.pkrPerEur } },
    { headers: { "Cache-Control": "no-store" } },
  );
}
