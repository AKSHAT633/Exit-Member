// src/pages/LoginPage.jsx
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './LoginPage.module.css';
import { BadgeCheck, Lock, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [authError, setAuthError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (data) => {
    try {
      setAuthError('');
      await login(data);
      navigate('/dashboard');
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        
        <div className={styles.header}>
          <img src="https://pakka.com/wp-content/themes/pakka/assets/img/logo.svg" alt="Pakka Logo" style={{ height: '45px', marginBottom: '0.5rem' }} />
          <p className={styles.subtitle}>Sign in to Member Exit Management</p>
        </div>

        {authError && (
          <div className={styles.errorAlert} role="alert">
            {authError}
          </div>
        )}

        <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
          
          {/* Employee Code Field */}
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
          
          {/* Password Field */}
          <div className={styles.fieldGroup}>
            <label htmlFor="password" className={styles.label}>Password</label>
            <div className={styles.inputWrapper}>
              <Lock className={styles.leftIcon} size={18} />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                className={styles.input}
                placeholder="••••••••"
                autoComplete="new-password"
                {...register('password', { required: 'Password is required' })}
                disabled={isSubmitting}
              />
              <button
                type="button"
                className={styles.rightIconBtn}
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                tabIndex="-1"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <span style={{ color: 'var(--danger-color)', fontSize: '0.8rem', fontWeight: 600 }}>{errors.password.message}</span>}
          </div>

          <Link to="/forgot-password" className={styles.forgotLink}>Forgot password?</Link>
          
          {/* Submit Button */}
          <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className={styles.spinIcon} size={20} />
                Signing in...
              </>
            ) : (
              <>
                Login
                <ArrowRight className={styles.arrowIcon} size={20} />
              </>
            )}
          </button>
        </form>
        


      </div>
    </div>
  );
}
