// time format: YYYY-MM-DD (for example english Canada format)
export function getTodayInputValue() {
  return new Date().toLocaleDateString("en-CA");
}

// save as date with time into ISO string
export function toDeadlineDate(date: string, time: string) {
  if (!date || !time) return null;
  const deadline = new Date(`${date}T${time}`);
  return Number.isNaN(deadline.getTime()) ? null : deadline;
}

// ISO date-time to string
export function formatDateTime(value: string) {
  return new Date(value).toLocaleString();
}
