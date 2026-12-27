import { useEffect, useLayoutEffect, useRef } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CompareTray } from './components/CompareTray';
import { Footer } from './components/Footer';
import { Nav } from './components/Nav';
import { CompareProvider } from './context/CompareContext';
import { FilterProvider } from './context/FilterContext';
import { CarDetail } from './pages/CarDetail';
import { Compare } from './pages/Compare';
import { Home } from './pages/Home';
import { IconFamily } from './pages/IconFamily';
import { Icons } from './pages/Icons';
import { Lineup } from './pages/Lineup';
import { Manifest } from './pages/Manifest';

function ScrollToTop() {
  const { pathname, state } = useLocation();
  const lastScrollYRef = useRef(0);
  const restoringRef = useRef(false);

  useEffect(() => {
    const onScroll = () => {
      if (restoringRef.current) return;
      lastScrollYRef.current = window.scrollY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useLayoutEffect(() => {
    if ((state as { keepScroll?: boolean } | null)?.keepScroll) {
      restoringRef.current = true;
      window.scrollTo({ top: lastScrollYRef.current, behavior: 'instant' });
      const raf = window.requestAnimationFrame(() => {
        restoringRef.current = false;
      });
      return () => window.cancelAnimationFrame(raf);
    }
    lastScrollYRef.current = 0;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, state]);

  return null;
}

function AppShell() {
  const location = useLocation();
  const keepScroll = Boolean((location.state as { keepScroll?: boolean } | null)?.keepScroll);

  return (
    <div className="flex min-h-screen flex-col bg-[#08090B] text-[#F4F4F0]">
      <ScrollToTop />
      <Nav />
      <main className="flex-1">
        <div key={location.pathname} className={keepScroll ? undefined : 'animate-route-enter'}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/lineup" element={<Lineup />} />
            <Route path="/lineup/:slug" element={<CarDetail />} />
            <Route path="/icons" element={<Icons />} />
            <Route path="/icons/:familyId" element={<IconFamily />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/manifest" element={<Manifest />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
      <Footer />
      <CompareTray />
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <FilterProvider>
        <CompareProvider>
          <AppShell />
        </CompareProvider>
      </FilterProvider>
    </HashRouter>
  );
}
