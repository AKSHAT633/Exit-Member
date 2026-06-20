// src/components/ui/Input/Input.jsx
import { forwardRef } from 'react';
import styles from './Input.module.css';

export const Input = forwardRef(({ 
  label, 
  error, 
  required, 
  id, 
  className = '', 
  ...props 
}, ref) => {
  return (
    <div className={`${styles.wrapper} ${className}`}>
      {label && (
        <label htmlFor={id} className={styles.label}>
          {label}
          {required && <span className={styles.required} aria-hidden="true">*</span>}
        </label>
      )}
      <input
        id={id}
        ref={ref}
        className={`${styles.input} ${error ? styles.error : ''}`}
        aria-invalid={error ? "true" : "false"}
        {...props}
      />
      {error && <span role="alert" className={styles.errorMsg}>{error}</span>}
    </div>
  );
});

Input.displayName = 'Input';
