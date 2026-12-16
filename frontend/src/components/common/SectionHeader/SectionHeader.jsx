import React from 'react';

export const SectionHeader = ({ label, title, subtitle, align = 'left' }) => {
  return (
    <div className={`section-header section-header-${align}`}>
      {label && <p className="section-eyebrow">{label}</p>}
      {title && <h2 className="section-title">{title}</h2>}
      {subtitle && <p className="section-subtitle">{subtitle}</p>}
    </div>
  );
};
