// src/components/ui/Button/Button.jsx
import styles from './Button.module.css';

export function Button({ 
  children, 
  variant = 'primary', 
  fullWidth = false, 
  className = '', 
  ...props 
}) {
  const btnClass = `
    ${styles.btn} 
    ${styles[variant]} 
    ${fullWidth ? styles.fullWidth : ''} 
    ${className}
  `.trim();

  return (
    <button className={btnClass} {...props}>
      {children}
    </button>
  );
}
