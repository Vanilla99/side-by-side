/* Standalone geometry. Use as a classic browser script or require('./clearance.js'). */
(function (root, api) {
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DrawerClearance = api;
})(globalThis, (() => {
  'use strict';
  // 1 tick = 0.1 nm. Six decimal places in mm, cm or inches fit exactly.
  const factors = Object.freeze({mm: 10000000, cm: 100000000, in: 254000000});
  function factor(unit) {
    if (!Object.prototype.hasOwnProperty.call(factors, unit)) throw new RangeError('unit');
    return factors[unit];
  }
  function ticks(value, unit) {
    if (typeof value !== 'number' && typeof value !== 'string') throw new TypeError('number');
    const raw = String(value).trim();
    if (/^[1-9]\d{0,2},\d{3}$/.test(raw))
      throw new RangeError('Ambiguous comma. Use 1000 for one thousand or a decimal point for fractions.');
    const text = raw.replace(',', '.');
    if (!/^(?:\d+(?:\.\d{0,6})?|\.\d{1,6})$/.test(text)) throw new RangeError('number');
    const n = Number(text);
    if (n > 1000000) throw new RangeError('range');
    const [whole, decimals = ''] = text.split('.');
    return (+whole * 1000000 + Number(decimals.padEnd(6, '0'))) * (factor(unit) / 1000000);
  }
  function inUnit(count, unit) {
    if (!Number.isFinite(count)) throw new RangeError('ticks');
    return count / factor(unit);
  }
  function convert(value, from, to) {
    return inUnit(ticks(value, from), to);
  }
  // Positions increase to the right from the same inner wall. Positive shift = right.
  function solve(points) {
    if (!Array.isArray(points) || points.length !== 4 ||
        !Array.from(points).every(n => Number.isSafeInteger(n) && n >= 0 && n <= Number.MAX_SAFE_INTEGER / 2))
      throw new RangeError('points');
    const [a, b, c, d] = points;
    if (b <= a) throw new RangeError('opening');
    if (d <= c) throw new RangeError('drawer');
    const left = c - a, right = b - d, width = d - c, opening = b - a;
    const min = a - c, max = right;
    const state = left < 0 || right < 0 ? 'blocked' :
                  left === 0 || right === 0 ? 'touch' : 'clear';
    return {
      state, left, right, opening, width,
      overlapLeft: Math.min(width, Math.max(0, -left)),
      overlapRight: Math.min(width, Math.max(0, -right)),
      min, max, canShift: min < max, extra: opening - width,
      center: min < max ? (min + max) / 2 : null
    };
  }
  function checkDrawer({opening, drawer, unit = 'cm'}) {
    if (![opening, drawer].every(pair => Array.isArray(pair) && pair.length === 2))
      throw new RangeError('pairs');
    const result = solve([...opening, ...drawer].map(n => ticks(n, unit)));
    for (const key of Object.keys(result)) {
      if (typeof result[key] === 'number') result[key] = inUnit(result[key], unit);
    }
    return result;
  }
  return Object.freeze({ticks, inUnit, convert, solve, checkDrawer});
})());
