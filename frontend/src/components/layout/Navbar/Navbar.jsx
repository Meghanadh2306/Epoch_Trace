import React, { useState, useEffect, useRef } from 'react';
import { Menu, X } from 'lucide-react';
import { useScrollSpy } from '../../../hooks/useScrollSpy.js';
import { NAV_LINKS, BRAND_CONFIG } from '../../../config/navigation.config.js';
import { Button } from '../../common/Button/Button.jsx';

export const Navbar = ({ onDrawerChange }) => {
  const { activeSection, scrolled, scrollToSection } = useScrollSpy([
    'home',
    'about',
    'services',
    'industries',
    'process',
    'contact',
  ]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const toggleBtnRef = useRef(null);

  useEffect(() => {
    onDrawerChange?.(mobileMenuOpen);
  }, [mobileMenuOpen, onDrawerChange]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleNavClick = (e, id) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    scrollToSection(id);
  };

  return (
    <header className={`navbar-header ${scrolled ? 'scrolled' : ''}`}>
      <div className="container nav-inner">
        <a href="#home" className="brand-link" onClick={(e) => handleNavClick(e, 'home')}>
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-dot"></span>
          </span>
          <span className="brand-wordmark">
            {BRAND_CONFIG.prefix}
            <span className="brand-wordmark-accent">{BRAND_CONFIG.accent}</span>
          </span>
        </a>

        <button
          ref={toggleBtnRef}
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="primary-navigation"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileMenuOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
        </button>

        <nav
          id="primary-navigation"
          aria-label="Primary navigation"
          className={`nav-drawer ${mobileMenuOpen ? 'open' : ''}`}
        >
          <ul className="nav-list">
            {NAV_LINKS.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  className={`nav-link ${activeSection === item.id ? 'active' : ''}`}
                  onClick={(e) => handleNavClick(e, item.id)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <Button
            as="a"
            href="#contact"
            variant="primary"
            size="sm"
            className="nav-cta"
            onClick={(e) => handleNavClick(e, 'contact')}
          >
            Contact Us
          </Button>
        </nav>
      </div>
    </header>
  );
};
