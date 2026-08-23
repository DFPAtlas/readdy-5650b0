import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getSEORouteConfig } from '@/data/seo';

const JSON_LD_ID = 'seo-json-ld';

/**
 * Injects only Schema.org JSON-LD structured data for the current route.
 *
 * This component deliberately does NOT mutate <title>, meta description,
 * keywords, canonical, Open Graph or Twitter Card tags — those stay static in
 * index.html and are managed by the platform. It exists purely to keep the
 * existing structured-data module (src/data/seo.ts) wired up without bundling
 * JSON-LD injection together with runtime OG/Twitter tag mutation.
 */
export default function SeoSchema() {
  const location = useLocation();

  useEffect(() => {
    const routeConfig = getSEORouteConfig(location.pathname);
    const structuredData = routeConfig.structuredData;

    let scriptEl = document.getElementById(JSON_LD_ID) as HTMLScriptElement | null;

    if (structuredData) {
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.id = JSON_LD_ID;
        scriptEl.type = 'application/ld+json';
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify(structuredData);
    } else if (scriptEl) {
      scriptEl.remove();
    }
  }, [location.pathname]);

  return null;
}