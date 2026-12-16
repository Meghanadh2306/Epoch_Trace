import React from 'react';
import { ArrowRight } from 'lucide-react';
import { SERVICES_DATA } from '../../../data/services.data.js';
import { SectionHeader } from '../../common/SectionHeader/SectionHeader.jsx';
import { Button } from '../../common/Button/Button.jsx';

export const Services = () => {
  return (
    <section className="section" id="services">
      <div className="container">
        <SectionHeader
          label="Capabilities"
          title="Our Core Services"
          subtitle="End-to-end data services and AI solutions to build better intelligence."
          align="center"
        />

        <div className="services-grid">
          {SERVICES_DATA.map((service) => {
            const Icon = service.icon;
            return (
              <article className="service-card" key={service.id}>
                <div className="service-icon" aria-hidden="true">
                  <Icon size={20} strokeWidth={1.5} />
                </div>
                <h3 className="service-title">{service.title}</h3>
                <p className="service-desc">{service.description}</p>
                <p className="service-formats tabular-num">{service.formats}</p>
              </article>
            );
          })}
        </div>

        <div className="services-cta-banner">
          <div className="banner-text">
            <h3>Ready to build better AI with high-quality data?</h3>
            <p>Let us organize your data operations and support your next training milestone.</p>
          </div>
          <Button as="a" href="#contact" variant="primary" size="md">
            <span>Get started</span>
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  );
};
