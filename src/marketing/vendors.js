const GA_ID = 'G-VZG2T659LJ';
const PIXEL_ID = '1503225161990724';

function loadScript(src, ready) {
  const script = document.createElement('script');
  script.async = true;
  script.referrerPolicy = 'no-referrer';
  script.src = src;
  script.addEventListener('load', ready, { once: true });
  document.head.append(script);
}

export function loadAnalytics(ready) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  loadScript('https://www.googletagmanager.com/gtag/js?id=' + GA_ID, ready);
}

export function setAnalytics(enabled, context, initialize) {
  window['ga-disable-' + GA_ID] = !enabled;
  window.gtag('consent', 'update', { analytics_storage: enabled ? 'granted' : 'denied' });
  if (!enabled) return;
  if (!initialize) return;
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, {
    ...context,
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_domain: 'none',
    cookie_expires: 60 * 60 * 24 * 180,
    cookie_update: false,
  });
}

export function analyticsEvent(name, parameters) {
  window.gtag('event', name, { ...parameters, send_to: GA_ID });
}

export function loadAdvertising(ready) {
  // Queue interface expected by the Meta Pixel SDK.
  const pixel = function () {
    if (pixel.callMethod) pixel.callMethod.apply(pixel, arguments);
    else pixel.queue.push(arguments);
  };
  pixel.push = pixel;
  pixel.loaded = true;
  pixel.version = '2.0';
  pixel.queue = [];
  pixel.disablePushState = true;
  window.fbq = window._fbq = pixel;
  window.fbq('consent', 'revoke');
  loadScript('https://connect.facebook.net/en_US/fbevents.js', ready);
}

export function setAdvertising(enabled, initialize) {
  window.fbq('consent', enabled ? 'grant' : 'revoke');
  if (!enabled || !initialize) return;
  window.fbq('set', 'autoConfig', false, PIXEL_ID);
  window.fbq('init', PIXEL_ID);
}

export function advertisingEvent(name, parameters) {
  window.fbq(name === 'PageView' ? 'trackSingle' : 'trackSingleCustom', PIXEL_ID, name, parameters);
}

export function clearCookies(category) {
  const names = category === 'analytics' ? ['_ga', '_ga_VZG2T659LJ'] : ['_fbp', '_fbc'];
  for (const name of names) {
    for (const path of ['/', '/efomm/']) {
      document.cookie = name + '=; Max-Age=0; Secure; Path=' + path;
      document.cookie = name + '=; Max-Age=0; Secure; Path=' + path + '; Domain=' + location.hostname;
    }
  }
}
