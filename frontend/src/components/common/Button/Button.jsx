import React from 'react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  type = 'button',
  onClick,
  className = '',
  as = 'button',
  href,
  ...props
}) => {
  const classes = `btn btn-${variant} btn-${size} ${className}`.trim();

  if (as === 'a' || href) {
    return (
      <a href={href} className={classes} onClick={onClick} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || isLoading}
      onClick={onClick}
      {...props}
    >
      {isLoading ? (
        <span className="btn-spinner-wrap">
          <span className="btn-spinner" aria-hidden="true"></span>
          <span>Sending...</span>
        </span>
      ) : (
        children
      )}
    </button>
  );
};
