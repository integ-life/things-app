// Production page counts only. Never send fragments, user content or query params other than utm_*.
// The page_view sends an external referrer as its origin only (same-host referrers are dropped).
(() => {
  if (location.hostname !== 'things.integ.life' || window.top !== window.self || window.integAnalyticsStarted) return;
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
})();
