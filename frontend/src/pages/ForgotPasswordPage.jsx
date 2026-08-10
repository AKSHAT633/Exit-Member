import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import styles from './LoginPage.module.css';
import { BadgeCheck, ArrowLeft, Send, Loader2 } from 'lucide-react';
import axiosClient from '../api/axiosClient';

export default function ForgotPasswordPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const onSubmit = async (data) => {
    try {
      setMessage('');
      setError('');
      const response = await axiosClient.post('/auth/forgot-password', data);
      setMessage(response.data.message || 'Password reset instructions have been sent.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to process request. Please check the Employee Code.');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        
        <div className={styles.header}>
          <img src="https://pakka.com/wp-content/themes/pakka/assets/img/logo.svg" alt="Pakka Logo" style={{ height: '45px', marginBottom: '0.5rem' }} />
          <p className={styles.subtitle}>Reset your password</p>
        </div>

        {error && (
          <div className={styles.errorAlert} role="alert">
            {error}
          </div>
        )}

        {message && (
          <div style={{ background: 'var(--success-light, #e8f5e9)', border: '1px solid rgba(46, 125, 50, 0.2)', color: 'var(--success-color, #2e7d32)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600, textAlign: 'center' }} role="alert">
            {message}
          </div>
        )}

        <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
          
          <div className={styles.fieldGroup}>
            <label htmlFor="emp_code" className={styles.label}>Member Code</label>
            <div className={styles.inputWrapper}>
              <BadgeCheck className={styles.leftIcon} size={18} />
              <input
                id="emp_code"
                type="text"
                className={styles.input}
                placeholder="e.g. M00151"
                autoComplete="off"
                {...register('emp_code', { required: 'Member Code is required' })}
                disabled={isSubmitting}
              />
            </div>
            {errors.emp_code && <span style={{ color: 'var(--danger-color)', fontSize: '0.8rem', fontWeight: 600 }}>{errors.emp_code.message}</span>}
          </div>
          
          <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className={styles.spinIcon} size={20} />
                Sending...
              </>
            ) : (
              <>
                <Send size={18} />
                Reset Password
              </>
            )}
          </button>
          
          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
             <Link to="/login" className={styles.forgotLink} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', alignSelf: 'center' }}>
                <ArrowLeft size={16} /> Back to Login
             </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
