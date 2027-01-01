(function () {
  var STORAGE_KEY = "lc_consent_v1";
  var banner = document.getElementById("cookie-banner");
  var settings = document.getElementById("cookie-settings");
  var acceptBtn = document.getElementById("cookie-accept");
  var rejectBtn = document.getElementById("cookie-reject");
  var withdrawBtn = document.getElementById("cookie-withdraw");
  var cfg = window.__LC_CONSENT__ || {};
  var gaId = cfg.gaId || "";
  var cfToken = cfg.cfToken || "";
  var adsenseClient = cfg.adsenseClient || "";

  function gpcEnabled() {
    try {
      return navigator.globalPrivacyControl === true;
    } catch (e) {
      return false;
    }
  }

  function readConsent() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function writeConsent(value) {
    var payload = {
      analytics: !!value.analytics,
      advertising: !!value.advertising,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return payload;
  }

  function cleanPageLocation() {
    try {
      return location.origin + location.pathname;
    } catch (e) {
      return undefined;
    }
  }

  function loadScript(src, attrs) {
    return new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[src="' + src + '"]');
      if (existing) {
        resolve(existing);
        return;
      }
      var s = document.createElement("script");
      s.src = src;
      s.async = true;
      if (attrs) {
        Object.keys(attrs).forEach(function (key) {
          s.setAttribute(key, attrs[key]);
        });
      }
      s.onload = function () {
        resolve(s);
      };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function enableAnalytics() {
    if (!gaId) return;
    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    window.gtag = gtag;
    gtag("consent", "update", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "granted",
    });
    loadScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(gaId)).then(function () {
      gtag("js", new Date());
      gtag("config", gaId, {
        anonymize_ip: true,
        page_location: cleanPageLocation(),
        send_page_view: true,
      });
    });

    if (cfToken) {
      var beacon = document.createElement("script");
      beacon.defer = true;
      beacon.src = "https://static.cloudflareinsights.com/beacon.min.js";
      beacon.setAttribute("data-cf-beacon", JSON.stringify({ token: cfToken }));
      document.body.appendChild(beacon);
    }
  }

  function enableAds() {
    if (!adsenseClient) return;
    window.gtag &&
      window.gtag("consent", "update", {
        ad_storage: "granted",
        ad_user_data: "granted",
        ad_personalization: "granted",
      });
    loadScript(
      "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(adsenseClient),
      { crossorigin: "anonymous" },
    );
  }

  function disableNonessential() {
    if (window.gtag) {
      window.gtag("consent", "update", {
        ad_storage: "denied",
        analytics_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
    }
  }

  function showBanner(show) {
    if (!banner) return;
    banner.hidden = !show;
  }

  function showSettings(show) {
    if (!settings) return;
    settings.hidden = !show;
  }

  function apply(consent, opts) {
    opts = opts || {};
    if (!consent || (!consent.analytics && !consent.advertising)) {
      disableNonessential();
      showBanner(opts.showBanner !== false);
      showSettings(true);
      return;
    }
    showBanner(false);
    showSettings(true);
    if (consent.analytics) enableAnalytics();
    else disableNonessential();
    if (consent.advertising) enableAds();
  }

  function reject(opts) {
    apply(writeConsent({ analytics: false, advertising: false }), {
      showBanner: !!(opts && opts.showBanner),
    });
  }

  function accept() {
    apply(writeConsent({ analytics: true, advertising: !!adsenseClient }), { showBanner: false });
  }

  // Conservative Consent Mode defaults before any choice.
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag("consent", "default", {
    ad_storage: "denied",
    analytics_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    wait_for_update: 500,
  });

  function withdraw(event) {
    if (event) event.preventDefault();
    reject({ showBanner: true });
    showSettings(true);
    if (banner && typeof banner.focus === "function") {
      try {
        banner.setAttribute("tabindex", "-1");
        banner.focus();
      } catch (e) {}
    }
  }

  if (acceptBtn) acceptBtn.addEventListener("click", accept);
  if (rejectBtn) rejectBtn.addEventListener("click", reject);
  if (withdrawBtn) withdrawBtn.addEventListener("click", withdraw);
  document.querySelectorAll('[data-consent-withdraw], #footer-cookie-settings').forEach(function (el) {
    el.addEventListener("click", withdraw);
  });

  var existing = readConsent();
  if (gpcEnabled()) {
    apply(writeConsent({ analytics: false, advertising: false }), { showBanner: false });
  } else if (!existing) {
    apply(null, { showBanner: true });
  } else {
    apply(existing, { showBanner: false });
  }
})();
