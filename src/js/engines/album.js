// Each entry is a union of milestones earned on completed runs: played,
// procedure complete, first investigation, second investigation. No source text.
import { readSlot, storeSet, parseJSON } from '../services/storage.js';

export const ALBUM_KEY = 'inad-arrivals-v1';
export function validAlbum(a) {
  return a?.version === 1 && Array.isArray(a.pages) && a.pages.length === 12 &&
    Object.keys(a).length === 2 && Object.keys(a.pages).length === 12 && a.pages.every(n => Number.isInteger(n) && n >= 0 && n <= 15 && (!n || (n & 1)));
}
export function album() {
  const raw = readSlot(ALBUM_KEY);
  if (raw === null) return Array(12).fill(0);
  const a = parseJSON(raw);
  return validAlbum(a) ? a.pages : null;
}
export function addPage(index, procedure, first, second) {
  const pages = album();
  const before = pages?.[index] || 0;
  const earned = 1 | (procedure === 100 ? 2 : 0) | (first ? 4 : 0) | (second ? 8 : 0);
  const after = before | earned;
  if (!pages || !Number.isInteger(index) || index < 0 || index >= 12) return { saved: false, earned };
  pages[index] = after;
  return { saved: before === after || storeSet(ALBUM_KEY, JSON.stringify({ version: 1, pages })), earned, before, after };
}
