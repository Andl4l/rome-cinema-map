// Модуль аналитики посетителей для статического сайта на GitHub Pages.
// Чтобы включить сбор статистики, достаточно вписать свой ID в одно из полей ниже:
//
// 1. Яндекс.Метрика (лучше для РФ/СНГ, бесплатная, с Вебвизором и картой кликов):
//    https://metrika.yandex.ru → Добавить счётчик → вписать число в yandexMetricaId (например, 98765432)
//
// 2. GoatCounter (приватная, супер-лёгкая, без cookie-баннера, бесплатная):
//    https://www.goatcounter.com → выбрать код (например, 'romecinema') → вписать в goatcounterCode
//
// 3. Google Analytics 4 (если привычнее GA4):
//    https://analytics.google.com → вписать Measurement ID (например, 'G-XXXXXXXXXX')

export const ANALYTICS_CONFIG = {
  yandexMetricaId: null,
  goatcounterCode: '',
  ga4MeasurementId: '',
};

let initialized = false;

export function initAnalytics() {
  if (initialized) return;
  initialized = true;

  // 1. Yandex Metrica
  if (ANALYTICS_CONFIG.yandexMetricaId) {
    const id = Number(ANALYTICS_CONFIG.yandexMetricaId);
    window.ym =
      window.ym ||
      function () {
        (window.ym.a = window.ym.a || []).push(arguments);
      };
    window.ym.l = Date.now();
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://mc.yandex.ru/metrika/tag.js';
    document.head.appendChild(s);
    window.ym(id, 'init', {
      clickmap: true,
      trackLinks: true,
      accurateTrackBounce: true,
      webvisor: true,
    });
  }

  // 2. GoatCounter
  if (ANALYTICS_CONFIG.goatcounterCode) {
    const s = document.createElement('script');
    s.async = true;
    s.dataset.goatcounter = `https://${ANALYTICS_CONFIG.goatcounterCode}.goatcounter.com/count`;
    s.src = 'https://gc.zgo.at/count.js';
    document.head.appendChild(s);
  }

  // 3. Google Analytics 4
  if (ANALYTICS_CONFIG.ga4MeasurementId) {
    const id = ANALYTICS_CONFIG.ga4MeasurementId;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', id);
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(s);
  }
}

export function trackEvent(eventName, params = {}) {
  try {
    if (ANALYTICS_CONFIG.yandexMetricaId && typeof window.ym === 'function') {
      window.ym(Number(ANALYTICS_CONFIG.yandexMetricaId), 'reachGoal', eventName, params);
    }
    if (ANALYTICS_CONFIG.goatcounterCode && window.goatcounter?.count) {
      window.goatcounter.count({
        path: `event/${eventName}`,
        title: JSON.stringify(params).slice(0, 100),
        event: true,
      });
    }
    if (ANALYTICS_CONFIG.ga4MeasurementId && typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    }
  } catch {
    // Analytics must never break the UI
  }
}
