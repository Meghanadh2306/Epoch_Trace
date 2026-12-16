import { useState, useEffect, useCallback } from 'react';

export const useScrollSpy = (sectionIds = ['home', 'about', 'services', 'industries', 'process', 'contact'], offset = 100) => {
  const [activeSection, setActiveSection] = useState(sectionIds[0] || 'home');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= offset && rect.bottom >= offset) {
            setActiveSection(id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [sectionIds, offset]);

  const scrollToSection = useCallback((id, navHeight = 72) => {
    const el = document.getElementById(id);
    if (el) {
      const prefersReduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const top = el.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  }, []);

  return { activeSection, scrolled, scrollToSection };
};
