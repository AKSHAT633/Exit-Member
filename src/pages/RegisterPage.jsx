// src/pages/RegisterPage.jsx
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/ui/Input/Input';
import { Button } from '../components/ui/Button/Button';
import styles from './RegisterPage.module.css';

export default function RegisterPage() {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
  const { registerUser } = useAuth();
  const navigate = useNavigate();
  const [authError, setAuthError] = useState('');

  const password = watch('password');

  const onSubmit = async (data) => {
    try {
      setAuthError('');
      await registerUser({
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role,
        employeeId: data.employeeId,
        mobile: data.mobile
      });
      navigate('/dashboard');
    } catch (err) {
      setAuthError(err.response?.data?.message || err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div className={styles.container}>
      <div className={`glass ${styles.card}`}>
        <div className={styles.header}>
          <h1 className={styles.title}>Create an Account</h1>
          <p className={styles.subtitle}>Join Pakka to manage your member lifecycle</p>
        </div>

        {authError && (
          <div className={styles.errorAlert} role="alert">
            {authError}
          </div>
        )}

        <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
          <Input
            label="Full Name"
            id="name"
            type="text"
            placeholder="John Doe"
            {...register('name', { required: 'Name is required' })}
            error={errors.name?.message}
          />

          <Input
            label="Email Address"
            id="email"
            type="email"
            placeholder="john@pakka.com"
            {...register('email', { 
              required: 'Email is required',
              pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' }
            })}
            error={errors.email?.message}
          />

          <Input
            label="Member Code (Member ID)"
            id="employeeId"
            type="text"
            placeholder="e.g. EMP005"
            {...register('employeeId', { required: 'Member Code is required' })}
            error={errors.employeeId?.message}
          />

          <Input
            label="Mobile Number"
            id="mobile"
            type="tel"
            placeholder="e.g. +91 9876543210"
            {...register('mobile', { required: 'Mobile Number is required' })}
            error={errors.mobile?.message}
          />
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', marginBottom: '1rem' }}>
            <label htmlFor="role" style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-main)' }}>
              Role <span style={{ color: 'var(--danger)', marginLeft: '0.25rem' }}>*</span>
            </label>
            <select
              id="role"
              {...register('role', { required: 'Role is required' })}
              style={{
                padding: '0.625rem 0.75rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-surface-glass)',
                color: 'var(--text-main)',
                fontSize: '0.875rem',
                outline: 'none'
              }}
            >
              <option value="Employee">Member</option>
              <option value="Leader">Leader</option>
              <option value="HR">HR</option>
              <option value="IT">IT Support</option>
            </select>
            {errors.role && <span role="alert" style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.role.message}</span>}
          </div>

          <Input
            label="Password"
            id="password"
            type="password"
            placeholder="••••••••"
            {...register('password', { 
              required: 'Password is required',
              minLength: { value: 6, message: 'Password must be at least 6 characters' }
            })}
            error={errors.password?.message}
          />

          <Input
            label="Confirm Password"
            id="confirmPassword"
            type="password"
            placeholder="••••••••"
            {...register('confirmPassword', { 
              required: 'Please confirm your password',
              validate: value => value === password || 'Passwords do not match'
            })}
            error={errors.confirmPassword?.message}
          />
          
          <Button type="submit" fullWidth disabled={isSubmitting} style={{ marginTop: '0.5rem' }}>
            {isSubmitting ? 'Creating Account...' : 'Register'}
          </Button>
        </form>
        
        <div className={styles.footer}>
          Already have an account? <Link to="/login" style={{ fontWeight: 600 }}>Sign In</Link>
        </div>
      </div>
    </div>
  );
}
