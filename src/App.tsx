import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { DEFAULT_SITE_CONTENT } from './data/defaultSiteContent';
import type { SiteContent } from './types/site';
import { GlassHero } from './components/GlassHero';
import { ExtendedSections } from './components/ExtendedSections';
import { AdminPage } from './components/AdminPage';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';

function isAdminPath(): boolean {
  return window.location.pathname.replace(/\/+$/, '') === '/admin';
}

export default function App() {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [isDark, setIsDark] = useState<boolean>(true);
  const [routeIsAdmin, setRouteIsAdmin] = useState<boolean>(() => isAdminPath());

  // Fetch live editable site content from backend API
  useEffect(() => {
    let active = true;
    fetch('/api/site')
      .then((res) => (res.ok ? res.json() : DEFAULT_SITE_CONTENT))
      .then((data: SiteContent) => {
        if (!active) return;
        setContent(data);
        setIsDark(data.theme.defaultMode !== 'light');
      })
      .catch(() => {
        // Fallback silently to default static content if offline
      });
    return () => {
      active = false;
    };
  }, []);

  // Sync Tailwind .dark class and dynamic theme CSS variables
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.style.setProperty('--site-accent', content.theme.accentColor || '#06b6d4');
    root.style.setProperty('--site-blue', content.theme.secondaryBlue || '#2563eb');
    root.style.setProperty('--site-navy', content.theme.navyBackground || '#07152b');
  }, [isDark, content.theme]);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => setRouteIsAdmin(isAdminPath());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (path: '/' | '/admin') => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRouteIsAdmin(path === '/admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (routeIsAdmin) {
    return (
      <MotionConfig reducedMotion="user">
        <AdminPage
          siteContent={content}
          onContentSaved={(updated) => setContent(updated)}
          onExitAdmin={() => navigateTo('/')}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen">
        <main>
          <GlassHero
            content={content}
            isDark={isDark}
            onToggleTheme={() => setIsDark((prev) => !prev)}
          />
          <ExtendedSections
            content={content}
            onNavigateAdmin={() => navigateTo('/admin')}
          />
        </main>
        <FloatingWhatsApp settings={content.settings.whatsapp} />
      </div>
    </MotionConfig>
  );
}
