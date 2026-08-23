// =============================================================================
// GarageFlow — Skip to Main Content
// =============================================================================
// Visible-on-focus link that lets keyboard users bypass the navigation.
// Included once in App.tsx, targets the <main> element on every page.
// =============================================================================

export default function SkipToContent() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:bg-primary-500 focus:text-background-50 focus:rounded-md focus:text-sm focus:font-semibold focus:shadow-lg focus:outline-none"
    >
      Skip to main content
    </a>
  );
}