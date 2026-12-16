import React, { useRef } from 'react';
import { Mail, MapPin, Phone, Clock } from 'lucide-react';
import { useContactForm } from '../../../hooks/useContactForm.js';
import { COMPANY_DATA } from '../../../data/company.data.js';
import { SERVICES_DATA } from '../../../data/services.data.js';
import { SectionHeader } from '../../common/SectionHeader/SectionHeader.jsx';
import { Input, Select, Textarea } from '../../common/FormField/FormField.jsx';
import { Button } from '../../common/Button/Button.jsx';

const SERVICE_OPTIONS = SERVICES_DATA.map((s) => ({
  value: s.title,
  label: s.title,
}));

export const Contact = () => {
  const {
    formData,
    fieldErrors,
    isSubmitting,
    isSubmitted,
    submitError,
    handleChange,
    handleSubmit,
  } = useContactForm();

  const successRef = useRef(null);

  const onFormSubmit = async (e) => {
    const result = await handleSubmit(e);
    if (result?.ok) {
      requestAnimationFrame(() => successRef.current?.focus());
    } else if (result?.firstErrorField) {
      document.getElementById(result.firstErrorField)?.focus();
    }
  };

  return (
    <section className="section section-alt" id="contact">
      <div className="container">
        <SectionHeader
          label="Contact"
          title="Contact Us"
          subtitle="Share your data requirements or request a custom scope assessment."
          align="center"
        />

        <div className="contact-layout">
          <div className="contact-info">
            <h3 className="contact-subheading">Get in touch</h3>
            <p className="contact-desc">Our team in Hyderabad reviews project inquiries within one business day.</p>

            <div className="contact-details">
              <div className="contact-item">
                <div className="contact-icon" aria-hidden="true">
                  <MapPin size={18} strokeWidth={1.5} />
                </div>
                <div>
                  <h4 className="contact-item-label">Registered Office</h4>
                  <p className="contact-item-value">{COMPANY_DATA.office.address}</p>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon" aria-hidden="true">
                  <Mail size={18} strokeWidth={1.5} />
                </div>
                <div>
                  <h4 className="contact-item-label">Email</h4>
                  <a href={`mailto:${COMPANY_DATA.contact.email}`} className="contact-item-link">
                    {COMPANY_DATA.contact.email}
                  </a>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon" aria-hidden="true">
                  <Phone size={18} strokeWidth={1.5} />
                </div>
                <div>
                  <h4 className="contact-item-label">Phone</h4>
                  <a href={COMPANY_DATA.contact.phoneHref} className="contact-item-link tabular-num">
                    {COMPANY_DATA.contact.phone}
                  </a>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon" aria-hidden="true">
                  <Clock size={18} strokeWidth={1.5} />
                </div>
                <div>
                  <h4 className="contact-item-label">Working Hours</h4>
                  <p className="contact-item-value tabular-num">{COMPANY_DATA.contact.hours}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="contact-form-wrapper">
            {isSubmitted ? (
              <div
                ref={successRef}
                tabIndex={-1}
                role="status"
                aria-live="polite"
                className="success-message"
              >
                <div className="success-icon" aria-hidden="true">✓</div>
                <h3>Inquiry sent</h3>
                <p>Thank you for reaching out. Our team will follow up shortly.</p>
              </div>
            ) : (
              <form className="contact-form" onSubmit={onFormSubmit} noValidate>
                {submitError && (
                  <div className="form-submit-error" role="alert">
                    {submitError}
                  </div>
                )}

                <div className="form-row">
                  <Input
                    id="fullName"
                    label="Full Name"
                    placeholder="Your name"
                    value={formData.fullName}
                    onChange={handleChange}
                    error={fieldErrors.fullName}
                    required
                  />
                  <Input
                    id="emailAddress"
                    type="email"
                    label="Email Address"
                    placeholder="name@company.com"
                    value={formData.emailAddress}
                    onChange={handleChange}
                    error={fieldErrors.emailAddress}
                    required
                  />
                </div>

                <div className="form-row">
                  <Input
                    id="companyName"
                    label="Company Name"
                    placeholder="Organization"
                    value={formData.companyName}
                    onChange={handleChange}
                    error={fieldErrors.companyName}
                  />
                  <Select
                    id="serviceInterest"
                    label="Service Interested In"
                    placeholder="Select service"
                    options={SERVICE_OPTIONS}
                    value={formData.serviceInterest}
                    onChange={handleChange}
                  />
                </div>

                <Textarea
                  id="message"
                  label="Project Details"
                  placeholder="Describe your dataset modality, languages, or volume"
                  value={formData.message}
                  onChange={handleChange}
                  error={fieldErrors.message}
                  rows={4}
                  required
                />

                <Button type="submit" variant="primary" size="md" isLoading={isSubmitting} className="submit-btn">
                  Send message
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
