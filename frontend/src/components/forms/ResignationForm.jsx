import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button/Button';
import { User, Mail, Phone, Hash, Calendar, Building2, UserCheck, AlertTriangle, Send, ArrowLeft, Loader2, Briefcase, ChevronDown, Users } from 'lucide-react';
import api from '../../api/axiosClient';

function getAutoLastWorkingDay() {
  const d = new Date();
  d.setMonth(d.getMonth() + 1);
  return d;
}

export default function ResignationForm() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [submitError, setSubmitError] = useState('');
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  // ── Leader dropdown state ─────────────────────────────────────────────────────
  const [availableLeaders, setAvailableLeaders] = useState([]);
  const [leaderType, setLeaderType] = useState('single'); // 'single' | 'multiple' | 'none'
  const [selectedLeaderId, setSelectedLeaderId] = useState('');
  const [loadingLeaders, setLoadingLeaders] = useState(true);
  const [leaderError, setLeaderError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoadingProfile(true);
        const res = await api.get('/auth/profile');
        setProfile(res.data);
      } catch (err) {
        console.error('Failed to load profile details:', err);
      } finally {
        setLoadingProfile(false);
      }
    };
    fetchProfile();
  }, []);

  // Fetch available leaders for dropdown
  useEffect(() => {
    const fetchLeaders = async () => {
      try {
        setLoadingLeaders(true);
        const res = await api.get('/exit-requests/available-leaders');
        setAvailableLeaders(res.data.leaders || []);
        setLeaderType(res.data.type || 'none');
        // Auto-select if only one leader
        if (res.data.leaders && res.data.leaders.length === 1) {
          setSelectedLeaderId(String(res.data.leaders[0].emp_code));
        }
      } catch (err) {
        console.error('Failed to load available leaders:', err);
        setLeaderError('Could not load leader options.');
      } finally {
        setLoadingLeaders(false);
      }
    };
    fetchLeaders();
  }, []);

  const onSubmit = async (data) => {
    // Validate leader selection when multiple options exist
    if (leaderType === 'multiple' && !selectedLeaderId) {
      setSubmitError('Please select a Sanghrakshak to send your resignation to.');
      return;
    }
    try {
      setSubmitError('');
      const res = await api.post('/exit-requests', {
        reason: data.reason,
        detailedReason: data.detailedReason,
        selectedLeaderId: selectedLeaderId || undefined,
      });
      queryClient.invalidateQueries({ queryKey: ['myExits', user.id] });
      navigate('/dashboard');
    } catch (err) {
      setSubmitError(err.response?.data?.error || err.response?.data?.message || 'Failed to submit request');
    }
  };

  const autoLastDay = getAutoLastWorkingDay();

  const profileFields = profile ? [
    { icon: <Hash size={16} />, label: 'Member ID', value: profile.emp_code || profile.employeeId || 'N/A', color: '#6366f1' },
    { icon: <User size={16} />, label: 'Full Name', value: profile.name, color: '#8b5cf6' },
    { icon: <Mail size={16} />, label: 'Email Address', value: profile.email_id || profile.email || 'N/A', color: '#0ea5e9' },
    { icon: <Phone size={16} />, label: 'Mobile Number', value: profile.phone || 'N/A', color: '#10b981' },
    //{ icon: <Building2 size={16} />, label: 'Department', value: profile.department_id || profile.department || 'N/A', color: '#f59e0b' },
    { icon: <UserCheck size={16} />, label: 'Sangh Code', value: profile.sangh_code || 'N/A', color: '#ec4899' },
  ] : [];

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto', paddingBottom: '3rem' }}>

      {/* ── Page Header ── */}
      <div style={{ marginBottom: '2rem' }}>
        <button
          onClick={() => navigate('/dashboard')}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600,
            marginBottom: '1rem', padding: 0
          }}
        >
          <ArrowLeft size={15} /> Back to Dashboard
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '52px', height: '52px', borderRadius: '14px',
            background: 'linear-gradient(135deg, var(--secondary-color), #b91c1c)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0, boxShadow: '0 4px 14px rgba(139,0,0,0.25)'
          }}>
            <Briefcase size={24} color="#fff" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)' }}>Submit Resignation</h1>
            <p style={{ margin: '0.2rem 0 0', color: '#4B5563', fontSize: '0.95rem', fontWeight: 500 }}>
              Please review your details and provide your reason for leaving.
            </p>
          </div>
        </div>
      </div>

      {/* ── Warning Notice ── */}
      <div style={{
        display: 'flex', gap: '1rem', alignItems: 'flex-start',
        padding: '1rem 1.25rem',
        background: 'rgba(245,158,11,0.08)',
        border: '1px solid rgba(245,158,11,0.3)',
        borderRadius: '12px',
        marginBottom: '1.75rem'
      }}>
        <AlertTriangle size={18} style={{ color: '#f59e0b', flexShrink: 0, marginTop: '2px' }} />
        <p style={{ margin: 0, fontSize: '0.88rem', color: '#4B5563', lineHeight: 1.6, fontWeight: 500 }}>
          <strong style={{ color: '#1F2937' }}>Important:</strong> Once submitted, your resignation will be forwarded to your Sanghrakshak / Team Leader for review. Your last working day will be automatically set to <strong style={{ color: '#1F2937' }}>1 month</strong> from today's date.
        </p>
      </div>

      {/* ── Employee Profile Card ── */}
      <div className="glass" style={{
        marginBottom: '1.5rem',
        borderRadius: '16px',
        overflow: 'hidden',
        border: '1px solid var(--border-color)'
      }}>
        <div style={{
          padding: '1rem 1.5rem',
          background: 'linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.05))',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex', alignItems: 'center', gap: '0.6rem'
        }}>
          <User size={17} style={{ color: 'var(--secondary-color)' }} />
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#111827', letterSpacing: '-0.01em' }}>
            Member Profile
          </h3>
          <span style={{
            marginLeft: 'auto', fontSize: '0.75rem', fontWeight: 700,
            padding: '0.2rem 0.75rem', borderRadius: '99px',
            background: 'rgba(16,185,129,0.12)', color: '#10b981'
          }}>
            ● Active Member
          </span>
        </div>

        <div style={{ padding: '1.25rem 1.5rem' }}>
          {loadingProfile ? (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '0.75rem',
              color: 'var(--text-muted)', fontSize: '0.9rem', padding: '1rem 0'
            }}>
              <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
              Loading profile…
            </div>
          ) : profile ? (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '0.85rem'
            }}>
              {profileFields.map(({ icon, label, value, color }) => (
                <div key={label} style={{
                  display: 'flex', alignItems: 'center', gap: '0.85rem',
                  padding: '0.85rem 1rem',
                  borderRadius: '10px',
                  background: 'var(--bg-main)',
                  border: '1px solid var(--border-color)',
                }}>
                  <div style={{
                    width: '34px', height: '34px', borderRadius: '8px', flexShrink: 0,
                    background: `${color}18`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: color
                  }}>
                    {icon}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{
                      fontSize: '0.7rem', fontWeight: 700,
                      textTransform: 'uppercase', letterSpacing: '0.05em',
                      color: '#6B7280', marginBottom: '3px'
                    }}>{label}</div>
                    <div style={{
                      fontWeight: 700, fontSize: '0.92rem',
                      color: '#111827', overflow: 'hidden',
                      textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                    }}>{value}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: 'var(--danger)', fontSize: '0.9rem', padding: '0.5rem 0' }}>
              Failed to load profile details.
            </div>
          )}
        </div>
      </div>

      {/* ── Resignation Form Card ── */}
      <div className="glass" style={{
        borderRadius: '16px', overflow: 'hidden',
        border: '1px solid var(--border-color)'
      }}>
        <div style={{
          padding: '1rem 1.5rem',
          background: 'linear-gradient(135deg, rgba(139,0,0,0.06), rgba(180,60,40,0.04))',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex', alignItems: 'center', gap: '0.6rem'
        }}>
          <Send size={16} style={{ color: 'var(--secondary-color)' }} />
          <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#111827', letterSpacing: '-0.02em' }}>
            Resignation Details
          </h3>
        </div>

        <div style={{ padding: '1.75rem 1.5rem' }}>
          {submitError && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '0.6rem',
              padding: '0.85rem 1rem', borderRadius: '10px', marginBottom: '1.5rem',
              background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
              color: 'var(--danger)', fontSize: '0.9rem', fontWeight: 600
            }}>
              <AlertTriangle size={16} /> {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

            {/* ── Leader / Sanghrakshak Selector ── */}
            <div>
              <label style={{
                display: 'flex', alignItems: 'center', gap: '0.4rem',
                fontSize: '1rem', fontWeight: 700, color: '#111827', marginBottom: '0.6rem'
              }}>
                <Users size={16} style={{ color: '#6366f1' }} />
                Send Resignation To
                {leaderType === 'multiple' && <span style={{ color: 'var(--danger)' }}> *</span>}
              </label>

              {loadingLeaders ? (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '0.6rem',
                  padding: '0.85rem 1rem', borderRadius: '10px',
                  background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.15)',
                  color: '#6B7280', fontSize: '0.9rem'
                }}>
                  <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                  Loading available leaders…
                </div>
              ) : leaderError ? (
                <div style={{
                  padding: '0.75rem 1rem', borderRadius: '10px',
                  background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.2)',
                  color: 'var(--danger)', fontSize: '0.88rem', fontWeight: 500
                }}>
                  {leaderError}
                </div>
              ) : leaderType === 'multiple' ? (
                /* Multiple sanghrakshaks → dropdown */
                <div style={{ position: 'relative' }}>
                  <select
                    id="leaderSelect"
                    value={selectedLeaderId}
                    onChange={e => setSelectedLeaderId(e.target.value)}
                    style={{
                      width: '100%', padding: '0.85rem 2.5rem 0.85rem 1.1rem',
                      borderRadius: '10px', fontFamily: 'inherit', fontSize: '1rem',
                      fontWeight: 600, color: selectedLeaderId ? '#111827' : '#9CA3AF',
                      background: '#FFFFFF',
                      border: !selectedLeaderId ? '1.5px solid var(--danger)' : '1.5px solid #D1D5DB',
                      outline: 'none', appearance: 'none', cursor: 'pointer',
                      boxSizing: 'border-box', transition: 'border-color 0.2s'
                    }}
                  >
                    <option value="">— Select a Sewak —</option>
                    {availableLeaders.map(l => (
                      <option key={l.emp_code} value={String(l.emp_code)}>
                        {l.name}{l.designation ? ` (${l.designation})` : ''} · {l.emp_code}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={16} style={{
                    position: 'absolute', right: '1rem', top: '50%',
                    transform: 'translateY(-50%)', color: '#6B7280', pointerEvents: 'none'
                  }} />
                  <p style={{ margin: '0.4rem 0 0', fontSize: '0.8rem', color: '#6B7280', fontWeight: 500 }}>
                    Multiple Sewaks are available for your Sangh. Please choose whom to send your resignation to.
                  </p>
                </div>
              ) : availableLeaders.length === 1 ? (
                /* Single leader — show info tile */
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '1rem',
                  padding: '0.85rem 1.1rem', borderRadius: '10px',
                  background: 'rgba(16,185,129,0.06)', border: '1.5px solid rgba(16,185,129,0.25)'
                }}>
                  <div style={{
                    width: '38px', height: '38px', borderRadius: '10px', flexShrink: 0,
                    background: 'rgba(16,185,129,0.12)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#10b981'
                  }}>
                    <UserCheck size={18} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#111827' }}>
                      {availableLeaders[0].name}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#6B7280', fontWeight: 500, marginTop: '2px' }}>
                      {availableLeaders[0].designation || 'Sanghrakshak'} · {availableLeaders[0].emp_code}
                      <span style={{
                        marginLeft: '0.5rem', padding: '1px 8px', borderRadius: '99px',
                        background: 'rgba(16,185,129,0.15)', color: '#10b981',
                        fontWeight: 700, fontSize: '0.7rem'
                      }}>Auto-assigned</span>
                    </div>
                  </div>
                </div>
              ) : (
                /* No leader found */
                <div style={{
                  padding: '0.75rem 1rem', borderRadius: '10px',
                  background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.25)',
                  color: '#92400e', fontSize: '0.88rem', fontWeight: 500
                }}>
                  ⚠️ No leader is currently assigned to your Sangh. Please contact HR.
                </div>
              )}
            </div>

            {/* Reason Field */}
            <div>
              <label htmlFor="reason" style={{
                display: 'block', fontSize: '1rem', fontWeight: 700,
                color: '#111827', marginBottom: '0.6rem'
              }}>
                Reason for Resignation <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <input
                id="reason"
                type="text"
                placeholder="e.g. Career growth, higher studies, relocation…"
                {...register('reason', { required: 'Reason is required' })}
                style={{
                  width: '100%', padding: '0.85rem 1.1rem',
                  borderRadius: '10px', fontFamily: 'inherit', fontSize: '1.05rem',
                  background: '#FFFFFF', color: '#111827',
                  border: errors.reason ? '1.5px solid var(--danger)' : '1.5px solid #D1D5DB',
                  outline: 'none', boxSizing: 'border-box',
                  transition: 'border-color 0.2s', fontWeight: 500
                }}
              />
              {errors.reason && (
                <span style={{ color: 'var(--danger)', fontSize: '0.8rem', fontWeight: 600, marginTop: '0.3rem', display: 'block' }}>
                  {errors.reason.message}
                </span>
              )}
            </div>

            {/* Detailed Explanation */}
            <div>
              <label htmlFor="detailedReason" style={{
                display: 'block', fontSize: '1rem', fontWeight: 700,
                color: '#111827', marginBottom: '0.6rem'
              }}>
                Detailed Explanation <span style={{ color: 'var(--danger)' }}>*</span>
                <span style={{ fontWeight: 500, color: '#6B7280', marginLeft: '0.4rem', fontSize: '0.88rem' }}>(Be as specific as possible)</span>
              </label>
              <textarea
                id="detailedReason"
                rows="5"
                placeholder="Please share your honest feedback — your future plans, what influenced this decision, and any suggestions for improvement…"
                {...register('detailedReason', { required: 'Detailed explanation is required' })}
                style={{
                  width: '100%', padding: '0.95rem 1.1rem',
                  borderRadius: '10px', fontFamily: 'inherit', fontSize: '1.05rem',
                  background: '#FFFFFF', color: '#111827',
                  border: errors.detailedReason ? '1.5px solid var(--danger)' : '1.5px solid #D1D5DB',
                  outline: 'none', resize: 'vertical', boxSizing: 'border-box',
                  transition: 'border-color 0.2s', lineHeight: 1.7, fontWeight: 500
                }}
              />
              {errors.detailedReason && (
                <span style={{ color: 'var(--danger)', fontSize: '0.8rem', fontWeight: 600, marginTop: '0.3rem', display: 'block' }}>
                  {errors.detailedReason.message}
                </span>
              )}
            </div>

            {/* Auto Last Working Day */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '1rem',
              padding: '1rem 1.25rem', borderRadius: '10px',
              background: 'rgba(99,102,241,0.06)',
              border: '1.5px solid rgba(99,102,241,0.2)'
            }}>
              <div style={{
                width: '38px', height: '38px', borderRadius: '10px', flexShrink: 0,
                background: 'rgba(99,102,241,0.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#6366f1'
              }}>
                <Calendar size={18} />
              </div>
              <div>
                <div style={{
                  fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase',
                  letterSpacing: '0.06em', color: '#6366f1', marginBottom: '4px'
                }}>
                  Proposed Last Working Day (Auto-Calculated)
                </div>
                <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#111827' }}>
                  {autoLastDay.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#6B7280', marginTop: '3px', fontWeight: 500 }}>
                  Automatically set to exactly 1 month from today
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex-col-mobile" style={{
              display: 'flex', gap: '1rem', paddingTop: '0.5rem',
              borderTop: '1px solid var(--border-color)', marginTop: '0.25rem'
            }}>
              <Button type="button" variant="secondary" onClick={() => navigate('/dashboard')}
                style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <ArrowLeft size={15} /> Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || (leaderType === 'multiple' && !selectedLeaderId)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, justifyContent: 'center' }}
              >
                {isSubmitting
                  ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Submitting…</>
                  : <><Send size={15} /> Submit Resignation Request</>
                }
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
