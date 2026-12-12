import {
  ORIGIN, CONSENT_KEY, CONSENT_DURATION, DENIED, readConsent, readCampaign,
  pagePath, safeTrackingUrl, safeReferrer, classifyClick,
} from './model.js';
import { mountPreferences } from './preferences.js';
import {
  loadAnalytics, setAnalytics, analyticsEvent, loadAdvertising,
  setAdvertising, advertisingEvent, clearCookies,
} from './vendors.js';

const { location } = window;
const production = location.origin === ORIGIN;
const locales = ['pt-BR', 'en', 'es'];
const utmFields = { source: 'source', medium: 'medium', name: 'campaign', content: 'content', term: 'term' };
const trackers = {
  analytics: { load: loadAnalytics, send: analyticsEvent, view: 'page_view' },
  advertising: { load: loadAdvertising, send: advertisingEvent, view: 'PageView' },
};

function storage(area, method, ...args) {
  try { return window[area][method](...args); } catch { return null; }
}

function loadChoice() {
  return readConsent(storage('localStorage', 'getItem', CONSENT_KEY));
}

let choice = loadChoice();
let page = pagePath(location);
let previousPage = safeReferrer(document.referrer);
let deadline;
const incoming = readCampaign(new URLSearchParams(location.search));
const referrerSafe = !document.referrer || previousPage === document.referrer;

function updateCampaign(category, enabled) {
  const key = CONSENT_KEY + '-' + category;
  if (!enabled) {
    storage('sessionStorage', 'removeItem', key);
    return null;
  }
  // An approved new campaign supersedes the one already associated with this tab.
  if (incoming) {
    const query = new URLSearchParams();
    for (const [field, value] of Object.entries(incoming)) query.set('utm_' + utmFields[field], value);
    storage('sessionStorage', 'setItem', key, query.toString());
    return incoming;
  }
  return readCampaign(new URLSearchParams(storage('sessionStorage', 'getItem', key)));
}

function context() {
  return { page_location: ORIGIN + page, page_referrer: previousPage };
}

function dispatch(category, name, parameters = {}) {
  const tracker = trackers[category];
  if (!tracker.enabled || !page || !safeTrackingUrl(location.href, locales)) return;
  const campaign = tracker.campaign;
  const origin = campaign ? { origem_campanha: campaign.source } : {};
  const attribution = {};
  if (category === 'analytics' && campaign) {
    for (const [field, value] of Object.entries(campaign)) {
      attribution['campaign_' + field] = value;
    }
  }
  const metadata = { pagina_origem: page, ...origin, ...parameters };
  if (category === 'analytics') Object.assign(metadata, context(), attribution);
  tracker.send(name, metadata);
}

function sendViews() {
  for (const [category, tracker] of Object.entries(trackers)) {
    if (!tracker.enabled || tracker.lastPage === page) continue;
    dispatch(category, tracker.view, page === '/efomm/' ? { concurso_id: 'efomm' } : {});
    tracker.lastPage = page;
  }
}

function changeTracker(category, enabled) {
  const tracker = trackers[category];
  if (tracker.enabled === enabled || (!enabled && !tracker.enabled)) return;
  const initialize = !tracker.initialized;
  tracker.enabled = enabled;
  tracker.initialized ||= enabled;
  if (category === 'analytics') setAnalytics(enabled, context(), initialize);
  else setAdvertising(enabled, initialize);
}

function synchronize() {
  clearTimeout(deadline);
  if (choice) deadline = setTimeout(() => {
    if (choice && choice.expires <= Date.now()) choice = null;
    synchronize();
    refreshPreferences();
  }, Math.max(0, Math.min(choice.expires - Date.now(), 2_147_483_647)));

  if (!production) return;
  const safe = safeTrackingUrl(location.href, locales);
  const preferences = choice ?? DENIED;
  if (safe && (preferences.analytics || preferences.advertising) && safe.href !== location.href) {
    history.replaceState(history.state, '', safe.href);
  }

  for (const [category, tracker] of Object.entries(trackers)) {
    // Meta can read document.referrer directly. Permit only a public path or a bare origin.
    const enabled = Boolean(safe && preferences[category] && (category !== 'advertising' || referrerSafe));
    tracker.campaign = updateCampaign(category, preferences[category] && Boolean(safe));
    if (!preferences[category] && !tracker.cookiesCleared) {
      clearCookies(category);
      tracker.cookiesCleared = true;
    } else if (enabled) tracker.cookiesCleared = false;

    if (tracker.ready) changeTracker(category, enabled);
    if (enabled && !tracker.requested) {
      tracker.requested = true;
      tracker.load(() => {
        tracker.ready = true;
        synchronize();
      });
    }
  }
  sendViews();
}

const refreshPreferences = mountPreferences({
  current: () => choice,
  save: preferences => {
    choice = { ...preferences, expires: Date.now() + CONSENT_DURATION };
    storage('localStorage', 'setItem', CONSENT_KEY, JSON.stringify(choice));
    synchronize();
  },
});

function updatePage() {
  const next = pagePath(location);
  if (next !== page) {
    previousPage = page ? ORIGIN + page : '';
    page = next;
    for (const tracker of Object.values(trackers)) tracker.lastPage = null;
  }
  synchronize();
}

window.addEventListener('hashchange', updatePage);
window.addEventListener('plantel:pagechange', updatePage);
window.addEventListener('storage', event => {
  if (event.key !== CONSENT_KEY && event.key !== null) return;
  choice = loadChoice();
  synchronize();
  refreshPreferences();
});
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  choice = loadChoice();
  updatePage();
  refreshPreferences();
});

function handleClick(event) {
  if (!production || !page || (event.type === 'auxclick' && event.button !== 1)) return;
  if (!choice || choice.expires <= Date.now()) return;
  const element = event.target instanceof Element
    ? event.target.closest('a[href], [data-marketing-partner]') : null;
  if (!element) return;
  const click = classifyClick(element, page);
  if (!click) return;
  const [name, parameters] = click;
  if (page === '/efomm/' || parameters.categoria_servico === 'guia_concurso') parameters.concurso_id = 'efomm';
  for (const category of Object.keys(trackers)) dispatch(category, name, parameters);
}

document.addEventListener('click', handleClick, true);
document.addEventListener('auxclick', handleClick, true);
synchronize();
