import React from 'react';
import { COMPANY_DATA } from '../../../data/company.data.js';
import { BRAND_CONFIG } from '../../../config/navigation.config.js';

export const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <div className="footer-brand-lockup">
            <span className="brand-mark" aria-hidden="true">
              <span className="brand-dot"></span>
            </span>
            <span className="footer-brand-name">
              {BRAND_CONFIG.prefix}
              <span className="brand-wordmark-accent">{BRAND_CONFIG.accent}</span>
            </span>
          </div>
          <p className="footer-brand-desc">{COMPANY_DATA.mission}</p>
        </div>

        <div className="footer-col">
          <h3 className="footer-col-title">Capabilities</h3>
          <ul className="footer-links">
            <li><a href="#services">AI Data Annotation</a></li>
            <li><a href="#services">NLP Services</a></li>
            <li><a href="#services">Audio Services</a></li>
            <li><a href="#services">Computer Vision</a></li>
            <li><a href="#services">Translation &amp; Localization</a></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3 className="footer-col-title">Organization</h3>
          <ul className="footer-links">
            <li><a href="#about">Who We Are</a></li>
            <li><a href="#industries">Industries</a></li>
            <li><a href="#process">Our Process</a></li>
            <li><a href="#contact">Contact Us</a></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3 className="footer-col-title">Contact</h3>
          <ul className="footer-links">
            <li>
              <a href={`mailto:${COMPANY_DATA.contact.email}`}>{COMPANY_DATA.contact.email}</a>
            </li>
            <li>
              <a href={COMPANY_DATA.contact.phoneHref} className="tabular-num">
                {COMPANY_DATA.contact.phone}
              </a>
            </li>
            <li className="footer-location">{COMPANY_DATA.office.shortLocation}</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p className="footer-copy">
            &copy; {new Date().getFullYear()} {COMPANY_DATA.legalName}. All rights reserved.
          </p>
          <a href="#home" className="footer-top-link">
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
};
