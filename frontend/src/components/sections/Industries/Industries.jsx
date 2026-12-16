import React from 'react';
import { INDUSTRIES_DATA } from '../../../data/industries.data.js';
import { SectionHeader } from '../../common/SectionHeader/SectionHeader.jsx';

export const Industries = () => {
  return (
    <section className="section section-alt" id="industries">
      <div className="container">
        <SectionHeader
          label="Sector Coverage"
          title="Industries We Serve"
          subtitle="Powering AI transformation across diverse sectors with domain-specific data solutions."
          align="center"
        />

        <div className="industries-grid">
          {INDUSTRIES_DATA.map((ind) => {
            const Icon = ind.icon;
            return (
              <div className="industry-card" key={ind.name}>
                <div className="industry-icon" aria-hidden="true">
                  <Icon size={20} strokeWidth={1.5} />
                </div>
                <p className="industry-name">{ind.name}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
