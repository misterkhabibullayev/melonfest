import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from '../components/Header';
import { OverlayScrollbar } from '../components/OverlayScrollbar';

export const RootLayout = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <div className="relative flex min-h-screen flex-col bg-[#FAF8F3] dark:bg-[#06181D] text-[#13262A] dark:text-[#F1F6F6] transition-colors duration-300">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <OverlayScrollbar />
    </div>
  );
};
