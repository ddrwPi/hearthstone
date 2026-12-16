// The year's festivals (story/world.md §7, "The calendar"). No imports: the lint script and the engine read it.
//
// Every festival has a date. Whether it is kept that year depends on its `state`:
//   kept    : the town holds it every year (Harvest Weigh, which Tobin holds alone; Quiet Day)
//   quiet   : held quietly by a few families (Lanternfall at game start)
//   lapsed  : not held, until it is restored (The Board side story, story/side_stories.md: save.festivals[id])
//   replaced: the Council holds something else that day (Highfire, now the Great Assay)
// A festival that is held is `time.festival` that day; any festival's date is `time.festivalDay`, held or not, so
// people can remember the ones that lapsed. On a held festival, `fest` schedules in npcs.js take over (systems/life.js).
export const FESTIVALS = {
  seedfair:      { name: 'Seedfair',       season: 'Spring', day: 10, state: 'lapsed' },
  kindling:      { name: 'Kindling',       season: 'Spring', day: 27, state: 'lapsed' },
  highfire:      { name: 'Highfire',       season: 'Summer', day: 13, state: 'replaced' },
  players_night: { name: "Players' Night", season: 'Summer', day: 28, state: 'lapsed' },
  harvest_weigh: { name: 'Harvest Weigh',  season: 'Autumn', day: 8,  state: 'kept' },
  lanternfall:   { name: 'Lanternfall',    season: 'Autumn', day: 26, state: 'quiet' },
  frost_market:  { name: 'Frost Market',   season: 'Winter', day: 9,  state: 'lapsed' },
  hearthnight:   { name: 'Hearthnight',    season: 'Winter', day: 29, state: 'lapsed' },
  quiet_day:     { name: 'Quiet Day',      season: 'Winter', day: 30, state: 'kept' },
};
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_DAYS = 30, YEAR_DAYS = 120;

// The calendar of a day count (day 1 is Spring 1 of Year 1).
export const dateOf = (day) => { const d = day - 1; return { year: Math.floor(d / YEAR_DAYS) + 1, season: SEASONS[Math.floor(d / SEASON_DAYS) % 4], day: (d % SEASON_DAYS) + 1 }; };
// The day count of a date in a given year.
export const dayCountOf = (year, season, day) => (year - 1) * YEAR_DAYS + SEASONS.indexOf(season) * SEASON_DAYS + day;
// 'Spring 14' -> ['Spring', 14], or null.
export const parseDate = (txt) => { const m = /^(Spring|Summer|Autumn|Winter) (\d{1,2})$/.exec(String(txt)); return m && +m[2] >= 1 && +m[2] <= SEASON_DAYS ? [m[1], +m[2]] : null; };

// The festival whose date today is, held or not.
export function festivalDay(save) {
  const t = dateOf(save.time.day);
  return Object.keys(FESTIVALS).find((id) => FESTIVALS[id].season === t.season && FESTIVALS[id].day === t.day) || null;
}
// The festival held today, if any: kept by the town, held by a few, or restored.
export function festivalOn(save) {
  const id = festivalDay(save); if (!id) return null;
  const st = FESTIVALS[id].state;
  return st === 'kept' || st === 'quiet' || save.festivals?.[id] ? id : null;
}
