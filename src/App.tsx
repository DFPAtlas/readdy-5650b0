import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "./router";
import { I18nextProvider } from "react-i18next";
import i18n from "./i18n";
import { ToastProvider } from "@/components/feature/Toast";
import { AuthProvider } from "@/contexts/AuthContext";
import { BranchProvider } from "@/contexts/BranchContext";
import { ConsentProvider } from "@/hooks/useConsent";
import CookieBanner from "@/components/feature/CookieBanner";
import CookiePreferencesModal from "@/components/feature/CookiePreferencesModal";
import VisitorPresence from "@/components/feature/VisitorPresence";
import SeoSchema from "@/components/feature/SeoSchema";
import ErrorBoundary from "@/components/feature/ErrorBoundary";
import SkipToContent from "@/components/feature/SkipToContent";
import ScrollToTop from "@/components/feature/ScrollToTop";


function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <BrowserRouter basename={__BASE_PATH__}>
        <ScrollToTop />
        <AuthProvider>
          <BranchProvider>
            <ConsentProvider>
              <ToastProvider>
                <SkipToContent />
                <SeoSchema />
                <ErrorBoundary>
                  <AppRoutes />
                </ErrorBoundary>
                <CookieBanner />
                <CookiePreferencesModal />
                <VisitorPresence />
              </ToastProvider>
            </ConsentProvider>
          </BranchProvider>
        </AuthProvider>
      </BrowserRouter>
    </I18nextProvider>
  );
}

export default App;