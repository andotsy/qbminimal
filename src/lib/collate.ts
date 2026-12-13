// Text comparisons for sorting, each with one collator made once. localeCompare with options
// builds a new collator on every call: sorting 10,000 torrents by name took 240ms that way.
// The browser's language decides the order, as localeCompare did.

// Letters case and accents aside, numbers by value ("file 2" before "file 10").
export const compareText = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' }).compare
// Numbers by value, letters exactly.
export const compareNumbered = new Intl.Collator(undefined, { numeric: true }).compare
