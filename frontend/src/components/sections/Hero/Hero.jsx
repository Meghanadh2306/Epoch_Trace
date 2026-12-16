import React, { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { SERVICES_DATA } from '../../../data/services.data.js';
import { COMPANY_DATA } from '../../../data/company.data.js';
import { Button } from '../../common/Button/Button.jsx';

const PREVIEW_SERVICES = SERVICES_DATA.slice(0, 4);

export const Hero = () => {
  const [selectedId, setSelectedId] = useState(PREVIEW_SERVICES[0].id);
  const activeService = PREVIEW_SERVICES.find((s) => s.id === selectedId) || PREVIEW_SERVICES[0];
  const ActiveIcon = activeService.icon;

  return (
    <section className="hero-section" id="home">
      <div className="container hero-grid">
        <div className="hero-narrative">
          <h1 className="hero-title">
            Training data and multilingual operations built for production AI
          </h1>
          <p className="hero-subtitle">
            EpochTrace delivers domain-annotated datasets, regional language localization, and structured quality assurance for teams building computer vision, speech, and language models.
          </p>

          <div className="hero-actions">
            <Button as="a" href="#services" variant="primary" size="md">
              <span>Explore services</span>
              <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
            </Button>
            <Button as="a" href="#contact" variant="outline" size="md">
              Contact us
            </Button>
          </div>
        </div>

        {/* Interactive Service Scope Preview built strictly from real services */}
        <div className="scope-preview" aria-label="Service capabilities preview">
          <div className="scope-header">
            <span className="scope-title">Service scope overview</span>
            <span className="scope-meta tabular-num">{activeService.formats}</span>
          </div>

          <div className="scope-tabs" role="tablist" aria-label="Core service domains">
            {PREVIEW_SERVICES.map((service) => {
              const Icon = service.icon;
              const isSelected = service.id === selectedId;
              return (
                <button
                  key={service.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`scope-tab ${isSelected ? 'active' : ''}`}
                  onClick={() => setSelectedId(service.id)}
                >
                  <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
                  <span>{service.title}</span>
                </button>
              );
            })}
          </div>

          <div className="scope-body" role="tabpanel">
            <div className="scope-service-head">
              <div className="scope-icon-box" aria-hidden="true">
                <ActiveIcon size={18} strokeWidth={1.5} />
              </div>
              <div>
                <h2 className="scope-service-title">{activeService.title}</h2>
                <p className="scope-service-desc">{activeService.description}</p>
              </div>
            </div>

            <div className="scope-deliverables">
              <p className="deliverables-heading">Included deliverables</p>
              <ul className="deliverables-list">
                {activeService.deliverables.map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={16} strokeWidth={1.5} className="deliverable-icon" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-pillars-band">
        <div className="container hero-pillars-grid">
          {COMPANY_DATA.pillars.map((pillar) => (
            <div className="hero-pillar" key={pillar.title}>
              <h2 className="pillar-heading">{pillar.title}</h2>
              <p className="pillar-desc">{pillar.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
