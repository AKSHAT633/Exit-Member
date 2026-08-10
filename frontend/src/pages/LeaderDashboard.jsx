import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axiosClient';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button/Button';
import {
  Users, ClipboardList, CheckCircle2, AlertTriangle,
  RotateCcw, ChevronDown, ChevronUp, MessageSquare, Mail, UserMinus, Bell, BadgeCheck, Shield, LogOut
} from 'lucide-react';
import EmployeeDashboard from './EmployeeDashboard';

/* ── tiny helpers ─────────────────────────────────────────────────────────── */
function statusColor(status) {
  switch (status) {
    case 'Pending':   return { bg: 'var(--warning-light)',  text: 'var(--warning)' };
    case 'Approved':  return { bg: 'var(--info-light)',     text: 'var(--info)' };
    case 'Revoked':   return { bg: 'var(--danger-light)',   text: 'var(--danger)' };
    case 'Rejected':  return { bg: 'var(--danger-light)',   text: 'var(--danger)' };
    case 'Completed': return { bg: 'var(--success-light)',  text: 'var(--success)' };
    default:          return { bg: 'var(--bg-main)', text: 'var(--text-main)' };
  }
}

function Badge({ status }) {
  const { bg, text } = statusColor(status);
  return (
    <span style={{
      padding: '0.2rem 0.65rem', borderRadius: '20px',
      fontSize: '0.78rem', fontWeight: 700,
      backgroundColor: bg, color: text,
      whiteSpace: 'nowrap'
    }}>
      {status}
    </span>
  );
}

/* ── stat card ────────────────────────────────────────────────────────────── */
function StatCard({ icon: Icon, label, value, color , onClick}) {
  return (
   <div
  className="glass"
  onClick={onClick}
  style={{
    padding: '1.5rem',
    display: 'flex',
    gap: '1rem',
    alignItems: 'center',
    borderLeft: `3px solid ${color}`,
    cursor: onClick ? 'pointer' : 'default'
  }}
>
      <div style={{
        width: 46, height: 46, borderRadius: '50%',
        background: `${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        <Icon size={22} style={{ color }} />
      </div>
      <div>
        <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{value}</div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{label}</div>
      </div>
    </div>
  );
}

/* ── inline action row ────────────────────────────────────────────────────── */
function ActionRow({ req, onMutate, isPending }) {
  const [open, setOpen]       = useState(false);
  const [comment, setComment] = useState('');

  const submit = (status) => {
    onMutate({ id: req.id, status, comment });
    setComment('');
    setOpen(false);
  };

  // Only allow action on Pending or Re-submitted (Pending after revoke)
  const canAct = req.status === 'Pending';

  return (
    <div style={{ marginTop: '0.5rem' }}>
      {canAct && (
        <button
          onClick={() => setOpen(o => !o)}
          style={{
            background: 'none', border: '1px solid var(--border-color)',
            color: 'var(--text-muted)', borderRadius: '6px',
            padding: '0.3rem 0.7rem', cursor: 'pointer', fontSize: '0.8rem',
            display: 'flex', alignItems: 'center', gap: '0.3rem'
          }}
        >
          <MessageSquare size={13} />
          Take Action {open ? <ChevronUp size={13}/> : <ChevronDown size={13}/>}
        </button>
      )}

      {open && canAct && (
        <div style={{
          marginTop: '0.75rem', padding: '1rem',
          background: 'var(--bg-main)', borderRadius: '8px',
          border: '1px solid var(--border-color)',
          display: 'flex', flexDirection: 'column', gap: '0.75rem'
        }}>
          <textarea
            rows={2}
            placeholder="Add a comment (optional)…"
            value={comment}
            onChange={e => setComment(e.target.value)}
            style={{
              width: '100%', padding: '0.5rem', borderRadius: '6px',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-main)', color: 'white',
              fontSize: '0.85rem', resize: 'vertical'
            }}
          />
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Button
              onClick={() => submit('Approved')}
              disabled={isPending}
              style={{ fontSize: '0.82rem', padding: '0.4rem 1rem', background: 'var(--success)', border: 'none' }}
            >
              ✅ Accept Resignation
            </Button>
            <Button
              variant="danger"
              onClick={() => submit('Revoked')}
              disabled={isPending}
              style={{ fontSize: '0.82rem', padding: '0.4rem 1rem' }}
            >
              <RotateCcw size={13} style={{ marginRight: '0.3rem' }} />
              Revoke Resignation
            </Button>
            <Button
              variant="secondary"
              onClick={() => submit('Rejected')}
              disabled={isPending}
              style={{ fontSize: '0.82rem', padding: '0.4rem 1rem' }}
            >
              ✗ Reject
            </Button>
          </div>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: 0 }}>
            <strong>Revoke</strong> = sends an email to the member; they can then accept the revocation or re-submit.
          </p>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════ */
export default function LeaderDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [successMsg, setSuccessMsg] = useState('');
  
  // Termination Modal State
  const [showTermModal, setShowTermModal] = useState(false);
  const [termData, setTermData] = useState({ employeeId: '', reason: '', lastWorkingDay: '' });

  const [toast, setToast] = useState({ show: false, message: '' });
  const prevPending = useRef(undefined);

  /* fetch team members mapped to this leader */
  const { data: teamData } = useQuery({
    queryKey: ['teamMembers', user.id],
    queryFn: async () => {
      const res = await api.get('/auth/team-members');
      return res.data;
    }
  });


  /* fetch team exits */
  const { data: exits = [], isLoading } = useQuery({
    queryKey: ['teamExits', user.id],
    queryFn: async () => {
      const res = await api.get('/exit-requests?type=team');
      return res.data;
    },
    refetchInterval: 5000 // Poll every 5 seconds for new requests
  });

  /* fetch MY OWN exits (if the leader themselves resigned) */
  const { data: myExits = [] } = useQuery({
    queryKey: ['myExits', user.id],
    queryFn: async () => {
      const res = await api.get('/exit-requests?type=my');
      return res.data;
    }
  });

  const activeMyExit = myExits && myExits.length > 0 ? myExits[0] : null;


  /* approve / reject / revoke mutation */
  const actionMutation = useMutation({
    mutationFn: async ({ id, status, comment }) => {
      if (status === 'Approved') return api.put(`/exit-requests/${id}`, { comment });
      if (status === 'Rejected') return api.put(`/exit-requests/reject/${id}`, { comment });
      if (status === 'Revoked')  return api.put(`/exit-requests/revoke/${id}`, { comment });
    },
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ['teamExits', user.id] });
      const msgs = {
        Approved: '✅ Resignation accepted. Clearance pipeline initiated. Member notified.',
        Rejected: '✗ Resignation rejected. Member has been notified.',
        Revoked:  '🔄 Resignation revoked. Email sent to member with response options.'
      };
      setSuccessMsg(msgs[status] || 'Action completed.');
      setTimeout(() => setSuccessMsg(''), 5000);
    }
  });

  /* Terminate Mutation */
  const terminateMutation = useMutation({
    mutationFn: async (data) => api.post('/exit-requests/terminate/user', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teamExits', user.id] });
      setSuccessMsg('🚨 Team member terminated successfully. Email dispatched.');
      setShowTermModal(false);
      setTimeout(() => setSuccessMsg(''), 5000);
    }
  });

  /* stats */
  const pending   = exits.filter(e => e.status === 'Pending').length;
  const approved  = exits.filter(e => e.status === 'Approved').length;
  const revoked   = exits.filter(e => e.status === 'Revoked').length;
  const completed = exits.filter(e => e.status === 'Completed').length;

  useEffect(() => {
    if (prevPending.current !== undefined) {
      if (pending > prevPending.current) {
        setToast({ show: true, message: 'New resignation request received!' });
        setTimeout(() => setToast({ show: false, message: '' }), 6000);
      }
    }
    prevPending.current = pending;
  }, [pending]);

  const [viewResignationStatus, setViewResignationStatus] = useState(false);
  const [showTeamMembers, setShowTeamMembers] = useState(false);

  // If the leader has an active resignation AND they clicked to view it, show the Resignation Status View
  if (viewResignationStatus && activeMyExit) {
    return (
      <div style={{ position: 'relative' }}>
        <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', zIndex: 10 }}>
          <Button onClick={() => setViewResignationStatus(false)} variant="secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
             Back to Leader Dashboard
          </Button>
        </div>
        <EmployeeDashboard />
      </div>
    );
  }

  return (
    <div className="leader-dashboard" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '3rem' }}>
      {/* ── Toast Popup ── */}
      {toast.show && (
        <div className="glass bounce-in" style={{
          position: 'fixed', top: '20px', right: '20px', zIndex: 9999,
          padding: '1rem', background: 'rgba(245,158,11,0.15)', color: 'var(--text-main)',
          borderLeft: '4px solid var(--warning)', border: '1px solid var(--warning)', borderRadius: '8px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.5)', backdropFilter: 'blur(10px)',
          display: 'flex', alignItems: 'center', gap: '0.75rem'
        }}>
          <div style={{ background: 'var(--warning)', color: '#fff', borderRadius: '50%', padding: '0.4rem', display: 'flex' }}>
            <Bell size={16} />
          </div>
          <div style={{ fontWeight: 600, color: 'var(--warning)' }}>{toast.message}</div>
        </div>
      )}

      {/* ── Leader Identity Card ── */}
      <div className="glass flex-col-mobile" style={{
        padding: '1.25rem 1.5rem',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1rem',
        alignItems: 'center',
        borderLeft: '4px solid var(--info)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
          <div style={{
            width: 50, height: 50, borderRadius: '50%',
            background: 'rgba(59,130,246,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.4rem', fontWeight: 800, color: 'var(--info)',
            flexShrink: 0
          }}>
            {user.name ? user.name.charAt(0).toUpperCase() : 'L'}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1rem' }}>{user.name}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{user.designation || 'Team Leader'}</div>
          </div>
        </div>

        {/* Leader's own Member ID */}
        <div style={{
          background: 'rgba(59,130,246,0.08)',
          border: '1px solid rgba(59,130,246,0.25)',
          borderRadius: '8px', padding: '0.5rem 1rem', minWidth: '160px'
        }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.2rem' }}>
           📋 My Member ID
          </div>
          <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--info)', fontFamily: 'monospace' }}>
            {user.employeeId || 'N/A'}
          </div>
        </div>

        {/* Leader's own leader */}
        {user.leaderId && (
          <div style={{
            background: 'rgba(245,158,11,0.08)',
            border: '1px solid rgba(245,158,11,0.2)',
            borderRadius: '8px', padding: '0.5rem 1rem', minWidth: '160px'
          }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.2rem' }}>
              👤 Reports To (ID)
            </div>
            <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--warning)', fontFamily: 'monospace' }}>
              {user.leaderId}
            </div>
          </div>
        )}

        {/* Leader's sangh info from tbl_leader */}
        {teamData?.leader?.sangh_code && (
          <div style={{
            background: 'rgba(16,185,129,0.08)',
            border: '1px solid rgba(16,185,129,0.2)',
            borderRadius: '8px', padding: '0.5rem 1rem', minWidth: '160px'
          }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.2rem' }}>
              🏛️ My Sangh
            </div>
            <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--success)', fontFamily: 'monospace' }}>
              {teamData.leader.sangh_code}
            </div>
            {teamData?.leader?.sangh_name && (
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                {teamData.leader.sangh_name}
              </div>
            )}
          </div>
        )}

        {/* Team size badge */}
        <div style={{
          background: 'rgba(16,185,129,0.08)',
          border: '1px solid rgba(16,185,129,0.2)',
          borderRadius: '8px', padding: '0.5rem 1rem',
        }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.2rem' }}>
            👥 Team Size
          </div>
          <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--success)' }}>
            {teamData?.total ?? '...'} members
          </div>
        </div>

        <div style={{
          background: 'rgba(139,92,246,0.08)',
          border: '1px solid rgba(139,92,246,0.2)',
          borderRadius: '8px', padding: '0.5rem 1rem',
        }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.2rem' }}>
            🎭 Role
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#a78bfa' }}>
            {user.role === 'Employee' ? 'Member' : user.role}
          </div>
        </div>
      </div>

      {/* ── Header ── */}
      <div className="flex-col-mobile" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
        <div>
          <h1 style={{ marginBottom: '0.25rem' }}>Leader Dashboard</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Review, approve, or revoke resignation requests from your direct reports.
          </p>
        </div>
        <div className="flex-col-mobile w-full-mobile" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {activeMyExit ? (
            <Button
              onClick={() => setViewResignationStatus(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'linear-gradient(135deg, #f59e0b, #d97706)', border: 'none' }}
            >
              <LogOut size={16} /> View My Resignation Status
            </Button>
          ) : (
            <Button
              onClick={() => navigate('/exits/new')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none' }}
            >
              <LogOut size={16} /> Submit My Resignation
            </Button>
          )}
          <Button variant="danger" onClick={() => setShowTermModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <UserMinus size={16} /> Terminate Team Member
          </Button>
        </div>
      </div>

      {/* ── Fake Toast / Notification ── */}
      {pending > 0 && (
        <div className="glass bounce-in" style={{
          padding: '1rem',
          background: 'rgba(245,158,11,0.1)',
          border: '1px solid var(--warning)',
          borderLeft: '4px solid var(--warning)',
          borderRadius: '8px',
          color: 'var(--warning)',
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          fontWeight: 600,
          boxShadow: '0 4px 12px rgba(245,158,11,0.1)'
        }}>
          <div style={{ background: 'var(--warning)', color: '#fff', borderRadius: '50%', padding: '0.4rem', display: 'flex' }}>
            <Bell size={16} />
          </div>
          You have {pending} new pending resignation request(s) requiring your attention!
        </div>
      )}

      {/* ── Stats row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
<StatCard
  icon={ClipboardList}
  label="Pending Review"
  value={pending}
  color="var(--warning)"
  onClick={() => navigate('/exits')}
/>        <StatCard icon={CheckCircle2}  label="Approved / Active"  value={approved}      color="var(--info)" />
        <StatCard icon={RotateCcw}     label="Revoked"            value={revoked}       color="var(--danger)" />
        <StatCard icon={AlertTriangle} label="Completed Exits"    value={completed}     color="var(--success)" />
<StatCard
  icon={Users}
  label="Team Members"
  value={teamData?.total ?? 0}
  color="#a78bfa"
  onClick={() => setShowTeamMembers(!showTeamMembers)}
/>      </div>

      {/* ── My Mapped Team Members ── */}
      {showTeamMembers && (
      <div className="glass" style={{ padding: '2rem' }}>
        <div className="flex-col-mobile" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem' }}>
          <div>
            <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Users size={22} style={{ color: 'var(--info)' }} /> My Team Members
            </h2>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Members whose Reporting Leader ID = <strong style={{ color: 'var(--info)', fontFamily: 'monospace' }}>{user.employeeId || 'your emp_code'}</strong>
            </p>
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', background: 'var(--bg-main)', padding: '0.3rem 0.75rem', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
            {teamData?.total ?? 0} direct report{(teamData?.total ?? 0) !== 1 ? 's' : ''}
          </span>
        </div>

        {!teamData ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading team members…</p>
        ) : teamData.teamMembers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
            <Users size={40} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
            <p>No members are mapped to you yet.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <th style={{ padding: '0.6rem 0.5rem' }}>#</th>
                  <th style={{ padding: '0.6rem 0.5rem' }}>Member</th>
                  <th style={{ padding: '0.6rem 0.5rem' }}>Member ID</th>
                  <th style={{ padding: '0.6rem 0.5rem' }}>Sangh</th>
                  <th style={{ padding: '0.6rem 0.5rem' }}>Designation</th>
                  <th style={{ padding: '0.6rem 0.5rem' }}>Phone</th>
                  <th style={{ padding: '0.6rem 0.5rem' }}>Role</th>
                </tr>
              </thead>
              <tbody>
                {teamData.teamMembers.map((member, idx) => (
                  <tr key={member.id} style={{ borderBottom: '1px solid var(--border-color)', verticalAlign: 'middle' }}>
                    <td style={{ padding: '0.85rem 0.5rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>{idx + 1}</td>
                    <td style={{ padding: '0.85rem 0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <div style={{
                          width: 34, height: 34, borderRadius: '50%',
                          background: 'rgba(99,102,241,0.15)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 700, fontSize: '0.9rem', color: 'var(--primary-color)', flexShrink: 0
                        }}>
                          {member.name ? member.name.charAt(0).toUpperCase() : '?'}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{member.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{member.email}</div>
                        </div>
                      </div>
                    </td>
                    {/* Employee ID */}
                    <td style={{ padding: '0.85rem 0.5rem' }}>
                      <span style={{
                        fontFamily: 'monospace', fontWeight: 700, fontSize: '0.9rem',
                        color: 'var(--primary-color)',
                        background: 'rgba(99,102,241,0.1)', padding: '0.2rem 0.5rem',
                        borderRadius: '4px'
                      }}>
                        {member.employeeId || 'N/A'}
                      </span>
                    </td>
                    {/* Sangh */}
                    <td style={{ padding: '0.85rem 0.5rem' }}>
                      {member.sanghCode ? (
                        <div>
                          <span style={{
                            fontFamily: 'monospace', fontWeight: 700, fontSize: '0.85rem',
                            color: 'var(--success)',
                            background: 'rgba(16,185,129,0.1)', padding: '0.15rem 0.45rem',
                            borderRadius: '4px', display: 'inline-block'
                          }}>
                            {member.sanghCode}
                          </span>
                          {member.sanghName && (
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                              {member.sanghName}
                            </div>
                          )}
                        </div>
                      ) : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                    </td>
                    {/* Designation */}
                    <td style={{ padding: '0.85rem 0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {member.designation || '—'}
                    </td>
                    {/* Phone */}
                    <td style={{ padding: '0.85rem 0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {member.phone || '—'}
                    </td>
                    {/* Role */}
                    <td style={{ padding: '0.85rem 0.5rem' }}>
                      <span style={{
                        padding: '0.15rem 0.5rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700,
                        background: member.role === 'Leader' ? 'rgba(59,130,246,0.15)' : 'rgba(16,185,129,0.12)',
                        color: member.role === 'Leader' ? 'var(--info)' : 'var(--success)'
                      }}>
                        {"Member"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      )}
      {/* ── Success message ── */}
      {successMsg && (
        <div style={{
          padding: '1rem 1.25rem',
          background: 'rgba(16,185,129,0.12)',
          color: 'var(--success)',
          borderRadius: '8px',
          border: '1px solid rgba(16,185,129,0.3)',
          display: 'flex', alignItems: 'center', gap: '0.5rem'
        }}>
          <CheckCircle2 size={18} /> {successMsg}
        </div>
      )}

      {/* ── Team Exit Requests ── */}
      <div className="glass" style={{ padding: '2rem' }}>
        <div className="flex-col-mobile" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem' }}>
          <h2 style={{ margin: 0 }}>Team Exit Requests</h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {exits.length} total request{exits.length !== 1 ? 's' : ''}
          </span>
        </div>

        {isLoading ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading…</p>
        ) : exits.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <CheckCircle2 size={48} style={{ color: 'var(--success)', opacity: 0.6, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-muted)' }}>No exit requests from your team right now. 🎉</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Member</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Sangh Code</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Reason</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Last Day</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Submitted</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Status</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {exits.map(req => (
                  <tr key={req.id} style={{ borderBottom: '1px solid var(--border-color)', verticalAlign: 'top' }}>
                    {/* Employee */}
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <div style={{ fontWeight: 600 }}>{req.employeeName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Mail size={11} /> {req.employeeEmail}
                      </div>
                      {/* Revoke response indicator */}
                      {req.status === 'Revoked' && req.revokeResponse && (
                        <div style={{
                          marginTop: '0.4rem', fontSize: '0.72rem',
                          padding: '0.2rem 0.5rem', borderRadius: '4px',
                          background: req.revokeResponse === 'AcceptRevoke'
                            ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)',
                          color: req.revokeResponse === 'AcceptRevoke'
                            ? 'var(--success)' : 'var(--warning)',
                          display: 'inline-block'
                        }}>
                          {req.revokeResponse === 'AcceptRevoke'
                            ? '✅ Member accepted revocation'
                            : '🔄 Member re-submitted'}
                        </div>
                      )}
                      {req.status === 'Revoked' && !req.revokeResponse && (
                        <div style={{ marginTop: '0.4rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          ⏳ Awaiting member response…
                        </div>
                      )}
                    </td>

                    {/* Sangh Code */}
                    <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem' }}>
                      {req.department || '—'}
                    </td>

                    {/* Reason */}
                    <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem', maxWidth: '250px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
                        {req.exitType === 'Termination' ? '🚨 TERMINATED' : req.reason}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {req.detailedReason}
                      </div>
                      {req.leaderComment && (
                        <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--info)', fontStyle: 'italic', padding: '0.2rem 0.5rem', background: 'var(--info-light)', borderRadius: '4px', display: 'inline-block' }}>
                          Your note: "{req.leaderComment}"
                        </div>
                      )}
                    </td>

                    {/* Last day */}
                    <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem', color: 'var(--warning)', fontWeight: 600 }}>
                      {req.lastWorkingDate ? new Date(req.lastWorkingDate).toLocaleDateString() : '—'}
                    </td>

                    {/* Submitted */}
                    <td style={{ padding: '1rem 0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {req.submittedAt ? new Date(req.submittedAt).toLocaleDateString() : '—'}
                    </td>

                    {/* Status */}
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <Badge status={req.status} />
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '1rem 0.5rem', minWidth: '180px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <Link
                          to={`/exits/${req.id}`}
                          style={{ fontSize: '0.8rem', color: 'var(--primary-color)', fontWeight: 500 }}
                        >
                          View Full Details →
                        </Link>
                        <ActionRow
                          req={req}
                          onMutate={actionMutation.mutate}
                          isPending={actionMutation.isPending}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Revoke workflow explainer ── */}
      <div className="glass" style={{ padding: '1.5rem', borderLeft: '3px solid var(--danger)' }}>
        <h3 style={{ color: 'var(--danger)', marginBottom: '0.75rem', fontSize: '1rem' }}>
          🔄 How the Revoke Workflow Works
        </h3>
        <ol style={{ color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: '2', paddingLeft: '1.25rem', margin: 0 }}>
          <li>Leader clicks <strong style={{ color: 'white' }}>Revoke Resignation</strong> (with optional comment).</li>
          <li>An email is automatically sent to the member notifying them of the revocation.</li>
          <li>Member logs in and sees two choices on their dashboard:
            <ul style={{ marginTop: '0.25rem' }}>
              <li><strong style={{ color: 'var(--success)' }}>Accept Revocation</strong> — member agrees to stay; resignation is withdrawn.</li>
              <li><strong style={{ color: 'var(--warning)' }}>Re-submit to Leader</strong> — member still wants to leave; resignation is re-submitted as Pending, a farewell email is sent, and the Leader must review again.</li>
            </ul>
          </li>
          <li>The Leader's dashboard updates live to reflect the member's choice.</li>
        </ol>
      </div>

      {/* ── Termination Modal ── */}
      {showTermModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 9999, padding: '1rem', backdropFilter: 'blur(4px)'
        }}>
          <div className="glass" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <h2 style={{ color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 0 }}>
              <UserMinus size={20} /> Terminate Team Member
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Initiate an immediate termination. This bypasses the standard approval queue and triggers the offboarding clearance pipeline instantly.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem' }}>Select Member</label>
                <select
                  value={termData.employeeId}
                  onChange={e => setTermData({ ...termData, employeeId: e.target.value })}
                  style={{
                    width: '100%', padding: '0.6rem', borderRadius: '6px',
                    background: 'var(--bg-main)', color: 'var(--text-main)', border: '1px solid var(--border-color)'
                  }}
                >
                  <option value="">-- Select Member --</option>
                  {(teamData?.teamMembers || []).map(u => (
                    <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem' }}>Last Working Day</label>
                <input
                  type="date"
                  value={termData.lastWorkingDay}
                  onChange={e => setTermData({ ...termData, lastWorkingDay: e.target.value })}
                  style={{
                    width: '100%', padding: '0.6rem', borderRadius: '6px',
                    background: 'var(--bg-main)', color: 'var(--text-main)', border: '1px solid var(--border-color)'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem' }}>Reason for Termination</label>
                <textarea
                  rows={3}
                  value={termData.reason}
                  onChange={e => setTermData({ ...termData, reason: e.target.value })}
                  placeholder="State the official reason for termination..."
                  style={{
                    width: '100%', padding: '0.6rem', borderRadius: '6px',
                    background: 'var(--bg-main)', color: 'var(--text-main)', border: '1px solid var(--border-color)'
                  }}
                />
              </div>

              <div className="flex-col-mobile" style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <Button type="button" variant="secondary" style={{ flex: 1 }} onClick={() => setShowTermModal(false)}>
                  Cancel
                </Button>
                <Button 
                  type="button" 
                  variant="danger" 
                  style={{ flex: 1 }} 
                  disabled={!termData.employeeId || !termData.reason || !termData.lastWorkingDay || terminateMutation.isPending}
                  onClick={() => terminateMutation.mutate(termData)}
                >
                  {terminateMutation.isPending ? 'Processing...' : 'Execute Termination'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
