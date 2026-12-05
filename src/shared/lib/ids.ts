const ALPHABET = 'ACDEFHJKMNPQRTUVWXY3479';

const rand = (n: number) => crypto.getRandomValues(new Uint32Array(1))[0] % n;

export const newCaseCode = () =>
  'M-' + Array.from({ length: 4 }, () => ALPHABET[rand(ALPHABET.length)]).join('');

export const newPin = () => Array.from({ length: 4 }, () => rand(10)).join('');

export const newId = () => Array.from({ length: 10 }, () => ALPHABET[rand(ALPHABET.length)]).join('');
