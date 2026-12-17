const numberFormat = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 8 });
const show = (id, message) => { document.getElementById(id).textContent = message; };
const readNumber = id => Number(document.getElementById(id).value);
const valid = (...values) => values.every(Number.isFinite);

document.getElementById('percent-form').addEventListener('submit', event => {
  event.preventDefault();
  const base = readNumber('percent-base');
  const rate = readNumber('percent-rate');
  if (!valid(base, rate)) return show('percent-result', 'Bitte gib gültige Zahlen ein.');
  show('percent-result', `${numberFormat.format(rate)} % von ${numberFormat.format(base)} = ${numberFormat.format(base * rate / 100)}`);
});

document.getElementById('rule-form').addEventListener('submit', event => {
  event.preventDefault();
  const a = readNumber('rule-a'), b = readNumber('rule-b'), c = readNumber('rule-c');
  if (!valid(a, b, c) || a === 0) return show('rule-result', 'Bitte gültige Zahlen eingeben. Der erste Wert darf nicht 0 sein.');
  show('rule-result', `Ergebnis: ${numberFormat.format((b * c) / a)}`);
});

const factors = { km: 1000, m: 1, cm: 0.01, mm: 0.001 };
const unitNames = { km: 'km', m: 'm', cm: 'cm', mm: 'mm' };
document.getElementById('unit-form').addEventListener('submit', event => {
  event.preventDefault();
  const value = readNumber('unit-value');
  const from = document.getElementById('unit-from').value;
  const to = document.getElementById('unit-to').value;
  if (!Number.isFinite(value)) return show('unit-result', 'Bitte gib einen gültigen Wert ein.');
  const result = value * factors[from] / factors[to];
  show('unit-result', `${numberFormat.format(value)} ${unitNames[from]} = ${numberFormat.format(result)} ${unitNames[to]}`);
});

document.getElementById('year').textContent = new Date().getFullYear();
