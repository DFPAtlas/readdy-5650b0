import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;

    // Prevent global smooth-scroll CSS from visibly animating
    // from the previous page position.
    root.style.scrollBehavior = 'auto';

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'auto',
    });

    // Fallbacks for browser compatibility.
    root.scrollTop = 0;
    document.body.scrollTop = 0;

    root.style.scrollBehavior = previousScrollBehavior;
  }, [pathname]);

  return null;
}