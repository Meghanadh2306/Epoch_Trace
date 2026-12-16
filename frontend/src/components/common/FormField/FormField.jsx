import React from 'react';

export const Input = ({
  id,
  name,
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  required = false,
  error,
  disabled = false,
  ...props
}) => {
  const fieldId = id || name;
  const errorId = `${fieldId}-error`;

  return (
    <div className="form-group">
      {label && (
        <label htmlFor={fieldId} className="field-label">
          {label}
          {required && <span className="req" aria-hidden="true"> *</span>}
        </label>
      )}
      <input
        type={type}
        id={fieldId}
        name={name || id}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`field-control ${error ? 'field-control-error' : ''}`}
        {...props}
      />
      {error && (
        <span id={errorId} className="field-error-msg" role="alert">
          {error}
        </span>
      )}
    </div>
  );
};

export const Select = ({
  id,
  name,
  label,
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  required = false,
  error,
  disabled = false,
  ...props
}) => {
  const fieldId = id || name;
  const errorId = `${fieldId}-error`;

  return (
    <div className="form-group">
      {label && (
        <label htmlFor={fieldId} className="field-label">
          {label}
          {required && <span className="req" aria-hidden="true"> *</span>}
        </label>
      )}
      <select
        id={fieldId}
        name={name || id}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`field-control ${error ? 'field-control-error' : ''}`}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value || opt} value={opt.value || opt}>
            {opt.label || opt}
          </option>
        ))}
      </select>
      {error && (
        <span id={errorId} className="field-error-msg" role="alert">
          {error}
        </span>
      )}
    </div>
  );
};

export const Textarea = ({
  id,
  name,
  label,
  placeholder,
  value,
  onChange,
  rows = 4,
  required = false,
  error,
  disabled = false,
  ...props
}) => {
  const fieldId = id || name;
  const errorId = `${fieldId}-error`;

  return (
    <div className="form-group">
      {label && (
        <label htmlFor={fieldId} className="field-label">
          {label}
          {required && <span className="req" aria-hidden="true"> *</span>}
        </label>
      )}
      <textarea
        id={fieldId}
        name={name || id}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        rows={rows}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`field-control field-textarea ${error ? 'field-control-error' : ''}`}
        {...props}
      />
      {error && (
        <span id={errorId} className="field-error-msg" role="alert">
          {error}
        </span>
      )}
    </div>
  );
};
