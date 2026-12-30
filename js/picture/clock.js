// Which of the 4 looks of the sky it is now.
export function timeOfDay(hour = new Date().getHours()) {
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 17) return 'day';
  return hour >= 17 && hour < 20 ? 'sunset' : 'night';
}
