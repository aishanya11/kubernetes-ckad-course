(() => {
  const id = 'G-C3S4YPHBR2';
  const key = 'cloudpreflight-analytics';
  if (location.origin !== 'https://cloudpreflight.com' || navigator.globalPrivacyControl) return;

  function start() {
    const main = document.querySelector('main');
    if (!main || document.getElementById(key)) return;
    let choice;
    try { choice = localStorage.getItem(key); } catch { return; }
    let loaded = false;
    function measure() {
      if (loaded) return;
      loaded = true;
      window.dataLayer = window.dataLayer || [];
      function gtag() { window.dataLayer.push(arguments); }
      gtag('consent', 'default', {
        analytics_storage: 'granted', ad_storage: 'denied',
        ad_user_data: 'denied', ad_personalization: 'denied'
      });
      gtag('js', new Date());
      let referrer = '';
      try { referrer = new URL(document.referrer).origin; } catch {}
      gtag('config', id, {
        page_location: location.origin + location.pathname,
        page_referrer: referrer,
        allow_google_signals: false, allow_ad_personalization_signals: false
      });
      const tag = document.createElement('script');
      tag.async = true;
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      document.head.append(tag);
    }

    const panel = document.createElement('aside');
    panel.id = key;
    panel.setAttribute('aria-label', 'Analytics preferences');
    panel.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 0;font:14px/1.5 system-ui;color:var(--muted,inherit)';
    function button(text, action) {
      const el = document.createElement('button');
      el.type = 'button';
      el.style.cssText = 'font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:8px;padding:6px 12px;cursor:pointer';
      el.textContent = text;
      el.onclick = action;
      return el;
    }
    const settings = button('Analytics settings', () => show(true));
    function save(value) {
      try { localStorage.setItem(key, value); } catch { return; }
      choice = value;
      if (value === 'yes') measure();
      else if (loaded) {
        window['ga-disable-' + id] = true;
        for (const name of ['_ga', '_ga_' + id.slice(2)]) {
          document.cookie = name + '=; Max-Age=0; Path=/; Domain=cloudpreflight.com; Secure';
        }
        location.reload();
        return;
      }
      collapse();
      settings.focus({preventScroll:true});
    }
    function collapse() {
      panel.replaceChildren(settings);
      main.append(panel);
    }
    function show(editing) {
      const info = document.createElement('span');
      info.style.flex = '1 1 280px';
      info.textContent = (editing ? 'Analytics is ' + (choice === 'yes' ? 'on. ' : 'off. ') : '') +
        'Allow Google Analytics cookies to measure visits, traffic sources and lesson views? You can change this below anytime. ';
      const link = document.createElement('a');
      link.href = 'https://policies.google.com/technologies/partner-sites';
      link.textContent = 'How Google uses data';
      info.append(link);
      const allow = button('Allow', () => save('yes'));
      panel.replaceChildren(info, allow, button('Decline', () => save('no')));
      if (editing) allow.focus();
      else main.prepend(panel);
    }
    if (choice === 'yes') measure();
    if (choice === 'yes' || choice === 'no') collapse();
    else show(false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
