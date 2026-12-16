import React from 'react';
import { PROCESS_STEPS_DATA } from '../../../data/process.data.js';
import { SectionHeader } from '../../common/SectionHeader/SectionHeader.jsx';

export const Process = () => {
  return (
    <section className="section" id="process">
      <div className="container">
        <SectionHeader
          label="Methodology"
          title="Our Process"
          subtitle="A proven seven-stage workflow for high-quality AI training data."
          align="center"
        />

        <ol className="process-timeline">
          {PROCESS_STEPS_DATA.map((item, index) => {
            const Icon = item.icon;
            return (
              <li className="timeline-item" key={item.step}>
                <div className="timeline-marker">
                  <div className="marker-icon" aria-hidden="true">
                    <Icon size={18} strokeWidth={1.5} />
                  </div>
                  {index !== PROCESS_STEPS_DATA.length - 1 && (
                    <div className="timeline-line" aria-hidden="true"></div>
                  )}
                </div>
                <div className="timeline-content">
                  <h3 className="timeline-title">
                    <span className="step-num tabular-num">{item.step}.</span> {item.title}
                  </h3>
                  <p className="timeline-desc">{item.description}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};
