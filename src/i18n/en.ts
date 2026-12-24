type Sections = [heading: string, body: string][]

export const en = {
  tagline: 'Spin to decide',
  tools: {
    wheel: { name: 'Wheel', title: 'Spin to decide', blurb: 'Type your options, give the wheel a spin and let chance settle it.' },
    yesno: { name: 'Yes / No', title: 'Yes or no wheel', blurb: 'One question, one spin, one answer.' },
    numbers: { name: 'Numbers', title: 'Number wheel', blurb: 'Draw a number from any range and step.' },
    letters: { name: 'Letters', title: 'Letter wheel', blurb: 'Pick a random letter for word games and classrooms.' },
    dates: { name: 'Dates', title: 'Date wheel', blurb: 'Choose a day between two dates, with or without weekends.' },
    colors: { name: 'Colours', title: 'Colour wheel', blurb: 'Land on a random colour.' },
    teams: { name: 'Teams', title: 'Team splitter', blurb: 'Shuffle a list of names into balanced groups.' },
    coin: { name: 'Coin', title: 'Coin flip', blurb: 'Heads or tails, fair and square.' },
    order: { name: 'Order', title: 'Random order', blurb: 'Line names up in a random order.' },
    dice: { name: 'Dice', title: 'Dice roller', blurb: 'Roll up to six dice at once.' },
  },
  nav: { templates: 'Templates', wheels: 'Wheels', more: 'Tools', help: 'Help', allTemplates: 'All templates', language: 'Language', menu: 'Menu', light: 'Light', dark: 'Dark', howTo: 'How to use', faq: 'FAQ', about: 'About', privacy: 'Privacy', terms: 'Terms' },
  footer: 'Your entries stay in your browser.',
  studio: {
    spin: 'SPIN', needTwo: 'Add at least two entries to spin.', hint: 'Press SPIN or Ctrl/⌘ + Enter.',
    entries: 'Entries', placeholder: 'One per line. Add *3 to make a line three times as likely.', tip: 'Tip: “Pizza *3” triples its chance.',
    shuffle: 'Shuffle', sort: 'Sort', reset: 'Reset', clear: 'Clear', share: 'Share link', copied: 'Copied!', copyPrompt: 'Copy this link',
    mode: 'Mode', normal: 'Normal', elimination: 'Elimination: winners leave', tally: 'Tally: count the wins',
    colours: 'Colours', spinTime: (s: number) => `Spin time: ${s}s`, restore: (n: number) => `Restore ${n} removed`,
    titlePlaceholder: 'Add a question or title…', fullscreen: 'Fullscreen', exitFullscreen: 'Exit fullscreen', picture: 'Save picture',
    scoreboard: 'Scoreboard', history: 'History', wheelLabel: (n: number) => `Wheel with ${n} entries`,
  },
  data: {
    title: 'Import & export', exportTitle: 'Export', file: 'Import Excel or CSV file', linkPlaceholder: 'Google Sheets link', fetch: 'Fetch', loading: 'Loading…',
    shareHint: 'Share the sheet as “Anyone with the link can view”.', connected: 'Connected Google Sheet', sync: 'Sync now', disconnect: 'Disconnect',
    preview: 'Import entries', tab: 'Sheet tab', labelColumn: 'Names are in', weightColumn: 'Weights are in', noWeight: 'No weights', header: 'First row is a heading',
    column: (n: number) => `Column ${n}`, found: (n: number) => `${n} entries found`, imported: (n: number) => `Imported ${n} entries.`,
    cancel: 'Cancel', append: 'Add to list', replace: 'Replace list', excel: 'Excel', copy: 'Copy for Sheets', pasteHint: 'Copied. Paste into any cell in Google Sheets.', exportFailed: 'Export failed. Please try again.',
    entriesSheet: 'Entries', resultsSheet: 'Results', entryHeader: 'Entry', weightHeader: 'Weight', teamHeader: 'Team', nameHeader: 'Name',
    errors: {
      tooBig: 'That file is larger than 5 MB.',
      badFile: 'Could not read that file. Use .xlsx, .csv, .tsv or .txt. Save old .xls files as .xlsx first.',
      badLink: 'That is not a Google Sheets link.',
      noAccess: 'Could not open the sheet. Check the link, your connection and that it is shared with anyone who has the link.',
      empty: 'No entries found there.',
    },
  },
  sound: {
    sound: 'Sound', volume: 'Volume', tick: 'Spin tick', win: 'Winner sound', test: 'Play winner sound', celebration: 'Celebration', vibrate: 'Vibration',
    options: { beep: 'Beep', click: 'Click', wood: 'Wood block', fanfare: 'Fanfare', chime: 'Chime', drum: 'Drum roll', applause: 'Applause', confetti: 'Confetti', stars: 'Stars', balloons: 'Balloons', none: 'None' },
  },
  remove: { title: 'Tick to remove', all: 'Tick all', button: (n: number) => `Remove ticked (${n})`, done: (n: number) => `Removed ${n}.`, undo: 'Undo' },
  options: {
    title: 'More options', direction: 'Spin direction', cw: 'Clockwise', ccw: 'Counter-clockwise', textSize: 'Label size', small: 'Small', medium: 'Medium', large: 'Large',
    buttonText: 'Button text', popup: 'Show result popup', autoClose: 'Close popup automatically', never: 'Never', seconds: (n: number) => `After ${n} seconds`, reset: 'Reset options',
  },
  palettes: { Fiesta: 'Fiesta', Sorbet: 'Sorbet', Forest: 'Forest', Mono: 'Mono', Custom: 'My colours' } as Record<string, string>,
  order: { shuffle: 'Make an order' },
  saved: {
    title: 'My wheels', blurb: 'Wheels you have saved on this device.', empty: 'No saved wheels yet. Press “Save wheel” under any wheel.',
    save: 'Save wheel', namePrompt: 'Name this wheel', nameTaken: 'You already have a wheel with that name.',
    confirmReplace: (name: string) => `Replace your saved wheel “${name}”?`, confirmDelete: (name: string) => `Delete “${name}”? This cannot be undone.`,
    done: (name: string) => `Saved “${name}”.`, open: 'Open', rename: 'Rename', duplicate: 'Duplicate', remove: 'Delete', autosave: 'Changes are saved as you type.',
  },
  result: { says: 'The wheel says…', remove: 'Remove and continue', ok: 'Nice!', drop: 'Remove from wheel' },
  numbers: { from: 'From', to: 'To', step: 'Step', limit: 'Up to 200 numbers per wheel.' },
  dates: { from: 'From', to: 'To', skip: 'Skip weekends' },
  teams: { names: (n: number) => `Names (${n})`, count: 'Number of teams', make: 'Make teams', team: (n: number) => `Team ${n}` },
  coin: { heads: 'Heads', tails: 'Tails', flip: 'Flip coin' },
  dice: { die: (n: number) => `Die showing ${n}`, total: 'Total', count: (n: number) => `Dice: ${n}`, roll: 'Roll' },
  defaults: {
    names: ['Ari', 'Bea', 'Caz', 'Dot', 'Eli', 'Fen'],
    yes: 'Yes', no: 'No',
    letters: [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],
    /** Same order as COLOR_VALUES. */
    colors: ['Red', 'Orange', 'Yellow', 'Green', 'Teal', 'Blue', 'Purple', 'Pink', 'Brown', 'Black'],
  },
  templates: {
    title: 'Templates', blurb: 'Ready-made wheels you can open and edit.', edit: 'Edit the entries to make it yours.',
    list: {
      dinner: { name: 'What’s for dinner?', items: ['Noodle soup', 'Fried rice', 'Pizza', 'Tacos', 'Curry', 'Salad', 'Burgers', 'Sushi'] },
      chores: { name: 'Chore chooser', items: ['Dishes', 'Laundry', 'Vacuum', 'Trash', 'Water plants', 'Free pass'] },
      weekend: { name: 'Weekend plan', items: ['Park walk', 'Movie night', 'Board games', 'Bake something', 'Visit a museum', 'Bike ride'] },
      icebreaker: { name: 'Icebreakers', items: ['Favourite meal?', 'Dream trip?', 'First job?', 'Hidden talent?', 'Best gift ever?'] },
      workout: { name: 'Workout roulette', items: ['20 squats', '10 push-ups', '30s plank', '15 lunges', 'Jumping jacks', 'Rest'] },
      study: { name: 'Study break', items: ['Stretch', 'Drink water', 'Walk 5 min', 'One more page', 'Tidy desk'] },
    },
  },
  notFound: { title: 'Page not found', blurb: 'The wheel landed somewhere that doesn’t exist.', back: 'Back to the wheel' },
  howTo: [
    ['1. Fill the wheel', 'Type one option per line. Add *2 or *3 after an option to make it more likely.'],
    ['2. Spin', 'Press the centre button, or use Ctrl+Enter (⌘+Enter on a Mac).'],
    ['3. Pick a mode', 'Normal keeps every entry. Elimination removes each winner until you restore them. Tally keeps a scoreboard.'],
    ['4. Share', 'Share link copies an address that opens the wheel with your entries already filled in.'],
  ] as Sections,
  faq: [
    ['Is the result really random?', 'The winner is drawn with your browser’s cryptographic random generator before the wheel starts turning. The animation then stops on that result.'],
    ['Where are my entries saved?', 'In this browser’s local storage. Clearing site data removes them.'],
    ['Does it cost anything?', 'No. Every tool here is free and needs no account.'],
    ['How many entries can I add?', 'As many as you like, though labels become hard to read after about a hundred.'],
  ] as Sections,
  about: [
    ['What this is', 'Kdmv is a small set of chance tools for classrooms, game nights, meetings and everyday indecision.'],
    ['How it works', 'Everything runs on your device. There is no account and no server holding your lists.'],
  ] as Sections,
  privacy: [
    ['What we collect', 'Nothing. The app has no analytics, cookies or tracking.'],
    ['What stays on your device', 'Entries and preferences are kept in local storage.'],
    ['Imports', 'Files are read on your device and are not uploaded. Fetching a Google Sheet makes your browser request it from Google, and the sheet link is saved in local storage.'],
    ['Shared links', 'A share link contains your entries in the address. Anyone with the link can read them, and the web host may log the address.'],
  ] as Sections,
  terms: [
    ['Use at your own discretion', 'The tools are provided as is, without warranty.'],
    ['Not for high stakes', 'Do not rely on them for gambling, legal draws or any decision that needs an audited source of randomness.'],
  ] as Sections,
}

export type Messages = typeof en
