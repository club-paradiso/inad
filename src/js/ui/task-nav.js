// Viewport task navigation. One DOM for every form factor: the workspace zones (승객 · 인터뷰 · 자료 · 판단)
// are always rendered; `body[data-task]` only decides which zone tablet/phone layouts show (CSS owns the
// breakpoints). Desktop ignores the attribute. This is presentation state, so it lives on the DOM, not in state.js.
import { bus } from '../services/bus.js';
import { $$, byId } from './dom.js';

export const TASKS = ['passenger', 'interview', 'evidence', 'assessment'];
// Keep in sync with the phone/stacked media queries in src/styles/*.css. Short landscape phones (≤500px tall)
// use the phone layout: the tablet layout's chrome would leave them no room to work.
export const PHONE_QUERY = '(max-width: 767px), (max-height: 500px) and (max-width: 1023px)';
export const STACKED_QUERY = '(max-width: 1023px)';

export function currentTask() { return document.body.dataset.task || 'passenger'; }
export function isStacked() { return window.matchMedia(STACKED_QUERY).matches; }
export function isPhone() { return window.matchMedia(PHONE_QUERY).matches; }

// The tablet bar has two segments (인터뷰 · 자료) beside the always-visible traveler and decision columns: there
// the interview segment is the current one for every task except 자료, so the bar never shows no selection.
function syncNav() {
  const name = currentTask(), seg = document.body.dataset.country === 'KR' && isStacked() && !isPhone() ? (name === 'evidence' ? 'evidence' : 'interview') : name;
  $$('#taskNav button').forEach((b) => { b.setAttribute('aria-current', b.dataset.task === seg ? 'true' : 'false'); });
}
export function showTask(name, { focus = false } = {}) {
  if (!TASKS.includes(name)) return;
  // WebKit may restore a stale offset after display:none. Snapshot before
  // changing the task; only restore containers whose identity survived.
  const switching = isStacked() && name !== currentTask() && !document.body.dataset.atlas;
  if (switching) for (const node of scrollers(currentTask())) {
    if (node.clientHeight) offsets.set(node, [node.scrollTop, node.scrollLeft]);
  }
  const log = byId('log');
  document.body.dataset.task = name;
  syncNav();
  if (switching) for (const node of scrollers(name)) {
    const offset = offsets.get(node);
    if (offset && node.clientHeight) { node.scrollTop = offset[0]; node.scrollLeft = offset[1]; }
  }
  // Keep the native scrollers (including document and question panes) in place.
  // Only the first visit or a reader already following the live edge should move.
  if (log?.clientHeight && log.dataset.follow !== 'false') scrollToReply(log);
  if (!focus || !isStacked()) return;
  const zone = document.querySelector(`.zone[data-zone="${name}"]`);
  const target = remembered.get(zone);
  if (target?.isConnected && !target.disabled && target.getClientRects().length) target.focus({ preventScroll: true });
  else zone?.querySelector('button:not([disabled]), [tabindex]')?.focus({ preventScroll: true });
}

const remembered = new WeakMap(), offsets = new WeakMap();
function scrollers(task) {
  const zone = document.querySelector(`.zone[data-zone="${task}"]`);
  return zone ? [zone, ...$$('.scroll, .panel, .composer', zone)] : [];
}
// A scroll event may arrive *after* the coach or confirmation changes
// the available height. Remember where the app placed the reader.
const autoEdge = new WeakMap();
export function scrollToReply(log) {
  log.scrollTop = log.scrollHeight;
  autoEdge.set(log, log.scrollTop);
}
export function followsRecord(log) {
  if (log.dataset.follow === 'true' && log.scrollTop === autoEdge.get(log)) return true;
  return log.clientHeight ? log.scrollHeight - log.scrollTop - log.clientHeight < 24 : log.dataset.follow !== 'false';
}
// Reveal the zone that contains an element (used by keyboard shortcuts and document selection on narrow layouts).
export function revealZone(el) {
  const zone = el?.closest?.('.zone'); if (!zone) return;
  const name = zone.dataset.zone; if (name && currentTask() !== name && isStacked()) showTask(name);
}

// Phones have no room for the duty KPIs or every header button. The same nodes (same ids and handlers) move:
// KPIs into the operations sheet, 도움말 · 오늘의 미션 · 근무기록 · UI 언어 into the 메뉴. Nothing is hidden
// without a second way to reach it.
const MENU_ON_PHONE = ['helpBtn', 'dailyBtn', 'recordsBtn', 'uiLanguageBtn'];
export function placeForViewport() {
  const kpis = document.querySelector('.workload'), ops = byId('eventBar'), top = document.querySelector('.topbar');
  const actions = document.querySelector('.top-actions'), menu = byId('moreMenu'), audio = byId('audioBtn'), more = actions?.querySelector('.more-wrap');
  const phone = isPhone();
  if (kpis && ops && top) {
    if (phone) { if (kpis.parentElement !== ops) ops.insertBefore(kpis, ops.firstChild); }
    else if (kpis.parentElement !== top) top.insertBefore(kpis, actions);
  }
  if (!actions || !menu) return;
  for (const id of [...MENU_ON_PHONE].reverse()) {
    const b = byId(id); if (!b) continue;
    if (phone) { if (b.parentElement !== menu) { menu.insertBefore(b, menu.firstChild); b.setAttribute('role', 'menuitem'); } }
    else if (b.parentElement !== actions) { actions.insertBefore(b, id === 'uiLanguageBtn' ? more : audio); b.removeAttribute('role'); }
  }
}

export function bindTaskNav({ onChange } = {}) {
  placeForViewport();
  bus.on('case:init', () => {
    // Only a new passenger resets reading positions. A tab visit never does.
    $$('.zone, .zone .panel, .zone .scroll:not(#log), .zone .composer').forEach((el) => {
      remembered.delete(el); offsets.delete(el);
      el.scrollTop = 0;
      el.scrollLeft = 0;
    });
  });
  document.addEventListener('focusin', (event) => {
    const zone = event.target.closest('.zone');
    if (zone) remembered.set(zone, event.target);
  });
  window.matchMedia(PHONE_QUERY).addEventListener('change', () => { placeForViewport(); syncNav(); });
  window.matchMedia(STACKED_QUERY).addEventListener('change', syncNav);
  // the UI-language button is created later by the optional i18n module
  document.addEventListener('inad:localechange', placeForViewport);
  $$('#taskNav button').forEach((b) => { b.onclick = (event) => { showTask(b.dataset.task, { focus: event.detail === 0 }); onChange && onChange(b.dataset.task); }; });
  const toggle = byId('opsToggle'), app = byId('app');
  if (toggle && app) {
    const set = (open) => { app.classList.toggle('ops-open', open); toggle.setAttribute('aria-expanded', String(open)); };
    toggle.onclick = (e) => { e.stopPropagation(); set(!app.classList.contains('ops-open')); };
    document.addEventListener('click', (e) => { if (app.classList.contains('ops-open') && !e.target.closest('#eventBar') && e.target !== toggle) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && app.classList.contains('ops-open')) { e.preventDefault(); set(false); toggle.focus(); } });
    // leaving the phone layout with the sheet open must not leave a stale fixed overlay behind
    window.matchMedia(PHONE_QUERY).addEventListener('change', (m) => { if (!m.matches) set(false); });
  }
  showTask(currentTask());
}

