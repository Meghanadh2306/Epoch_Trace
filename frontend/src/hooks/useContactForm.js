import { useState, useCallback, useRef, useEffect } from 'react';
import { validateContactForm } from '../utils/validators.js';
import { contactApi } from '../api/contactApi.js';

const INITIAL_FORM = {
  fullName: '',
  emailAddress: '',
  companyName: '',
  serviceInterest: '',
  message: '',
};

export const useContactForm = () => {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const timerRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      abortRef.current?.abort();
    };
  }, []);

  const handleChange = useCallback((e) => {
    const { id, name, value } = e.target;
    const key = id || name;
    setFormData((prev) => ({ ...prev, [key]: value }));

    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setSubmitError(null);
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      if (e?.preventDefault) e.preventDefault();

      const { isValid, errors } = validateContactForm(formData);
      if (!isValid) {
        setFieldErrors(errors);
        return { ok: false, firstErrorField: Object.keys(errors)[0] };
      }

      setIsSubmitting(true);
      setSubmitError(null);
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        await contactApi.submitInquiry(formData, controller.signal);
        setIsSubmitted(true);
        setFormData(INITIAL_FORM);
        setFieldErrors({});

        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setIsSubmitted(false), 6000);
        return { ok: true };
      } catch (err) {
        if (err?.name === 'AbortError') return { ok: false };
        setSubmitError(err?.message || 'Unable to send your message. Please email info@epochtrace.in.');
        return { ok: false };
      } finally {
        setIsSubmitting(false);
      }
    },
    [formData]
  );

  return {
    formData,
    fieldErrors,
    isSubmitting,
    isSubmitted,
    submitError,
    handleChange,
    handleSubmit,
  };
};
