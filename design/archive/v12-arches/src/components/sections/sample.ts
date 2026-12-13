/* One made-up person, used all the way down the page so the story joins up. */
export const HISTORY = [
  { month: 'Mar', date: '12 March', value: 34 },
  { month: 'Jun', date: '9 June', value: 28 },
  { month: 'Sep', date: '15 September', value: 23 },
  { month: 'Nov', date: '14 November', value: 18 },
]
export const RANGE = { low: 30, high: 100, unit: 'ng/mL' }

export const ROWS = [
  { name: 'Haemoglobin', value: '12.6', range: '12.0–15.5' },
  { name: 'TSH', value: '2.1', range: '0.4–4.0' },
  { name: 'Vitamin D', value: '18', range: '30–100', flag: true },
  { name: 'Ferritin', value: '22', range: '15–150' },
]

/* The other lines on the same four dates. */
export const OTHERS = [
  { name: 'Haemoglobin', unit: 'g/dL', values: [12.9, 12.8, 12.7, 12.6], note: 'Steady, inside the range' },
  { name: 'TSH', unit: 'mIU/L', values: [2.4, 2.0, 2.3, 2.1], note: 'Moves a little, inside the range' },
  { name: 'Ferritin', unit: 'ng/mL', values: [31, 28, 25, 22], note: 'Falling, still inside the range' },
]
