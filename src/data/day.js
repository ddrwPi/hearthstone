// The day and the week (HOOK_PLAN.md §7.2 and §7.3; step 5): what the Today card and the calendar read from.
// Customs and birthdays are from story/townsfolk.md and story/characters.md. No imports.

// What the town does on each day of the week, as anyone could see it. `need` is a save flag it waits for.
export const WEEKDAY_CUSTOMS = {
  Sun: ["Jory's cart is restocked"],
  Moon: ['Window lanterns are lit at dusk'],
  Ember: ["The forge burns late", 'Drills in the Academy yard'],
  Root: ["Lio's clinic", 'The Soakers are at the pond'],
  Gale: ['The wagon brings the post at nine'],
  Hearth: ["Chess on Tobin's porch", 'Supper at the inn'],
  Star: ['Assay day: the Bureau pays its stipends', "Stories on Tobin's porch"],
};
// Birthdays you learn by knowing someone (shown once you have met them). Sable's is not here.
export const BIRTHDAYS = { nell: ['Spring', 2], maddy: ['Spring', 14], lio: ['Spring', 19], tobin: ['Summer', 22], mira: ['Autumn', 4], garrick: ['Winter', 17] };
export const FESTIVAL_STATE = { kept: '', quiet: 'kept quietly', lapsed: 'not held any more', replaced: 'the Great Assay is held instead' };

// The most lines the card you wake to may show. Every line past this is behind its More button.
export const DAY_BRIEF = 5;
export const DAY_TEXT = {
  title: 'Today', calendar: 'Calendar', more: 'More', less: 'Less', sub: (wd, season, day, wx) => `${wd}-day · ${season} ${day} · ${wx}`,
  // The label beside each line, by its key. Short: they sit in a narrow column.
  tag: { story: 'Story', people: 'People', ripe: 'Beds', custom: 'In town', contract: 'Board', dated: 'Coming' },
  nothing: 'Nothing is asked of you today. That is also a day.',
};
