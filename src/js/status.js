// "Open now" line, worked out in the restaurant's time zone whatever the visitor's is.
const clock = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
const OPENS = 10 * 60;
const CLOSES = 22 * 60;

// Easter Sunday as [month, day] (Gregorian computus).
export function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100;
  const d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  return [Math.floor((h + l - 7 * m + 114) / 31), ((h + l - 7 * m + 114) % 31) + 1];
}

// Fourth Thursday of November.
export function thanksgiving(y) {
  const first = new Date(Date.UTC(y, 10, 1)).getUTCDay();
  return [11, 22 + ((4 - first + 7) % 7)];
}

export function holiday(y, month, day) {
  if (month === 12 && day === 25) return 'Christmas';
  const [tm, td] = thanksgiving(y);
  if (month === tm && day === td) return 'Thanksgiving';
  const [em, ed] = easter(y);
  if (month === em && day === ed) return 'Easter';
  return null;
}

export function statusAt(date) {
  const p = {};
  for (const part of clock.formatToParts(date)) if (part.type !== 'literal') p[part.type] = Number(part.value);
  const today = holiday(p.year, p.month, p.day);
  if (today) return `Closed today for ${today}`;
  const minutes = p.hour * 60 + p.minute;
  if (minutes < OPENS) return 'Opens at 10:00 am';
  if (minutes < CLOSES) return 'Open now, until 10:00 pm';
  const next = new Date(Date.UTC(p.year, p.month - 1, p.day + 1));
  const tomorrow = holiday(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate());
  return tomorrow ? `Closed now, and tomorrow for ${tomorrow}` : 'Closed now. Opens at 10:00 am tomorrow';
}

export function startStatus() {
  const spots = document.querySelectorAll('[data-status]');
  const update = () => {
    const text = statusAt(new Date());
    for (const el of spots) {
      el.textContent = text;
      el.hidden = false;
    }
  };
  update();
  setInterval(update, 30_000);
  document.addEventListener('visibilitychange', () => document.hidden || update());
}
