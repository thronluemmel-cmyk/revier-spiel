/* A single family save with an independent map and progress for each name. */
(root => {
  'use strict';
  const KEY = 'revier-family-v1';
  const GRID_FIELDS = ['tiles', 'trees', 'treePlanted'];
  const GRID_SIZE = 212 * 212;
  const MAX_NAME_LENGTH = 32;

  function cleanName(value) {
    return typeof value === 'string' ? value.normalize('NFC').trim().replace(/\s+/gu, ' ') : '';
  }

  function nameKey(value) {
    return cleanName(value).toLocaleLowerCase('de-DE');
  }

  function parse(value) {
    if (value?.format !== KEY || !Array.isArray(value.profiles) ||
        !Number.isInteger(value.active) || !value.profiles[value.active]) {
      throw Error('Ungültiger Spielstand für mehrere Spieler.');
    }
    const names = new Set();
    for (const profile of value.profiles) {
      const name = cleanName(profile?.name);
      const key = nameKey(name);
      if (!name || name !== profile.name || name.length > MAX_NAME_LENGTH || names.has(key) ||
          !profile.state || !Array.isArray(profile.view) || profile.view.length !== 2 ||
          !profile.view.every(Number.isFinite)) {
        throw Error('Ungültiges Spielerprofil.');
      }
      names.add(key);
    }
    return value;
  }

  function packGrid(cells) {
    const runs = [];
    for (let start = 0; start < cells.length;) {
      const value = cells[start];
      let end = start + 1;
      while (end < cells.length && cells[end] === value) end++;
      const count = end - start;
      if (count >= 3) runs.push([value, count]);
      else for (let n = 0; n < count; n++) runs.push(value);
      start = end;
    }
    return runs;
  }

  function unpackGrid(runs) {
    if (!Array.isArray(runs) || runs.length > GRID_SIZE) throw Error('Ungültige Karte.');
    const cells = [];
    for (const run of runs) {
      const [value, count] = Array.isArray(run) ? run : [run, 1];
      if (!Number.isInteger(count) || count < 1 || cells.length + count > GRID_SIZE) {
        throw Error('Ungültige Karte.');
      }
      for (let n = 0; n < count; n++) cells.push(value);
    }
    if (cells.length !== GRID_SIZE) throw Error('Unvollständige Karte.');
    return cells;
  }

  function pack(state) {
    // Runs of identical cells keep several large maps within the browser's save quota.
    const packed = { ...state };
    for (const field of GRID_FIELDS) {
      if (Array.isArray(state[field])) packed[field] = packGrid(state[field]);
    }
    return structuredClone(packed);
  }

  function unpack(state) {
    if (!state || typeof state !== 'object') throw Error('Ungültiges Revier.');
    const unpacked = structuredClone(state);
    for (const field of GRID_FIELDS) {
      if (state[field] !== undefined) unpacked[field] = unpackGrid(state[field]);
    }
    return unpacked;
  }

  root.RevierProfiles = { KEY, MAX_NAME_LENGTH, cleanName, nameKey, parse, pack, unpack };
})(typeof window === 'undefined' ? globalThis : window);
