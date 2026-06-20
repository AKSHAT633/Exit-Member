import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axiosClient';
import { Button } from '../components/ui/Button/Button';
import { useAuth } from '../context/AuthContext';
import { CheckCircle2, AlertTriangle, UserCheck, ShieldAlert, Award, FileSpreadsheet, ShieldCheck, Mail, Phone, MapPin, HardDrive, PartyPopper } from 'lucide-react';

export default function ExitRequestDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [actionComment, setActionComment] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isEditingLwd, setIsEditingLwd] = useState(false);
  const [newLwd, setNewLwd] = useState('');
  const [lwdReason, setLwdReason] = useState('');
  const [clearanceComment, setClearanceComment] = useState('');
  
  // Asset return inputs
  const [assetConditions, setAssetConditions] = useState({});
  const [assetRemarks, setAssetRemarks] = useState({});

  // IT Deactivation checklist
  const [deactivations, setDeactivations] = useState({
    google: false,
    slack: false,
    aws: false,
    github: false,
    vpn: false
  });
  

  // Settlement Form State
  const [settlementData, setSettlementData] = useState({
    baseSalary: '',
    leaveEncashment: '',
    bonus: '',
    deductions: '',
    remarks: '',
    status: 'Pending'
  });

  // Fetch resignations (need to find current one)
  const { data: exits, isLoading } = useQuery({
    queryKey: ['allExitsList'],
    queryFn: async () => {
      const res = await api.get('/exit-requests');
      return res.data;
    }
  });

  const request = exits?.find(r => String(r.id) === String(id));

  // Fetch clearances for this request
  const { data: clearances } = useQuery({
    queryKey: ['clearances', id],
    queryFn: async () => {
      const res = await api.get(`/clearance/${id}`);
      return res.data;
    },
    enabled: !!id
  });

  // Fetch assets assigned to this request's employee
  const { data: assets } = useQuery({
    queryKey: ['assets', request?.employeeId],
    queryFn: async () => {
      const res = await api.get(`/assets?employeeId=${request.employeeId}`);
      return res.data;
    },
    enabled: !!request?.employeeId
  });

  // Fetch settlement data
  const { data: settlement } = useQuery({
    queryKey: ['settlement', id],
    queryFn: async () => {
      try {
        const res = await api.get(`/settlements/${id}`);
        return res.data;
      } catch (err) {
        return null;
      }
    },
    enabled: !!id,
    retry: false
  });

  useEffect(() => {
    if (settlement) {
      setSettlementData({
        baseSalary: settlement.baseSalary || '',
        leaveEncashment: settlement.leaveEncashment || '',
        bonus: settlement.bonus || '',
        deductions: settlement.deductions || '',
        remarks: settlement.remarks || '',
        status: settlement.status || 'Pending'
      });
    }
  }, [settlement]);



  // Approve / Reject resignation mutation
  const statusMutation = useMutation({
    mutationFn: async ({ status, comment }) => {
      if (status === 'Approved') {
        return api.put(`/exit-requests/${id}`, { comment });
      } else if (status === 'Rejected') {
        return api.put(`/exit-requests/reject/${id}`, { comment });
      } else if (status === 'Revoked') {
        return api.put(`/exit-requests/revoke/${id}`, { comment });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['allExitsList']);
      setSuccessMsg('Resignation status updated successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  });

  // Update Department Clearance status mutation
  const clearanceMutation = useMutation({
    mutationFn: async ({ clearanceId, status, comment, details }) => {
      return api.put(`/clearance/${clearanceId}`, { status, comment, details });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['clearances', id]);
      setSuccessMsg('Clearance updated!');
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  });

  // Return asset mutation
  const returnAssetMutation = useMutation({
    mutationFn: async ({ assetId, remarks, condition }) => {
      return api.put(`/assets/return/${assetId}`, { remarks, condition });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['assets', request?.employeeId]);
    }
  });

  // Save Settlement mutation
  const settlementMutation = useMutation({
    mutationFn: async () => {
      return api.post('/settlements', {
        resignationId: id,
        baseSalary: Number(settlementData.baseSalary),
        leaveEncashment: Number(settlementData.leaveEncashment),
        bonus: Number(settlementData.bonus),
        deductions: Number(settlementData.deductions),
        remarks: settlementData.remarks,
        status: settlementData.status
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['settlement', id]);
      setSuccessMsg('F&F Settlement computed and saved successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  });



  // Handle Mark complete offboarding (Sets resignation status to Completed)
  const completeOffboardingMutation = useMutation({
    mutationFn: async () => {
      return api.put(`/exit-requests/${id}`, { comment: 'Offboarding successfully finalized and closed' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['allExitsList']);
      setSuccessMsg('Offboarding finalized! Relieving documents issued.');
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  });

  // Send farewell email mutation
  const farewellMutation = useMutation({
    mutationFn: async () => {
      return api.post(`/exit-requests/${id}/farewell`);
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries(['allExitsList']);
      const data = res.data;
      setSuccessMsg(`🎉 Farewell email sent successfully to ${data.sentTo}${data.personalEmail ? ` and ${data.personalEmail}` : ''}! (Sent by: ${data.sentBy || 'HR'})`);
      setTimeout(() => setSuccessMsg(''), 8000);
    },
    onError: (err) => {
      setSuccessMsg('');
      alert(err.response?.data?.message || 'Failed to send farewell email.');
    }
  });

  const updateLwdMutation = useMutation({
    mutationFn: async (data) => api.put(`/exit-requests/${id}/last-day`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exit', id] });
      setSuccessMsg('Last Working Day updated successfully.');
      setIsEditingLwd(false);
      setLwdReason('');
      setTimeout(() => setSuccessMsg(''), 5000);
    }
  });

  const isLeaderOrHR = user.role === 'Leader' || user.role === 'HR';

  const employeeClearance = clearances?.find(c => c.department === user.role);

  useEffect(() => {
    if (employeeClearance && employeeClearance.details) {
      setDeactivations({
        google: !!employeeClearance.details.google,
        slack: !!employeeClearance.details.slack,
        aws: !!employeeClearance.details.aws,
        github: !!employeeClearance.details.github,
        vpn: !!employeeClearance.details.vpn
      });
    }
  }, [employeeClearance]);

  if (isLoading) return <div style={{ color: 'var(--text-main)' }}>Loading...</div>;
  if (!request) return <div style={{ color: 'var(--text-main)' }}>Exit Request not found</div>;



  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '3rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button variant="secondary" onClick={() => navigate(-1)}>&larr; Back</Button>
        <span style={{ 
          padding: '0.25rem 0.75rem', 
          borderRadius: 'var(--radius-md)', 
          fontWeight: 600,
          backgroundColor: request.status === 'Pending' ? 'var(--warning-light)' : 
                           request.status === 'Approved' ? 'var(--info-light)' : 
                           request.status === 'Completed' ? 'var(--success-light)' : 'var(--danger-light)',
          color: request.status === 'Pending' ? 'var(--warning)' : 
                 request.status === 'Approved' ? 'var(--info)' : 
                 request.status === 'Completed' ? 'var(--success)' : 'var(--danger)'
        }}>
          Status: {request.status}
        </span>
      </div>

      {successMsg && (
        <div style={{ padding: '1rem', background: 'var(--success-light)', color: 'var(--success)', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} /> {successMsg}
        </div>
      )}

      {/* Main Info */}
      <div className="glass" style={{ padding: '2rem' }}>
        <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>Offboarding Profile</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Member Name</div>
            <div style={{ fontWeight: 600, fontSize: '1.1rem' }}>{request.employeeName}</div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{request.employeeEmail}</div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>SANGHA</div>
            <div style={{ fontWeight: 600, fontSize: '1.1rem' }}>{request.department || 'Engineering'}</div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Joining Date</div>
            <div style={{ fontWeight: 600, fontSize: '1.1rem' }}>{request.joiningDate ? new Date(request.joiningDate).toLocaleDateString() : 'N/A'}</div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Proposed Last Working Day</div>
            {isEditingLwd ? (
              <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <input 
                  type="date" 
                  value={newLwd} 
                  onChange={e => setNewLwd(e.target.value)} 
                  style={{ padding: '0.4rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-main)', color: 'var(--text-main)' }}
                />
                <input 
                  type="text" 
                  placeholder="Reason for change..." 
                  value={lwdReason} 
                  onChange={e => setLwdReason(e.target.value)} 
                  style={{ padding: '0.4rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-main)', color: 'var(--text-main)' }}
                />
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <Button 
                    variant="primary" 
                    disabled={!newLwd || !lwdReason || updateLwdMutation.isPending}
                    onClick={() => updateLwdMutation.mutate({ newDate: newLwd, reason: lwdReason })}
                    style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem' }}
                  >Save</Button>
                  <Button 
                    variant="secondary" 
                    onClick={() => setIsEditingLwd(false)}
                    style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem' }}
                  >Cancel</Button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ fontWeight: 600, fontSize: '1.1rem', color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {new Date(request.lastWorkingDate).toLocaleDateString()}
                  {user.role === 'Leader' && request.status !== 'Completed' && request.status !== 'Terminated' && request.status !== 'Withdrawn' && (
                    <button 
                      onClick={() => { setIsEditingLwd(true); setNewLwd(request.lastWorkingDate.split('T')[0]); }}
                      style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: '0.75rem', textDecoration: 'underline' }}
                    >
                      Edit
                    </button>
                  )}
                </div>
                {request.lastWorkingDayChangeReason && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--info)', marginTop: '0.25rem', fontStyle: 'italic' }}>
                    Changed: {request.lastWorkingDayChangeReason}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Reason for Resignation</div>
            <div style={{ fontWeight: 600, fontSize: '1.05rem', color: 'var(--secondary-color)' }}>{request.reason}</div>
          </div>
          {request.detailedReason && (
            <div style={{ background: 'var(--bg-main)', padding: '1.25rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Detailed Departure Context</div>
              <div style={{ fontWeight: 400, whiteSpace: 'pre-wrap', lineHeight: '1.5', color: '#f0f4f1' }}>{request.detailedReason}</div>
            </div>
          )}
        </div>

        {/* Remarks & Comments Section */}
        <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem', color: 'var(--text-main)' }}>Remarks & Comments</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
            <div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Leader's Comment</div>
              <div style={{ fontWeight: 500, color: 'var(--secondary-color)', background: 'var(--bg-main)', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                {request.leaderComment || 'No comment provided.'}
              </div>
            </div>
            {clearances?.filter(c => c.department === 'HR' || c.department === 'IT').map(c => (
              <div key={c.id}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>{c.department} Clearance Comment</div>
                <div style={{ fontWeight: 500, color: 'var(--secondary-color)', background: 'var(--bg-main)', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                  {c.comment || 'Pending review'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Contact & Logistics Details */}
        {(request.personalEmail || request.assetReturnDate) && (
          <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem', color: 'var(--text-main)' }}>Member Offboarding Details</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
              {request.personalEmail && (
                <div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}><Mail size={12} style={{ display: 'inline', marginRight: '0.25rem' }} /> Personal Email</div>
                  <div style={{ fontWeight: 600 }}>{request.personalEmail}</div>
                </div>
              )}
              {request.personalPhone && (
                <div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}><Phone size={12} style={{ display: 'inline', marginRight: '0.25rem' }} /> Personal Contact</div>
                  <div style={{ fontWeight: 600 }}>{request.personalPhone}</div>
                </div>
              )}
              {request.communicationAddress && (
                <div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}><MapPin size={12} style={{ display: 'inline', marginRight: '0.25rem' }} /> Future Address</div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{request.communicationAddress}</div>
                </div>
              )}
              {request.assetReturnDate && (
                <div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}><HardDrive size={12} style={{ display: 'inline', marginRight: '0.25rem' }} /> Asset Return Slot</div>
                  <div style={{ fontWeight: 600, color: 'var(--secondary-color)' }}>
                    {request.assetReturnMethod} - {new Date(request.assetReturnDate).toLocaleDateString()} ({request.assetReturnTimeSlot})
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Leader Resignation Action Section */}
        {request.status === 'Pending' && user.role === 'Leader' && (
          <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
            <h3 style={{ marginBottom: '0.5rem' }}>Leader Action</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Accept the resignation to start the offboarding pipeline, revoke it (member will be notified and can respond), or reject it outright.
            </p>
            <textarea
              rows="3"
              placeholder="Enter remarks / reason…"
              value={actionComment}
              onChange={e => setActionComment(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-main)', color: 'var(--text-main)', marginBottom: '1rem' }}
            />
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Button
                onClick={() => statusMutation.mutate({ status: 'Approved', comment: actionComment })}
                disabled={statusMutation.isPending}
              >
                ✅ Accept Resignation
              </Button>
              <Button
                variant="danger"
                onClick={() => statusMutation.mutate({ status: 'Revoked', comment: actionComment })}
                disabled={statusMutation.isPending}
              >
                🔄 Revoke (Notify Member)
              </Button>
              <Button
                variant="danger"
                onClick={() => statusMutation.mutate({ status: 'Rejected', comment: actionComment })}
                disabled={statusMutation.isPending}
              >
                ✗ Reject
              </Button>
            </div>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              <strong>Revoke</strong> sends an automated email to the member with options to Accept the revocation or Re-submit their resignation.
            </p>
          </div>
        )}

        {request.status === 'Pending' && user.role === 'HR' && (
          <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
            <h3 style={{ marginBottom: '0.5rem' }}>HR Action</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Accept the resignation to begin the offboarding pipeline, or reject it outright.
            </p>
            <textarea
              rows="3"
              placeholder="Enter HR remarks / reason…"
              value={actionComment}
              onChange={e => setActionComment(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-main)', color: 'var(--text-main)', marginBottom: '1rem' }}
            />
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Button
                onClick={() => statusMutation.mutate({ status: 'Approved', comment: actionComment })}
                disabled={statusMutation.isPending}
              >
                ✅ Accept Resignation
              </Button>
              <Button
                variant="danger"
                onClick={() => statusMutation.mutate({ status: 'Rejected', comment: actionComment })}
                disabled={statusMutation.isPending}
              >
                ✗ Reject
              </Button>
            </div>
          </div>
        )}

        {/* Revoke status box — visible to all roles */}
        {request.status === 'Revoked' && (
          <div style={{
            marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem'
          }}>
            <div style={{
              padding: '1rem 1.25rem', borderRadius: '8px',
              border: '1px solid var(--danger)', background: 'var(--danger-light)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--danger)', fontWeight: 700 }}>🔄 Resignation Revoked by Leader</span>
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '0 0 0.5rem 0' }}>
                Leader's comment: "{request.leaderComment || 'No comment provided.'}"
              </p>
              {request.revokeResponse ? (
                <p style={{ fontSize: '0.875rem', fontWeight: 600,
                  color: request.revokeResponse === 'AcceptRevoke' ? 'var(--success)' : 'var(--warning)'
                }}>
                  Member responded: {request.revokeResponse === 'AcceptRevoke'
                    ? '✅ Accepted revocation (staying)'
                    : '🔄 Re-submitted resignation (pending Leader review)'}
                  {request.revokeComment && ` — "${request.revokeComment}"`}
                </p>
              ) : (
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  ⏳ Awaiting member's response.…
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: user.role !== 'HR' ? '1fr 1fr' : '1fr', gap: '2rem' }}>
        {/* KT progress and comments */}
        {user.role !== 'HR' && (
        <div className="glass" style={{ padding: '2rem' }}>
          <h3>Knowledge Transfer (KT) Handover</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
            Review tasks and successors assigned for the team offboarding.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>KT Successor</span>
              <div style={{ fontWeight: 600 }}>{request.ktSuccessor || 'Not Assigned Yet'}</div>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Documentation link</span>
              <div>
                {request.ktDocumentUrl ? (
                  <a href={request.ktDocumentUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary-color)', fontWeight: 500 }}>
                    Access Shared Folder &rarr;
                  </a>
                ) : 'No document link provided'}
              </div>
            </div>
          </div>

          <h4>Handover Checklist Tasks</h4>
          <ul style={{ listStyle: 'none', padding: 0, marginTop: '0.5rem' }}>
            {request.ktTasks?.map((task, idx) => (
              <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid var(--border-color)' }}>
                <span style={{ color: task.status === 'Completed' ? 'var(--text-muted)' : 'var(--text-main)', textDecoration: task.status === 'Completed' ? 'line-through' : 'none' }}>
                  {task.description}
                </span>
                <span style={{ 
                  fontSize: '0.75rem', 
                  fontWeight: 600,
                  color: task.status === 'Completed' ? 'var(--success)' : 'var(--warning)' 
                }}>
                  {task.status}
                </span>
              </li>
            )) || <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No handover tasks initialized yet.</p>}
          </ul>
        </div>
        )}

        {/* Clearances Checklist */}
        <div className="glass" style={{ padding: '2rem' }}>
          <h3> Clearance Tracker</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
            Clearance status across all critical corporate Sangh.
          </p>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {(() => {
              const filtered = clearances?.filter(c => c.department === 'IT' || c.department === 'HR') ?? [];
              if (filtered.length === 0) {
                return <p style={{ color: 'var(--text-muted)' }}>No clearances generated. Resignation must be approved first.</p>;
              }
              return filtered.map(c => (
                <li key={c.id} style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                    <div>
                      <strong>{c.department}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {c.comment ? `"${c.comment}"` : 'Pending review'}
                      </div>
                    </div>
                    <span style={{ 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '4px', 
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      backgroundColor: c.status === 'Approved' ? 'var(--success-light)' : 
                                       c.status === 'Rejected' ? 'var(--danger-light)' : 'var(--warning-light)',
                      color: c.status === 'Approved' ? 'var(--success)' : 
                             c.status === 'Rejected' ? 'var(--danger)' : 'var(--warning)'
                    }}>
                      {c.status}
                    </span>
                  </div>
                  {c.department === 'IT' && c.details && Object.keys(c.details).length > 0 && (
                    <div style={{ marginTop: '0.5rem', padding: '0.5rem', background: 'var(--bg-main)', borderRadius: '4px', fontSize: '0.8rem' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>System Access Status:</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.25rem' }}>
                        <div>Google Workspace: <span style={{ color: c.details.google ? 'var(--success)' : 'var(--warning)' }}>{c.details.google ? 'Revoked' : 'Active'}</span></div>
                        <div>Slack Channel: <span style={{ color: c.details.slack ? 'var(--success)' : 'var(--warning)' }}>{c.details.slack ? 'Revoked' : 'Active'}</span></div>
                        <div>AWS Cloud: <span style={{ color: c.details.aws ? 'var(--success)' : 'var(--warning)' }}>{c.details.aws ? 'Revoked' : 'Active'}</span></div>
                        <div>GitHub Repos: <span style={{ color: c.details.github ? 'var(--success)' : 'var(--warning)' }}>{c.details.github ? 'Revoked' : 'Active'}</span></div>
                        <div>VPN Profile: <span style={{ color: c.details.vpn ? 'var(--success)' : 'var(--warning)' }}>{c.details.vpn ? 'Revoked' : 'Active'}</span></div>
                      </div>
                    </div>
                  )}
                </li>
              ));
            })()}
          </ul>

          {/* Sangh Clearance Action Panel */}
          {employeeClearance && employeeClearance.status !== 'Approved' && (
            <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem', background: 'var(--bg-main)', padding: '1rem', borderRadius: '6px' }}>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--primary-color)' }}>
                <UserCheck size={18} /> Manage {user.role} Clearance
              </h4>

              {user.role === 'IT' && (
                <div style={{ margin: '1rem 0', padding: '1rem', background: 'var(--bg-main)', borderRadius: '4px' }}>
                  <h5 style={{ marginBottom: '0.5rem', color: 'var(--text-main)' }}>Revoke Corporate Accounts (SaaS Access)</h5>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={deactivations.google} 
                        onChange={e => setDeactivations({ ...deactivations, google: e.target.checked })} 
                      />
                      Deactivate Google Workspace Email & Drive
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={deactivations.slack} 
                        onChange={e => setDeactivations({ ...deactivations, slack: e.target.checked })} 
                      />
                      Revoke Slack/Comms Access
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={deactivations.aws} 
                        onChange={e => setDeactivations({ ...deactivations, aws: e.target.checked })} 
                      />
                      Disable AWS/Cloud Console Accounts
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={deactivations.github} 
                        onChange={e => setDeactivations({ ...deactivations, github: e.target.checked })} 
                      />
                      Remove from GitHub/GitLab Repositories
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={deactivations.vpn} 
                        onChange={e => setDeactivations({ ...deactivations, vpn: e.target.checked })} 
                      />
                      Terminate VPN & Internal Corporate Access
                    </label>
                  </div>
                </div>
              )}

              <textarea 
                rows="2"
                placeholder="Remarks/comments for this clearance..."
                value={clearanceComment}
                onChange={e => setClearanceComment(e.target.value)}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-main)', color: 'var(--text-main)', margin: '0.5rem 0' }}
              />
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Button onClick={() => clearanceMutation.mutate({ clearanceId: employeeClearance.id, status: 'Approved', comment: clearanceComment, details: user.role === 'IT' ? deactivations : undefined })}>
                  ✅ Grant Clearance
                </Button>
                <Button variant="danger" onClick={() => clearanceMutation.mutate({ clearanceId: employeeClearance.id, status: 'Rejected', comment: clearanceComment, details: user.role === 'IT' ? deactivations : undefined })}>
                  ✗ Reject / Put Hold
                </Button>
              </div>
            </div>
          )}

          {/* Fallback: HR/IT viewing an Approved resignation but clearances not yet loaded */}
          {!employeeClearance && (user.role === 'HR' || user.role === 'IT') && request.status === 'Approved' && (
            <div style={{ marginTop: '1.5rem', padding: '1rem', borderRadius: '6px', background: 'var(--warning-light)', border: '1px solid var(--warning)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <AlertTriangle size={18} style={{ color: 'var(--warning)', flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 600, color: 'var(--warning)', fontSize: '0.9rem' }}>Clearance record not found</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>The {user.role} clearance entry may not have been initialized yet. Please refresh or contact the system administrator.</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* IT Asset recovery workflow */}
      {user.role === 'IT' && (
        <div className="glass" style={{ padding: '2rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><ShieldAlert size={20} /> IT Asset Recovery Desk</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1rem' }}>
            Verify all assigned hardware and keycards are returned before final IT clearance is granted.
          </p>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', marginTop: '1rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.75rem' }}>Asset</th>
                <th style={{ padding: '0.75rem' }}>Type</th>
                <th style={{ padding: '0.75rem' }}>Serial Number</th>
                <th style={{ padding: '0.75rem' }}>Status</th>
                <th style={{ padding: '0.75rem' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {assets?.length === 0 ? (
                <tr><td colSpan="5" style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No company assets assigned to this member.</td></tr>
              ) : assets?.map(asset => (
                <tr key={asset.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '0.75rem' }}>{asset.assetName}</td>
                  <td style={{ padding: '0.75rem' }}>{asset.assetType}</td>
                  <td style={{ padding: '0.75rem' }}>{asset.serialNumber}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '4px', 
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      backgroundColor: asset.returnStatus === 'Returned' ? 'var(--success-light)' : 'var(--warning-light)',
                      color: asset.returnStatus === 'Returned' ? 'var(--success)' : 'var(--warning)'
                    }}>
                      {asset.returnStatus}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    {asset.returnStatus === 'Pending' ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxWidth: '220px' }}>
                        <select
                          value={assetConditions[asset.id] || 'Excellent'}
                          onChange={e => setAssetConditions({ ...assetConditions, [asset.id]: e.target.value })}
                          style={{ padding: '0.25rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-main)', color: 'var(--text-main)', fontSize: '0.85rem' }}
                        >
                          <option value="Excellent">Excellent</option>
                          <option value="Good">Good</option>
                          <option value="Damaged">Damaged</option>
                          <option value="Lost">Lost</option>
                        </select>
                        <input
                          type="text"
                          placeholder="Condition remarks..."
                          value={assetRemarks[asset.id] || ''}
                          onChange={e => setAssetRemarks({ ...assetRemarks, [asset.id]: e.target.value })}
                          style={{ padding: '0.25rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-main)', color: 'var(--text-main)', fontSize: '0.85rem' }}
                        />
                        <Button 
                          variant="secondary" 
                          onClick={() => returnAssetMutation.mutate({ 
                            assetId: asset.id, 
                            condition: assetConditions[asset.id] || 'Excellent',
                            remarks: assetRemarks[asset.id] || 'Returned in good condition'
                          })}
                        >
                          Mark Returned
                        </Button>
                      </div>
                    ) : (
                      <div style={{ fontSize: '0.85rem' }}>
                        <div>Condition: <strong style={{ color: 'var(--secondary-color)' }}>{asset.condition || 'N/A'}</strong></div>
                        {asset.remarks && <div style={{ color: 'var(--text-muted)' }}>"{asset.remarks}"</div>}
                        {asset.returnedAt && <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>on {new Date(asset.returnedAt).toLocaleDateString()}</div>}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}



      {/* HR F&F Settlement Preparation */}
      {user.role === 'HR' && request.status !== 'Pending' && request.status !== 'Rejected' && request.status !== 'Revoked' && (
        <div className="glass" style={{ padding: '2rem', border: '1px solid var(--info)', marginTop: '2rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--info)' }}>
            <FileSpreadsheet size={20} /> F&amp;F (Full &amp; Final) Settlement Preparation
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
            Calculate and finalize the financial settlement for the exiting member.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Base Salary Payable</label>
              <input type="number" value={settlementData.baseSalary} onChange={e => setSettlementData({...settlementData, baseSalary: e.target.value})} style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-main)', color: 'var(--text-main)' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Leave Encashment</label>
              <input type="number" value={settlementData.leaveEncashment} onChange={e => setSettlementData({...settlementData, leaveEncashment: e.target.value})} style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-main)', color: 'var(--text-main)' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Bonus / Allowances</label>
              <input type="number" value={settlementData.bonus} onChange={e => setSettlementData({...settlementData, bonus: e.target.value})} style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-main)', color: 'var(--text-main)' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Deductions (Asset Recovery / Leaves)</label>
              <input type="number" value={settlementData.deductions} onChange={e => setSettlementData({...settlementData, deductions: e.target.value})} style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-main)', color: 'var(--text-main)' }} />
            </div>
          </div>
          
          <div style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: '6px', border: '1px dashed var(--info)', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '1.1rem', fontWeight: 600 }}>Net Final Settlement Amount:</span>
            <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--info)' }}>
              ₹ {((Number(settlementData.baseSalary) || 0) + (Number(settlementData.leaveEncashment) || 0) + (Number(settlementData.bonus) || 0) - (Number(settlementData.deductions) || 0)).toLocaleString()}
            </span>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Remarks / Payment Details</label>
            <textarea rows="2" value={settlementData.remarks} onChange={e => setSettlementData({...settlementData, remarks: e.target.value})} style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-main)', color: 'var(--text-main)' }} />
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <Button onClick={() => settlementMutation.mutate()} disabled={settlementMutation.isPending}>
              {settlementMutation.isPending ? 'Saving...' : 'Save F&F Settlement'}
            </Button>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={settlementData.status === 'Completed'} onChange={e => setSettlementData({...settlementData, status: e.target.checked ? 'Completed' : 'Pending'})} />
              Mark Settlement as Paid & Completed
            </label>
          </div>
        </div>
      )}

      {/* HR offboarding closer desk */}
      {user.role === 'HR' && (request.status === 'Approved' || request.status === 'Completed') && (
        <div className="glass" style={{ padding: '2rem', border: '1px solid var(--primary-color)' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-color)' }}><Award size={20} /> HR Clearance &amp; Exit Finalization Desk</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
            Check that all clearances are completely approved before finalizing offboarding and issuing Relieving/Experience letters.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ padding: '1rem', background: 'var(--bg-main)', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Clearances approved</span>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: clearances?.filter(c => c.status === 'Approved').length === 2 ? 'var(--success)' : 'var(--warning)' }}>
                {clearances?.filter(c => c.status === 'Approved').length || 0} / 2
              </div>
            </div>
            <div style={{ padding: '1rem', background: 'var(--bg-main)', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Exit Feedback Survey status</span>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: request.exitInterviewCompleted ? 'var(--success)' : 'var(--warning)' }}>
                {request.exitInterviewCompleted ? 'Completed' : 'Pending'}
              </div>
            </div>
            <div style={{ padding: '1rem', background: 'var(--bg-main)', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Farewell Email</span>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: request.farewellEmailSent ? 'var(--success)' : 'var(--text-muted)' }}>
                {request.farewellEmailSent ? '✅ Sent' : '⏳ Pending'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {request.status !== 'Completed' && (
            <button
              id="finalize-exit-btn"
              onClick={() => completeOffboardingMutation.mutate()}
              disabled={
                completeOffboardingMutation.isPending ||
                clearances?.filter(c => c.status === 'Approved').length < 2
              }
              style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.6rem 1.2rem', borderRadius: 'var(--radius-md)',
                background: clearances?.filter(c => c.status === 'Approved').length < 2 ? 'var(--bg-main)' : 'var(--primary-color)',
                color: 'white', border: '1px solid var(--primary-color)',
                fontWeight: 600, cursor: clearances?.filter(c => c.status === 'Approved').length < 2 ? 'not-allowed' : 'pointer',
                opacity: clearances?.filter(c => c.status === 'Approved').length < 2 ? 0.5 : 1
              }}
            >
              <ShieldCheck size={18} /> Finalize Exit &amp; Issue Relieving Letters
            </button>
            )}

            {/* Send Farewell Email button — available once all clearances approved */}
            <button
              id="send-farewell-btn"
              onClick={() => farewellMutation.mutate()}
              disabled={
                farewellMutation.isPending ||
                request.farewellEmailSent ||
                clearances?.filter(c => c.status === 'Approved').length < 2
              }
              style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.6rem 1.2rem', borderRadius: 'var(--radius-md)',
                background: request.farewellEmailSent
                  ? 'var(--success-light)'
                  : clearances?.filter(c => c.status === 'Approved').length < 2
                  ? 'var(--bg-main)'
                  : 'linear-gradient(135deg, #7c3aed, #db2777)',
                color: request.farewellEmailSent ? 'var(--success)' : 'white',
                border: request.farewellEmailSent ? '1px solid var(--success)' : '1px solid transparent',
                fontWeight: 600,
                cursor: (request.farewellEmailSent || clearances?.filter(c => c.status === 'Approved').length < 2) ? 'not-allowed' : 'pointer',
                opacity: clearances?.filter(c => c.status === 'Approved').length < 2 ? 0.5 : 1
              }}
            >
              <PartyPopper size={18} />
              {request.farewellEmailSent ? 'Farewell Email Sent ✓' : farewellMutation.isPending ? 'Sending...' : '🎉 Send Farewell Email'}
            </button>

            {(request.status !== 'Completed' && clearances?.filter(c => c.status === 'Approved').length < 2) && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem', color: 'var(--warning)' }}>
                <AlertTriangle size={16} /> Awaiting Clearances to enable finalization.
              </span>
            )}
          </div>

          {/* Farewell Email Preview/Content Panel */}
          {(request.farewellEmailSent || clearances?.filter(c => c.status === 'Approved').length === 2) && (
            <div style={{
              marginTop: '1.5rem',
              border: '1px dashed var(--primary-color)',
              borderRadius: '8px',
              padding: '1.25rem',
              background: 'rgba(124, 58, 237, 0.05)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <Mail size={16} style={{ color: 'var(--primary-color)' }} />
                <span style={{ fontWeight: 600, color: 'var(--primary-color)', fontSize: '0.95rem' }}>{request.farewellEmailSent ? 'Sent Farewell Email Content' : 'Farewell Email Preview'}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 'auto', background: 'var(--warning-light)', color: 'var(--warning)', padding: '0.15rem 0.5rem', borderRadius: '4px', fontWeight: 600 }}>Sent by: HR</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                <div>📤 <strong>From:</strong> HR (PAKKA EEMS)</div>
                <div>📩 <strong>To:</strong> {request.employeeEmail}{request.personalEmail && ` + ${request.personalEmail} (personal)`}</div>
                <div>📋 <strong>Subject:</strong> 🌟 Farewell &amp; Best Wishes, {request.employeeName}! — PAKKA EEMS</div>
                <div>👤 <strong>Signed by:</strong> {request.leaderName || 'Team Leader'} &amp; PAKKA HR Team</div>
              </div>
              <div style={{
                background: 'var(--bg-main)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                padding: '1rem',
                fontSize: '0.8rem',
                lineHeight: '1.7',
                color: 'var(--text-main)',
                fontFamily: 'monospace',
                whiteSpace: 'pre-wrap',
                maxHeight: '200px',
                overflowY: 'auto'
              }}>
{`Dear ${request.employeeName},

On behalf of the entire PAKKA family, we write to you today with a heart full of gratitude
as we mark the close of your wonderful chapter with us.

══════════════════════════════════════
  🏅 OFFICIAL EXIT CLEARANCE CONFIRMED
══════════════════════════════════════
  Member        : ${request.employeeName}
  Member ID     : ${request.empId || 'N/A'}
  SANGH    : ${request.department || 'N/A'}
  Last Working Day: ${request.lastWorkingDate ? new Date(request.lastWorkingDate).toDateString() : 'N/A'}
  IT Clearance  : ✅ Approved
  HR Clearance  : ✅ Approved
══════════════════════════════════════

Your relieving letter & experience certificate have been issued.
Download them anytime from your PAKKA Member Dashboard.

💛 Your time with us has been truly special. You leave behind a lasting impact.
We are your biggest cheerleaders — go shine! 🚀

With warm regards,
${request.leaderName || 'Your Team Leader'} & The PAKKA HR Team
PAKKA Member Exit Management System (EEMS)
────────────────────────────────────────────
[Official system-generated farewell notice. Sent by: HR Team]`}
              </div>
            </div>
          )}

          {request.farewellEmailSent && (
            <div style={{
              marginTop: '1rem', padding: '0.75rem 1rem',
              background: 'var(--success-light)', borderRadius: '6px',
              border: '1px solid var(--success)', fontSize: '0.875rem',
              color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.5rem'
            }}>
              <PartyPopper size={16} />
              Farewell email dispatched by <strong>HR </strong> to {request.employeeEmail}
              {request.personalEmail && ` and personal inbox (${request.personalEmail})`}.
            </div>
          )}
        </div>
      )}

      {/* Farewell status visible to Employee */}
      {user.role === 'Employee' && request.farewellEmailSent && (
        <div className="glass" style={{
          padding: '2rem',
          border: '1px solid var(--success)',
          background: 'linear-gradient(135deg, rgba(16,185,129,0.08), rgba(124,58,237,0.08))'
        }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', marginBottom: '1rem' }}>
            <PartyPopper size={22} /> Your Farewell Has Been Sent!
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.7', marginBottom: '1rem' }}>
            The <strong style={{ color: 'var(--text-main)' }}>HR</strong> has officially sent you a farewell email
            on behalf of the entire PAKKA team. Please check your inbox at <strong style={{ color: 'var(--primary-color)' }}>{request.employeeEmail}</strong>
            {request.personalEmail && <> and your personal inbox at <strong style={{ color: 'var(--primary-color)' }}>{request.personalEmail}</strong></>}.
          </p>
          <div style={{ background: 'var(--bg-main)', borderRadius: '8px', padding: '1rem', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email Summary</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.875rem', marginBottom: '1rem' }}>
              <div>📤 <span style={{ color: 'var(--text-muted)' }}>Sent by:</span> <strong>HR</strong></div>
              <div>✅ <span style={{ color: 'var(--text-muted)' }}>Status:</span> <strong style={{ color: 'var(--success)' }}>Delivered</strong></div>
              <div>🎓 <span style={{ color: 'var(--text-muted)' }}>Documents:</span> Relieving Letter &amp; Experience Certificate</div>
              <div>📩 <span style={{ color: 'var(--text-muted)' }}>Corporate Email:</span> {request.employeeEmail}</div>
            </div>
            <div style={{ borderTop: '1px dashed var(--border-color)', paddingTop: '1rem', marginTop: '1rem' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email Content</div>
              <div style={{
                background: 'rgba(0,0,0,0.2)',
                borderRadius: '6px',
                padding: '1rem',
                fontSize: '0.8rem',
                lineHeight: '1.7',
                color: '#e2e8f0',
                fontFamily: 'monospace',
                whiteSpace: 'pre-wrap'
              }}>
{`Dear ${request.employeeName},

On behalf of the entire PAKKA family, we write to you today with a heart full of gratitude
as we mark the close of your wonderful chapter with us.

══════════════════════════════════════
  🏅 OFFICIAL EXIT CLEARANCE CONFIRMED
══════════════════════════════════════
  Member        : ${request.employeeName}
  Member ID     : ${request.empId || 'N/A'}
  Sangh   : ${request.department || 'N/A'}
  Last Working Day: ${request.lastWorkingDate ? new Date(request.lastWorkingDate).toDateString() : 'N/A'}
  IT Clearance  : ✅ Approved
  HR Clearance  : ✅ Approved
══════════════════════════════════════

Your relieving letter & experience certificate have been issued.
Download them anytime from your PAKKA Member Dashboard.

💛 Your time with us has been truly special. You leave behind a lasting impact.
We are your biggest cheerleaders — go shine! 🚀

With warm regards,
${request.leaderName || 'Your Team Leader'} & The PAKKA HR Team
PAKKA Member Exit Management System (EEMS)
────────────────────────────────────────────
[Official system-generated farewell notice. Sent by: HR]`}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
