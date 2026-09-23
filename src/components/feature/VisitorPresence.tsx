// =============================================================================
// GarageFlow — Visitor Presence Lifecycle
// =============================================================================
// Single lifecycle integration point between the consent service, the router
// and the anonymous visitor-presence engine. Mounted once inside both the
// ConsentProvider and the BrowserRouter.
// =============================================================================

import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useConsent } from '@/hooks/useConsent';
import { PresenceEngine, isProductionHost, clearPresenceIdentifier } from '@/lib/presence';

export default function VisitorPresence() {
  const { isAllowed } = useConsent();
  const location = useLocation();
  const analyticsAllowed = isAllowed('analytics');

  const engineRef = useRef<PresenceEngine | null>(null);
  const prevAllowedRef = useRef(false);
  const prevRouteRef = useRef(location.pathname);

  // Start / stop the engine based on analytics consent. On genuine withdrawal
  // (not the initial "no choice yet" state) the identifier is cleared.
  useEffect(() => {
    const wasAllowed = prevAllowedRef.current;
    prevAllowedRef.current = analyticsAllowed;

    if (analyticsAllowed) {
      if (!isProductionHost()) return undefined;
      const engine = new PresenceEngine();
      engineRef.current = engine;
      void engine.start();
      return () => {
        engine.stop();
        engineRef.current = null;
      };
    }

    engineRef.current?.stop();
    engineRef.current = null;
    if (wasAllowed) {
      clearPresenceIdentifier();
    }
    return undefined;
  }, [analyticsAllowed]);

  // Route changes → one page_view per actual navigation.
  useEffect(() => {
    if (!isProductionHost() || !analyticsAllowed) return;
    if (prevRouteRef.current === location.pathname) return;
    prevRouteRef.current = location.pathname;
    engineRef.current?.notifyRouteChange();
  }, [location.pathname, analyticsAllowed]);

  return null;
}