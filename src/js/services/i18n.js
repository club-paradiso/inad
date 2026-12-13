// UI localization for INAD. Korean remains the source language and default locale.
// This layer deliberately does not touch case/legal state: it only translates rendered UI text.
import { storeGet, storeSet } from './storage.js';


const LOCALE_KEY = 'inad-locale';
const ATTRS = ['aria-label', 'title', 'placeholder', 'alt'];
const originalText = new WeakMap();
const originalAttrs = new WeakMap();
let locale = normalizeLocale(storeGet(LOCALE_KEY, 'ko'));
let observer = null;
let initialized = false;

function normalizeLocale(value) { return value === 'en' ? 'en' : 'ko'; }
function hasHangul(value) { return /[가-힣]/.test(value || ''); }

// Keep the Korean desk usable while the optional English dictionary loads.
let dictionary, loading, selection = 0;
function translateString(value) { return dictionary ? dictionary.translateString(value) : value; }
function requestEnglish(ticket) {
  loading ||= import('./english-ui.js');
  loading.then((module) => {
    dictionary = module;
    if (selection === ticket) setLocale('en');
  }, () => {
    loading = null;
    if (selection !== ticket) return;
    setLocale('ko', false);
    for (const id of ['uiLanguageBtn', 'startLanguageBtn']) {
      const button = document.getElementById(id);
      if (button) { button.dataset.retry = ''; button.textContent = 'Retry English'; }
    }
  });
}

function ignored(node) {
  const parent = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
  return !!parent?.closest?.('[data-i18n-control], script, style, code, pre');
}

// `written` remembers what this layer itself put into a node/attribute. Our own write fires a mutation; without
// this check the translation would be stored as the "original" and switching back to Korean kept English.
const writtenText = new WeakMap();
function applyTextNode(node) {
  if (!node || node.nodeType !== Node.TEXT_NODE || ignored(node)) return;
  const ours = writtenText.has(node) && writtenText.get(node) === node.data;
  if (locale === 'ko') {
    const original = originalText.get(node);
    if (ours && original !== undefined) { node.data = original; }
    writtenText.delete(node);
    return;
  }
  if (ours || !hasHangul(node.data)) return;
  originalText.set(node, node.data);
  const translated = translateString(node.data);
  if (translated !== node.data) { writtenText.set(node, translated); node.data = translated; }
}

function attrMapFor(el) {
  let map = originalAttrs.get(el);
  if (!map) { map = new Map(); originalAttrs.set(el, map); }
  return map;
}

const writtenAttrs = new WeakMap();
function applyAttributes(el) {
  if (!el || el.nodeType !== Node.ELEMENT_NODE || ignored(el)) return;
  const map = attrMapFor(el);
  let written = writtenAttrs.get(el); if (!written) { written = new Map(); writtenAttrs.set(el, written); }
  for (const attr of ATTRS) {
    const value = el.getAttribute(attr);
    const ours = written.has(attr) && written.get(attr) === value;
    if (locale === 'ko') {
      if (ours && map.has(attr)) el.setAttribute(attr, map.get(attr));
      written.delete(attr);
      continue;
    }
    if (ours || !value || !hasHangul(value)) continue;
    map.set(attr, value);
    const translated = translateString(value);
    if (translated !== value) { written.set(attr, translated); el.setAttribute(attr, translated); }
  }
}

// Language of parts (WCAG 3.1.2): in the English UI, case data stays Korean (statements, names, records).
// An element whose text is Korean with no English words is marked lang="ko" so screen readers voice it as Korean;
// the mark is dropped when English appears in it or the UI returns to Korean.
const LATIN_WORD = /[A-Za-z]{2,}/;
function markLang(el) {
  if (!el || el.nodeType !== Node.ELEMENT_NODE || ignored(el)) return;
  const ours = el.dataset.i18nLang === 'ko';
  if (locale !== 'en') { if (ours) { el.removeAttribute('lang'); delete el.dataset.i18nLang; } return; }
  const text = el.textContent || '', korean = hasHangul(text) && !LATIN_WORD.test(text);
  if (korean && !el.hasAttribute('lang')) { el.setAttribute('lang', 'ko'); el.dataset.i18nLang = 'ko'; }
  else if (!korean && ours) { el.removeAttribute('lang'); delete el.dataset.i18nLang; }
}
function markLangWithin(root) {
  const el = root?.nodeType === Node.TEXT_NODE ? root.parentElement : root;
  if (!el || el.nodeType !== Node.ELEMENT_NODE) return;
  if (locale !== 'en') { el.querySelectorAll('[data-i18n-lang]').forEach(markLang); markLang(el); return; }
  const parents = new Set(); const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) if (hasHangul(n.data) && n.parentElement) parents.add(n.parentElement);
  parents.forEach(markLang); markLang(el);
}

function walk(root) {
  if (!root) return;
  if (root.nodeType === Node.TEXT_NODE) { applyTextNode(root); return; }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return;
  if (root.nodeType === Node.ELEMENT_NODE) applyAttributes(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    if (node.nodeType === Node.TEXT_NODE) applyTextNode(node);
    else applyAttributes(node);
    node = walker.nextNode();
  }
}

function languageButton(id, className) {
  const button = document.createElement('button');
  button.type = 'button';
  button.id = id;
  button.className = className;
  button.dataset.i18nControl = 'true';
  button.addEventListener('click', () => setLocale(locale === 'ko' ? 'en' : 'ko'));
  return button;
}

function ensureControls() {
  const topActions = document.querySelector('.top-actions');
  if (topActions && !document.getElementById('uiLanguageBtn')) {
    const button = languageButton('uiLanguageBtn', 'iconbtn');
    const more = topActions.querySelector('.more-wrap');
    topActions.insertBefore(button, more || null);
  }
  const startActions = document.getElementById('startLangMount') || document.querySelector('#setupBar .setup-actions');
  if (startActions && !document.getElementById('startLanguageBtn')) {
    const button = languageButton('startLanguageBtn', '');
    startActions.insertBefore(button, startActions.firstChild);
  }
}

function syncControls() {
  const english = locale === 'en';
  const text = english ? '한국어' : 'English';
  const label = english ? '한국어 UI로 전환' : 'Switch UI to English';
  for (const id of ['uiLanguageBtn', 'startLanguageBtn']) {
    const button = document.getElementById(id);
    if (!button) continue;
    if (dictionary) delete button.dataset.retry;
    // MutationObserver observes childList/aria-label/title. Avoid writing identical values,
    // otherwise the observer can schedule itself forever after any UI render.
    if (!button.hasAttribute('data-retry') && button.textContent !== text) button.textContent = text;
    if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label);
    if (button.title !== label) button.title = label;
    // the button names the other language in that language
    if (button.lang !== (english ? 'ko' : 'en')) button.lang = english ? 'ko' : 'en';
  }
}

export function getLocale() { return locale; }

export function setLocale(value, persist = true) {
  const ticket = ++selection;
  if (value === 'en' && !dictionary && typeof document !== 'undefined') {
    locale = 'en'; // Bilingual selectors can switch immediately, before loading shell copy.
    syncControls();
    requestEnglish(ticket);
    return locale;
  }
  locale = normalizeLocale(value);
  if (persist) storeSet(LOCALE_KEY, locale);
  if (typeof document === 'undefined') return locale;
  ensureControls();
  document.documentElement.lang = locale;
  document.documentElement.dataset.locale = locale;
  document.title = 'INAD';
  if (document.body) { walk(document.body); markLangWithin(document.body); }
  syncControls();
  document.dispatchEvent(new CustomEvent('inad:localechange', { detail: { locale } }));
  return locale;
}

function mutationHandler(records) {
  for (const record of records) {
    const target = record.target?.nodeType === Node.ELEMENT_NODE ? record.target : record.target?.parentElement;
    if (target?.closest?.('[data-i18n-control]')) continue;
    if (record.type === 'characterData') { applyTextNode(record.target); markLang(target); }
    else if (record.type === 'attributes') applyAttributes(record.target);
    else { for (const node of record.addedNodes) { walk(node); markLangWithin(node); } markLang(target); }
  }
  ensureControls();
  syncControls();
}

export function initI18n() {
  if (initialized || typeof document === 'undefined') return;
  initialized = true;
  ensureControls();
  setLocale(locale);
  if (!document.body || typeof MutationObserver === 'undefined') return;
  observer = new MutationObserver(mutationHandler);
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initI18n, { once: true });
  else initI18n();
}

// Country pack labels are explicit bilingual values; never translate official source text.
export function atlasText(value) { return typeof value === 'string' ? value : value?.[getLocale()] || value?.en || ''; }
