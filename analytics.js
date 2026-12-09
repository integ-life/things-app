// Production page counts only. Never send fragments, user content or query params other than utm_*.
// The page_view sends an external referrer as its origin only (same-host referrers are dropped).
(() => {
  if (location.hostname !== 'things.integ.life' || window.top !== window.self || window.integAnalyticsStarted) return;
  // Internal visits (the owner's own devices): ?internal=1 sets the family-wide cookie, ?internal=0 clears it.
  // While it is set nothing is queued or loaded. Same function as internalVisit in integ-gtm.js (that file loads
  // later, so this copy runs first).
  const internalVisit = () => {
    try {
      const flag = new URLSearchParams(location.search).get('internal');
      const cookie = (value, age) =>
        (document.cookie = `integ_internal=${value}; Domain=.integ.life; Path=/; Max-Age=${age}; SameSite=Lax; Secure`);
      if (flag === '0') cookie('', 0);
      else if (flag !== null) cookie('1', 63072000);
      return /(?:^|;\s*)integ_internal=1(?:;|$)/.test(document.cookie);
    } catch {
      return false;
    }
  };
  if (internalVisit()) return;
  window.integAnalyticsStarted = true;
  const publicPaths = new Set(['/', '/index.html']);
  const path = publicPaths.has(location.pathname) ? location.pathname : '/not-found';
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('js', new Date());
  const utm = new URLSearchParams();
  const params = new URLSearchParams(location.search);
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) if (params.has(key)) utm.set(key, params.get(key));
  const query = utm.toString() ? `?${utm}` : '';
  let referrer = '';
  try {
    const url = document.referrer ? new URL(document.referrer) : null;
    if (url && url.hostname !== location.hostname && url.origin !== 'null') referrer = `${url.origin}/`;
  } catch { referrer = ''; }
  const page = { page_location: `https://things.integ.life${path}${query}`, page_title: 'Integ Things', page_referrer: referrer };
  const GA_ROLLUP_ID = 'G-S3SWEL5RC8'; // shared integ.life all-sites rollup property
  const config = {
    ...page,
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  };
  gtag('config', 'G-3Q4M53BMJQ', config);
  gtag('config', GA_ROLLUP_ID, config);
  gtag('event', 'page_view', { ...page, send_to: ['G-3Q4M53BMJQ', GA_ROLLUP_ID] });
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=G-3Q4M53BMJQ';
  document.head.append(script);
  // The family GTM container and the universal events (integ-gtm.js). It never sends page_view; it gets the same
  // sanitized page fields as the page_view above. private: the signed-in inventory shares this one URL, so no link
  // targets, no file names, error type only. The app reports item_create through window.integGtm.event.
  const family = document.createElement('script');
  family.async = true;
  family.src = '/integ-gtm.js?v=1';
  family.onload = () => window.integGtm?.start({ ga_id: 'G-3Q4M53BMJQ', kind: 'app', private: true, ...page });
  document.head.append(family);
})();
