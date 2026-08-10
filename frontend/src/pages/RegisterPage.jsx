// src/pages/RegisterPage.jsx
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './RegisterPage.module.css';
import { BadgeCheck, Lock, Eye, EyeOff, ArrowRight, Loader2, User, Mail, Phone, Briefcase, Building } from 'lucide-react';

export default function RegisterPage() {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
  const { registerUser } = useAuth();
  const navigate = useNavigate();
  const [authError, setAuthError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const password = watch('password');

  const onSubmit = async (data) => {
    try {
      setAuthError('');
      // Using mapRole logic on backend, so we don't strictly need to pass `role`, 
      // but we will pass user_type=0 (Employee) by default.
      await registerUser({
        name: data.name,
        email_id: data.email,
        password: data.password,
        emp_code: data.employeeId,
        phone: data.mobile,
        designation: data.designation,
        sangh_code: data.sanghCode,
      });
      // AuthContext's registerUser will login automatically and set the user
      navigate('/dashboard');
    } catch (err) {
      setAuthError(err.response?.data?.message || err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card} style={{ maxWidth: '600px' }}>
        
        <div className={styles.header}>
          <img src="https://pakka.com/wp-content/themes/pakka/assets/img/logo.svg" alt="Pakka Logo" style={{ height: '45px', marginBottom: '0.5rem' }} />
          <p className={styles.subtitle}>Create a New Member Account</p>
        </div>

        {authError && (
          <div className={styles.errorAlert} role="alert">
            {authError}
          </div>
        )}

        <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {/* Full Name */}
            <div className={styles.fieldGroup}>
              <label htmlFor="name" className={styles.label}>Full Name</label>
              <div className={styles.inputWrapper}>
                <User className={styles.leftIcon} size={18} />
                <input
                  id="name"
                  type="text"
                  className={styles.input}
                  placeholder="John Doe"
                  {...register('name', { required: 'Name is required' })}
                  disabled={isSubmitting}
                />
              </div>
              {errors.name && <span style={{ color: 'var(--danger-color)', fontSize: '0.8rem', fontWeight: 600 }}>{errors.name.message}</span>}
            </div>

            {/* Email Address */}
            <div className={styles.fieldGroup}>
              <label htmlFor="email" className={styles.label}>Email Address</label>
              <div className={styles.inputWrapper}>
                <Mail className={styles.leftIcon} size={18} />
                <input
                  id="email"
                  type="email"
                  className={styles.input}
                  placeholder="john@pakka.com"
                  {...register('email', { 
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' }
                  })}
                  disabled={isSubmitting}
                />
              </div>
              {errors.email && <span style={{ color: 'var(--danger-color)', fontSize: '0.8rem', fontWeight: 600 }}>{errors.email.message}</span>}
            </div>

            {/* Employee Code */}
            <div className={styles.fieldGroup}>
              <label htmlFor="employeeId" className={styles.label}>Member Code</label>
              <div className={styles.inputWrapper}>
                <BadgeCheck className={styles.leftIcon} size={18} />
                <input
                  id="employeeId"
                  type="text"
                  className={styles.input}
                  placeholder="e.g. M00151"
                  {...register('employeeId', { required: 'Member Code is required' })}
                  disabled={isSubmitting}
                />
              </div>
              {errors.employeeId && <span style={{ color: 'var(--danger-color)', fontSize: '0.8rem', fontWeight: 600 }}>{errors.employeeId.message}</span>}
            </div>

            {/* Mobile Number */}
            <div className={styles.fieldGroup}>
              <label htmlFor="mobile" className={styles.label}>Mobile Number</label>
              <div className={styles.inputWrapper}>
                <Phone className={styles.leftIcon} size={18} />
                <input
                  id="mobile"
                  type="text"
                  className={styles.input}
                  placeholder="+91 9876543210"
                  {...register('mobile')}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {/* Designation */}
            <div className={styles.fieldGroup}>
              <label htmlFor="designation" className={styles.label}>Designation</label>
              <div className={styles.inputWrapper}>
                <Briefcase className={styles.leftIcon} size={18} />
                <input
                  id="designation"
                  type="text"
                  className={styles.input}
                  placeholder="Software Engineer"
                  {...register('designation')}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {/* Sangh Code */}
            <div className={styles.fieldGroup}>
              <label htmlFor="sanghCode" className={styles.label}>Sangh Code</label>
              <div className={styles.inputWrapper}>
                <Building className={styles.leftIcon} size={18} />
                <input
                  id="sanghCode"
                  type="text"
                  className={styles.input}
                  placeholder="e.g. SS1"
                  {...register('sanghCode')}
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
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
                  {...register('password', { 
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Minimum 6 characters' }
                  })}
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  className={styles.rightIconBtn}
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex="-1"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <span style={{ color: 'var(--danger-color)', fontSize: '0.8rem', fontWeight: 600 }}>{errors.password.message}</span>}
            </div>

            {/* Confirm Password Field */}
            <div className={styles.fieldGroup}>
              <label htmlFor="confirmPassword" className={styles.label}>Confirm Password</label>
              <div className={styles.inputWrapper}>
                <Lock className={styles.leftIcon} size={18} />
                <input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  className={styles.input}
                  placeholder="••••••••"
                  {...register('confirmPassword', { 
                    required: 'Confirm your password',
                    validate: value => value === password || 'Passwords do not match'
                  })}
                  disabled={isSubmitting}
                />
              </div>
              {errors.confirmPassword && <span style={{ color: 'var(--danger-color)', fontSize: '0.8rem', fontWeight: 600 }}>{errors.confirmPassword.message}</span>}
            </div>
          </div>

          
          {/* Submit Button */}
          <button type="submit" className={styles.submitBtn} disabled={isSubmitting} style={{ marginTop: '1rem' }}>
            {isSubmitting ? (
              <>
                <Loader2 className={styles.spinIcon} size={20} />
                Creating Account...
              </>
            ) : (
              <>
                Register
                <ArrowRight className={styles.arrowIcon} size={20} />
              </>
            )}
          </button>
        </form>
        
        <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--info-color)', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
        </div>
      </div>
    </div>
  );
}
