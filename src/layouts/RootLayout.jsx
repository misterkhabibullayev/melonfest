import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { OverlayScrollbar } from '../components/OverlayScrollbar';
import { NetworkToast } from '../components/NetworkToast';
import { CursorOrnamentSpotlight } from '../components/CursorOrnamentSpotlight';

export const RootLayout = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace(/^#/, '');
      const scrollToTarget = () => {
        const el = document.getElementById(targetId);
        if (!el) return false;
        const headerOffset = 96;
        const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        return true;
      };

      if (!scrollToTarget()) {
        const timer = setTimeout(scrollToTarget, 120);
        return () => clearTimeout(timer);
      }
      return undefined;
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    return undefined;
  }, [pathname, hash]);

  return (
    <div className="relative flex flex-col min-h-screen">
      <CursorOrnamentSpotlight />
      <Header />
      <main className="relative z-[1] flex-1 flex flex-col">
        <Outlet />
      </main>
      <Footer />
      <OverlayScrollbar />
      <NetworkToast />
    </div>
  );
};
