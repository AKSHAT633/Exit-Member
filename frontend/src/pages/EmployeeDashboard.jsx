import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axiosClient';
import { Button } from '../components/ui/Button/Button';
import { useNavigate } from 'react-router-dom';
import { Timeline } from '../components/ui/Timeline/Timeline';
import { CheckCircle2, Send, HelpCircle, Download, FileText, Phone, Mail, MapPin, RotateCcw, AlertTriangle, LogOut, ClipboardList, ShieldCheck, Wallet, BadgeCheck, IdCard } from 'lucide-react';
import styles from './EmployeeDashboard.module.css';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Exit Survey form state
  const [survey, setSurvey] = useState({
    reasonForLeaving: 'Career Growth / Better Opportunity',
    workCultureRating: 5,
    managerSupportRating: 5,
    wouldRejoin: 'Yes',
    improvements: '',
    isAnonymous: false
  });
  const [surveySuccess, setSurveySuccess] = useState('');
  const [surveyError, setSurveyError] = useState('');
  const [showExitForm, setShowExitForm] = useState(true);
const [editExitForm, setEditExitForm] = useState(false);

  // Exit completion form state
  const [selectedSuccessors, setSelectedSuccessors] = useState([]);
  const [showSuccessorModal, setShowSuccessorModal] = useState(false);
  const [successorSearch, setSuccessorSearch] = useState('');
  const [docUrl, setDocUrl] = useState('');
  const [docFile, setDocFile] = useState(null);
  const [ktCompletionPercentage, setKtCompletionPercentage] = useState(0);
  const [ktNotes, setKtNotes] = useState('');
  const [ktTasks, setKtTasks] = useState([]);
  const [completionError, setCompletionError] = useState('');
  const [completionToast, setCompletionToast] = useState('');

  // Contact details and logistics state
  const [contact, setContact] = useState({
    personalEmail: '',
    personalPhone: '',
    communicationAddress: '',
    assetReturnMethod: 'In-Person',
    assetReturnDate: '',
    assetReturnTimeSlot: '10:00 AM - 12:00 PM'
  });

  // Fetch current employee exits
  const { data: exits } = useQuery({
    queryKey: ['myExits', user.id],
    queryFn: async () => {
      const res = await api.get('/exit-requests?type=my');
      return res.data;
    }
  });

  const activeExit = exits && exits.length > 0 ? exits[0] : null;

  // Fetch clearances for the active exit
  const { data: clearances } = useQuery({
    queryKey: ['clearances', activeExit?.id],
    queryFn: async () => {
      const res = await api.get(`/clearance/${activeExit.id}`);
      return res.data;
    },
    enabled: !!activeExit?.id
  });

  // Fetch F&F Settlement for the active exit
  const { data: settlement } = useQuery({
    queryKey: ['settlement', activeExit?.id],
    queryFn: async () => {
      try {
        const res = await api.get(`/settlements/${activeExit.id}`);
        return res.data;
      } catch {
        return null;
      }
    },
    enabled: !!activeExit?.id,
    retry: false
  });

  // Fetch employee assigned assets
  const { data: assets } = useQuery({
    queryKey: ['myAssets', user.id],
    queryFn: async () => {
      const res = await api.get(`/assets?employeeId=${user.id}`);
      return res.data;
    },
    enabled: !!user.id
  });
  const {
    data: sameSanghMembers = [],
    isLoading: isLoadingSameSanghMembers,
    error: sameSanghMembersError
  } = useQuery({
  queryKey: ['sameSanghMembers', user.id],
  queryFn: async () => {
    const res = await api.get('/auth/same-sangh-members');
    return res.data;
  },
  enabled: !!user.id
 });
 console.log(JSON.stringify(sameSanghMembers, null, 2));
  useEffect(() => {
    if (!activeExit) return;

    const legacySuccessors = activeExit.ktSuccessor
      ? activeExit.ktSuccessor.split(',').map(value => value.trim()).filter(Boolean)
      : [];

    // Form state is hydrated when the active exit record changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedSuccessors(
      Array.isArray(activeExit.ktSuccessors) && activeExit.ktSuccessors.length > 0
        ? activeExit.ktSuccessors
        : legacySuccessors
    );
    setDocUrl(activeExit.ktDocumentUrl || '');
    setKtCompletionPercentage(activeExit.ktCompletionPercentage || 0);
    setKtNotes(activeExit.ktNotes || '');
    setKtTasks((activeExit.ktTasks || []).map(task => ({ ...task })));
    setContact({
      personalEmail: activeExit.personalEmail || '',
      personalPhone: activeExit.personalPhone || '',
      communicationAddress: activeExit.communicationAddress || '',
      assetReturnMethod: activeExit.assetReturnMethod || 'In-Person',
      assetReturnDate: activeExit.assetReturnDate
        ? String(activeExit.assetReturnDate).slice(0, 10)
        : '',
      assetReturnTimeSlot: activeExit.assetReturnTimeSlot || '10:00 AM - 12:00 PM'
    });
  }, [activeExit]);

  const exitCompletionMutation = useMutation({
    mutationFn: async (completionData) => {
      // If it's a FormData object, axios handles multipart automatically
      const config = completionData instanceof FormData 
        ? { headers: { 'Content-Type': 'multipart/form-data' } }
        : {};
      return api.put(`/exit-requests/${activeExit.id}/exit-completion`, completionData, config);
    },
   onSuccess: () => {
  queryClient.invalidateQueries({ queryKey: ['myExits', user.id] });

  setCompletionError('');
  setCompletionToast('Exit completion details submitted successfully.');

  setShowExitForm(false);

  setTimeout(() => setCompletionToast(''), 4000);
},
    onError: (error) => {
      setCompletionError(
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Unable to submit exit completion details.'
      );
    }
  });

  // Submit survey mutation
  const surveyMutation = useMutation({
    mutationFn: async (surveyData) => {
      return api.post('/exit-interviews', surveyData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['myExits', user.id]);
      setSurveySuccess('Exit Interview feedback submitted. Thank you!');
    },
    onError: (err) => {
      setSurveyError(err.response?.data?.message || 'Failed to submit survey');
    }
  });

  // Revoke-response state
  const [revokeNote, setRevokeNote] = useState('');
  const [revokeMsg, setRevokeMsg]   = useState('');

  const revokeResponseMutation = useMutation({
    mutationFn: async ({ response, comment }) =>
      api.put(`/exit-requests/${activeExit.id}/revoke-response`, { response, comment }),
    onSuccess: (_, { response }) => {
      queryClient.invalidateQueries(['myExits', user.id]);
      setRevokeMsg(
        response === 'AcceptRevoke'
          ? '✅ You have accepted the revocation. Your resignation has been withdrawn. Welcome back!'
          : '🔄 Your resignation has been re-submitted to your Leader. A farewell email has been sent. Good luck!'
      );
    }
  });

  const [withdrawReason, setWithdrawReason] = useState('');
  const [showRejectedPopup, setShowRejectedPopup] = useState(false);
  const withdrawMutation = useMutation({
    mutationFn: async (reason) => api.put(`/exit-requests/${activeExit.id}/withdraw`, { reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myExits', user.id] });
      setRevokeMsg('✅ Your resignation has been successfully withdrawn.');
    }
  });
  useEffect(() => {
  if (showSuccessorModal) {
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = 'auto';
  }

  return () => {
    document.body.style.overflow = 'auto';
  };
}, [showSuccessorModal]);

 useEffect(() => {
  if (!activeExit || activeExit.status !== 'Rejected') return;

  const popupKey = `rejection_popup_${activeExit.id}`;

  const alreadyClosed = localStorage.getItem(popupKey);

  if (!alreadyClosed) {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShowRejectedPopup(true);
  }
}, [activeExit]);

  const handleExitCompletionSubmit = (e) => {
    e.preventDefault();
    setCompletionError('');

    if (selectedSuccessors.length === 0) {
      setCompletionError('Select at least one successor.');
      return;
    }

    if (!docFile && !docUrl) {
      setCompletionError('Please upload a KT document or provide a valid URL.');
      return;
    }

    if (docUrl && !docFile) {
      try {
        const parsedUrl = new URL(docUrl);
        if (!['http:', 'https:'].includes(parsedUrl.protocol)) throw new Error();
      } catch {
        setCompletionError('Enter a valid KT document URL.');
        return;
      }
    }

    const percentage = Number(ktCompletionPercentage);
    if (!Number.isInteger(percentage) || percentage < 0 || percentage > 100) {
      setCompletionError('KT completion percentage must be between 0 and 100.');
      return;
    }

    if (!ktNotes.trim()) {
      setCompletionError('KT notes are required.');
      return;
    }

    if (ktTasks.length === 0 || ktTasks.some(task => task.status !== 'Completed')) {
      setCompletionError('Complete all KT handover checklist items before submitting.');
      return;
    }

    if (!contact.assetReturnDate) {
      setCompletionError('Asset return date is required.');
      return;
    }

    const lastWorkingDate = String(activeExit.lastWorkingDate).slice(0, 10);
    if (contact.assetReturnDate > lastWorkingDate) {
      setCompletionError('Asset return date cannot exceed last working day.');
      return;
    }

    let payload;
    if (docFile) {
      payload = new FormData();
      payload.append('ktDocument', docFile);
      payload.append('successorEmployeeIds', JSON.stringify(selectedSuccessors));
      payload.append('ktCompletionPercentage', percentage);
      payload.append('ktNotes', ktNotes.trim());
      payload.append('ktTasks', JSON.stringify(ktTasks));
      Object.keys(contact).forEach(key => payload.append(key, contact[key]));
    } else {
      payload = {
        successorEmployeeIds: selectedSuccessors,
        ktDocumentUrl: docUrl.trim(),
        ktCompletionPercentage: percentage,
        ktNotes: ktNotes.trim(),
        ktTasks,
        ...contact
      };
    }

    exitCompletionMutation.mutate(payload);

  };

  const toggleKtTask = (taskIndex) => {
    setKtTasks(currentTasks => currentTasks.map((task, index) =>
      index === taskIndex
        ? { ...task, status: task.status === 'Completed' ? 'Pending' : 'Completed' }
        : task
    ));
  };

  const handleSurveySubmit = (e) => {
    e.preventDefault();
    surveyMutation.mutate({
      resignationId: activeExit.id,
      ...survey
    });
  };

  const handlePrintDocument = (docType) => {
    api.get(`/settlements/${activeExit.id}/letter-data`).then(res => {
      const data = res.data;
      const printWindow = window.open('', '_blank');
      
      const letterContent = docType === 'acceptance' ? `
        <div style="font-family: 'Times New Roman', Times, serif; padding: 40px; line-height: 1.6; max-width: 800px; margin: 0 auto; color: #000;">
          <div style="text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 30px;">
            <h2 style="margin: 0; text-transform: uppercase; font-size: 24px; font-weight: bold; letter-spacing: 1px;">${data.companyName}</h2>
            <p style="margin: 5px 0 0 0; font-size: 14px; color: #555;">Corporate Head Office, Cyber Tech Park, Sector 5</p>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 40px; font-size: 14px;">
            <div><strong>Ref:</strong> ${data.refNo}/ACC</div>
            <div><strong>Date:</strong> ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
          </div>
          <h3 style="text-align: center; text-transform: uppercase; font-weight: bold; text-decoration: underline; margin-bottom: 30px;">RESIGNATION ACCEPTANCE LETTER</h3>
          <p style="margin-bottom: 20px;"><strong>To,</strong><br>Mr. / Ms. ${data.employee.name}<br>Member ID: ${data.employee.employeeId}</p>
          <p style="text-indent: 50px; text-align: justify; margin-bottom: 20px;">
            This is to formally acknowledge and accept your resignation from the position of <strong>Professional in ${data.employee.department}</strong>, which was submitted on <strong>${data.statusTimeline.submitted ? new Date(data.statusTimeline.submitted).toLocaleDateString() : 'the respective date'}</strong>.
          </p>
          <p style="text-indent: 50px; text-align: justify; margin-bottom: 20px;">
            As per our internal policies and mutual agreement, your last working day with <strong>${data.companyName}</strong> will be <strong>${data.exitDate}</strong>. We request you to complete your Knowledge Transfer (KT) and ensure all sangh clearances (IT, HR) are finalized prior to this date.
          </p>
          <p style="text-indent: 50px; text-align: justify; margin-bottom: 40px;">
            Your Full and Final (F&F) settlement will be processed post-clearance. We thank you for your contributions during your tenure and wish you all the best in your future endeavors.
          </p>
          <div style="margin-top: 60px; font-size: 14px;">
            <p style="margin-bottom: 40px;">Sincerely,</p>
            <strong>For ${data.companyName}</strong><br>
            <span style="color: #666; font-style: italic;">${data.managerName}</span><br>
            <span>Authorized Signatory</span>
          </div>
        </div>
      ` : docType === 'relieving' ? `
        <div style="font-family: 'Times New Roman', Times, serif; padding: 40px; line-height: 1.6; max-width: 800px; margin: 0 auto; color: #000;">
          <div style="text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 30px;">
            <h2 style="margin: 0; text-transform: uppercase; font-size: 24px; font-weight: bold; letter-spacing: 1px;">${data.companyName}</h2>
            <p style="margin: 5px 0 0 0; font-size: 14px; color: #555;">Corporate Head Office, Cyber Tech Park, Sector 5</p>
          </div>
          
          <div style="display: flex; justify-content: space-between; margin-bottom: 40px; font-size: 14px;">
            <div><strong>Ref:</strong> ${data.refNo}</div>
            <div><strong>Date:</strong> ${data.issueDate}</div>
          </div>
          
          <h3 style="text-align: center; text-transform: uppercase; font-weight: bold; text-decoration: underline; margin-bottom: 30px;">RELIEVING LETTER & EXPERIENCE CERTIFICATE</h3>
          
          <p style="text-indent: 50px; text-align: justify; margin-bottom: 20px;">
            This is to certify that <strong>Mr. / Ms. ${data.employee.name}</strong> (Member ID: ${data.employee.employeeId}), was a member of <strong>${data.companyName}</strong>, serving in the department of <strong>${data.employee.department}</strong>.
          </p>
          
          <p style="text-indent: 50px; text-align: justify; margin-bottom: 20px;">
            They joined our organization on <strong>${data.joiningDate}</strong> and were relieved of their services at the close of working hours on <strong>${data.exitDate}</strong>. During their tenure of <strong>${data.duration}</strong> with us, they fulfilled their responsibilities diligently and professionally.
          </p>

          <p style="text-indent: 50px; text-align: justify; margin-bottom: 20px;">
            All necessary assets assigned to them have been successfully recovered, and their exit process has been completed. We confirm that they leave the organization in good professional standing.
          </p>
          
          <p style="text-indent: 50px; text-align: justify; margin-bottom: 40px;">
            We appreciate their valuable contributions towards the growth of our company and wish them every success in all their future professional endeavors.
          </p>
          
          <div style="margin-top: 80px; display: flex; justify-content: space-between; font-size: 14px;">
            <div>
              <p style="margin-bottom: 40px;">Sincerely,</p>
              <strong>For ${data.companyName}</strong><br>
              <span style="color: #666; font-style: italic;">Carol HR</span><br>
              <span>Authorized Signatory</span>
            </div>
            <div style="text-align: center; border: 1px dashed #aaa; padding: 10px; width: 120px; height: 120px; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #888; border-radius: 50%;">
              OFFICIAL STAMP
            </div>
          </div>
        </div>
      ` : `
        <div style="font-family: 'Times New Roman', Times, serif; padding: 40px; line-height: 1.6; max-width: 800px; margin: 0 auto; color: #000;">
          <div style="text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 30px;">
            <h2 style="margin: 0; text-transform: uppercase; font-size: 24px; font-weight: bold; letter-spacing: 1px;">${data.companyName}</h2>
            <p style="margin: 5px 0 0 0; font-size: 14px; color: #555;">Corporate Head Office, Cyber Tech Park, Sector 5</p>
          </div>
          
          <div style="display: flex; justify-content: space-between; margin-bottom: 40px; font-size: 14px;">
            <div><strong>Ref:</strong> ${data.refNo}/EXP</div>
            <div><strong>Date:</strong> ${data.issueDate}</div>
          </div>
          
          <h3 style="text-align: center; text-transform: uppercase; font-weight: bold; text-decoration: underline; margin-bottom: 30px;">TO WHOMSOEVER IT MAY CONCERN</h3>
          
          <p style="text-indent: 50px; text-align: justify; margin-bottom: 20px;">
            This is to certify that <strong>Mr. / Ms. ${data.employee.name}</strong> was associated with <strong>${data.companyName}</strong> as a full-time professional from <strong>${data.joiningDate}</strong> to <strong>${data.exitDate}</strong>.
          </p>
          
          <p style="text-indent: 50px; text-align: justify; margin-bottom: 20px;">
            During their tenure with us, they demonstrated exceptional professional acumen, absolute integrity, and dedication. They worked well in a team environment and maintained constructive relationships with colleagues and leaders alike.
          </p>

          <p style="text-indent: 50px; text-align: justify; margin-bottom: 40px;">
            Their conduct during the employment was highly satisfactory. We highly recommend them for any professional capacity matching their skills and wish them the best of luck for their career ahead.
          </p>
          
          <div style="margin-top: 80px; display: flex; justify-content: space-between; font-size: 14px;">
            <div>
              <p style="margin-bottom: 40px;">Sincerely,</p>
              <strong>For ${data.companyName}</strong><br>
              <span style="color: #666; font-style: italic;">Carol HR</span><br>
              <span>Head of Talent Management</span>
            </div>
            <div style="text-align: center; border: 1px dashed #aaa; padding: 10px; width: 120px; height: 120px; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #888; border-radius: 50%;">
              OFFICIAL SEAL
            </div>
          </div>
        </div>
      `;

      printWindow.document.write(`
        <html>
          <head>
            <title>${docType === 'acceptance' ? 'Resignation Acceptance Letter' : docType === 'relieving' ? 'Relieving Letter' : 'Experience Certificate'} - ${data.employee.name}</title>
            <style>
              body { margin: 0; background: #fff; }
              @media print {
                body { padding: 0; }
                button { display: none; }
              }
            </style>
          </head>
          <body>
            <div style="text-align: center; padding: 10px; background: #f0f4f8; border-bottom: 1px solid #d0d8e0;" class="no-print">
              <button onclick="window.print()" style="padding: 10px 20px; background: #4f46e5; color: white; border: none; border-radius: 4px; font-weight: bold; cursor: pointer; font-family: sans-serif;">Print to PDF / Save</button>
            </div>
            ${letterContent}
          </body>
        </html>
      `);
      printWindow.document.close();
    });
  };
const isRejectedExit =
  activeExit?.status === 'Rejected';

const showNormalDashboard =
  !activeExit || isRejectedExit;
  return (
    <div className={styles.dashboardWrapper}>
      {completionToast && (
        <div className={`glass ${styles.successToast}`} role="status">
          <CheckCircle2 size={18} />
          {completionToast}
        </div>
      )}
      {activeExit?.status === 'Rejected' && showRejectedPopup && (
      <div className={styles.modalOverlay}>
      <div className={styles.modalCard}>
      <h2>❌ Resignation Rejected</h2>

      <p>Your resignation request has been rejected by your Leader.</p>

      <p>
        <strong>Leader Comment:</strong><br />
        {activeExit.leaderComment || 'No comments provided'}
      </p>

      <Button
  onClick={() => {
    localStorage.setItem(
      `rejection_popup_${activeExit.id}`,
      'closed'
    );

    setShowRejectedPopup(false);
  }}
>
  Close
</Button>
      <Button
  onClick={() => navigate('/exits/new')}
  style={{ marginLeft: '0.5rem' }}
>
  Submit New Resignation
</Button>
    </div>
  </div>
)}
      <div className={`flex-col-mobile ${styles.header}`} style={{ gap: '1rem', alignItems: 'flex-start' }}>
        <div>
          <h1 className={styles.title}>My Dashboard</h1>
          <p className={styles.subtitle}>Manage your exit requests and offboarding checklist.</p>
        </div>
        {(!activeExit || activeExit?.status === 'Rejected') && (
  <Button
    onClick={() => navigate('/exits/new')}
    className="w-full-mobile"
  >
    Submit Resignation
  </Button>
)}
      </div>

      {/* ── Employee Identity Card ── */}
      <div className="glass flex-col-mobile" style={{
        padding: '1.25rem 1.5rem',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1rem',
        alignItems: 'center',
        borderLeft: '4px solid var(--primary-color)',
        marginBottom: '0.5rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
          <div style={{
            width: 44, height: 44, borderRadius: '50%',
            background: 'rgba(99,102,241,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.3rem', fontWeight: 800, color: 'var(--primary-color)',
            flexShrink: 0
          }}>
            {user.name ? user.name.charAt(0).toUpperCase() : 'E'}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1rem' }}>{user.name}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{user.designation || 'Member'}</div>
          </div>
        </div>

        {/* Employee ID */}
        <div style={{
          background: 'rgba(99,102,241,0.08)',
          border: '1px solid rgba(99,102,241,0.2)',
          borderRadius: '8px', padding: '0.5rem 1rem',
          minWidth: '150px'
        }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <IdCard size={12} style={{ color: 'var(--primary-color)' }} /> Member ID
          </div>
          <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--primary-color)', fontFamily: 'monospace' }}>
            {user.employeeId || 'N/A'}
          </div>
        </div>

        {/* Leader ID */}
        <div style={{
          background: 'rgba(245,158,11,0.08)',
          border: '1px solid rgba(245,158,11,0.2)',
          borderRadius: '8px', padding: '0.5rem 1rem',
          minWidth: '150px'
        }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.2rem' }}>
            👤 Reporting Leader ID
          </div>
          <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--warning)', fontFamily: 'monospace' }}>
            {user.leaderId || 'Unassigned'}
          </div>
        </div>

        {/* Role Badge */}
        <div style={{
          background: 'rgba(16,185,129,0.08)',
          border: '1px solid rgba(16,185,129,0.2)',
          borderRadius: '8px', padding: '0.5rem 1rem',
        }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.2rem' }}>
            🎭 Role
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--success)' }}>
            {user.role === 'Employee' ? 'Member' : user.role}
          </div>
        </div>
      </div>

      {showNormalDashboard ? (
        <div className={styles.resignationHero}>
          {/* Hero Top */}
          <div className={styles.heroTop}>
            <div className={styles.heroIconWrap}>
              <LogOut size={38} className={styles.heroIcon} />
            </div>
            <div className={styles.heroText}>
              <h2 className={styles.heroTitle}>Ready to Begin Your Exit Journey?</h2>
              <p className={styles.heroSubtitle}>
                You are currently in <strong>active standing</strong>. If you have decided to move on, submit your formal resignation to start the structured offboarding process.
              </p>
              <Button onClick={() => navigate('/exits/new')} className={styles.heroBtn}>
                <Send size={16} style={{ marginRight: '0.5rem' }} />
                Submit Your Resignation
              </Button>
            </div>
          </div>

          {/* Divider */}
          <div className={styles.heroDivider}>
            <span>What happens after you submit?</span>
          </div>

          {/* Steps */}
          <div className={styles.stepsGrid}>
            <div className={styles.stepCard}>
              <div className={styles.stepIconWrap} style={{ background: 'rgba(99,102,241,0.12)', color: '#6366f1' }}>
                <ClipboardList size={22} />
              </div>
              <div>
                <p className={styles.stepNum}>Step 1</p>
                <h4 className={styles.stepTitle}>Resignation Review</h4>
                <p className={styles.stepDesc}>Your resignation request is sent to your Team Leader for review and approval.</p>
              </div>
            </div>

            <div className={styles.stepCard}>
              <div className={styles.stepIconWrap} style={{ background: 'rgba(245,158,11,0.12)', color: '#f59e0b' }}>
                <ShieldCheck size={22} />
              </div>
              <div>
                <p className={styles.stepNum}>Step 2</p>
                <h4 className={styles.stepTitle}>Sangh Clearances</h4>
                <p className={styles.stepDesc}>IT, HR and Finance verify asset returns and knowledge transfer completion.</p>
              </div>
            </div>

            <div className={styles.stepCard}>
              <div className={styles.stepIconWrap} style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981' }}>
                <Wallet size={22} />
              </div>
              <div>
                <p className={styles.stepNum}>Step 3</p>
                <h4 className={styles.stepTitle}>F&F Settlement</h4>
                <p className={styles.stepDesc}>HR calculates your Full & Final settlement including salary, leave encashment and dues.</p>
              </div>
            </div>

            <div className={styles.stepCard}>
              <div className={styles.stepIconWrap} style={{ background: 'rgba(139,92,246,0.12)', color: '#8b5cf6' }}>
                <BadgeCheck size={22} />
              </div>
              <div>
                <p className={styles.stepNum}>Step 4</p>
                <h4 className={styles.stepTitle}>Relieving Letter</h4>
                <p className={styles.stepDesc}>Receive your official Relieving Letter and Experience Certificate upon successful exit.</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className={styles.contentStack}>

          {/* ═══ EMPLOYEE WITHDRAW RESIGNATION ═══════════════════════════════ */}
          {(activeExit.status === 'Pending' || activeExit.status === 'Approved') && activeExit.exitType !== 'Termination' && (
            <div className="glass" style={{ padding: '1.5rem', borderLeft: '3px solid var(--warning)', marginBottom: '1.5rem' }}>
              <h3 style={{ marginTop: 0, color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <RotateCcw size={18} /> Withdraw Resignation
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                If you have changed your mind, you can withdraw your resignation. This action cannot be undone.
              </p>
              <div className="flex-col-mobile" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <input 
                  type="text" 
                  placeholder="Reason for withdrawal..." 
                  value={withdrawReason} 
                  onChange={e => setWithdrawReason(e.target.value)} 
                  style={{ flex: 1, padding: '0.6rem', borderRadius: '6px', background: 'var(--bg-main)', color: 'var(--text-main)', border: '1px solid var(--border-color)', width: '100%' }}
                />
                <Button 
                  variant="danger" 
                  disabled={!withdrawReason || withdrawMutation.isPending}
                  onClick={() => withdrawMutation.mutate(withdrawReason)}
                  className="w-full-mobile"
                >
                  {withdrawMutation.isPending ? 'Processing...' : 'Withdraw'}
                </Button>
              </div>
            </div>
          )}

          {/* ═══ REVOKE RESPONSE BANNER ════════════════════════════════════ */}
          {activeExit.status === 'Revoked' && !activeExit.revokeResponse && activeExit.exitType !== 'Termination' && (
            <div className={styles.revokeBanner}>
              <div className={styles.revokeHeader}>
                <RotateCcw size={24} style={{ color: 'var(--danger)' }} />
                <h3 className={styles.revokeTitle}>Your Resignation Has Been Revoked by Your Leader</h3>
              </div>
              <div className={styles.revokeCommentBox}>
                <p style={{ margin: '0 0 0.5rem 0' }}>
                  <strong>Leader's comment:</strong> {activeExit.leaderComment || 'No comment provided.'}
                </p>
                <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                  You must choose one of the two options below. An email was already sent to your inbox.
                </p>
              </div>

              {revokeMsg ? (
                <div className={`badge ${revokeMsg.startsWith('✅') ? 'badge-success' : 'badge-warning'}`} style={{ padding: '1rem', width: '100%' }}>
                  {revokeMsg}
                </div>
              ) : (
                <>
                  <div className={styles.formGroup}>
                    <div>
                      <label className={styles.label}>Additional note to your Leader (optional)</label>
                      <textarea
                        rows={2}
                        placeholder="e.g. I still intend to leave due to personal reasons…"
                        value={revokeNote}
                        onChange={e => setRevokeNote(e.target.value)}
                        className={styles.inputField}
                      />
                    </div>
                  </div>

                  <div className={styles.revokeActions}>
                    <Button
                      onClick={() => revokeResponseMutation.mutate({ response: 'AcceptRevoke', comment: revokeNote })}
                      disabled={revokeResponseMutation.isPending}
                      style={{ background: 'var(--success)', border: 'none' }}
                    >
                      ✅ Accept Revocation — I Will Stay
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => revokeResponseMutation.mutate({ response: 'ResubmitToLeader', comment: revokeNote })}
                      disabled={revokeResponseMutation.isPending}
                    >
                      <RotateCcw size={14} style={{ marginRight: '0.4rem' }} />
                      Re-submit My Resignation
                    </Button>
                  </div>

                  <p className={styles.revokeWarning}>
                    <AlertTriangle size={14} />
                    Re-submitting will send your resignation back to the Leader as <strong>Pending</strong> and trigger a farewell notification email.
                  </p>
                </>
              )}
            </div>
          )}

          {/* Already responded to revoke */}
          {activeExit.status === 'Revoked' && activeExit.revokeResponse && activeExit.exitType !== 'Termination' && (
            <div className={`glass ${styles.cardSection}`} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {activeExit.revokeResponse === 'AcceptRevoke'
                ? <CheckCircle2 size={24} style={{ color: 'var(--success)' }} />
                : <RotateCcw size={24} style={{ color: 'var(--warning)' }} />}
              <span style={{ fontSize: '1.05rem', fontWeight: '600' }}>
                {activeExit.revokeResponse === 'AcceptRevoke'
                  ? 'You accepted the revocation. Your resignation has been withdrawn.'
                  : 'You re-submitted your resignation. Awaiting Leader review.'}
              </span>
            </div>
          )}
<div className={`glass ${styles.cardSection}`}>
          {/* Timeline */}
        <div className={styles.cardHeader}>
  <h3 className={styles.cardTitle}>Resignation Lifecycle</h3>

  <span
    className={`badge badge-${
      activeExit.status === 'Pending' ? 'warning' :
      activeExit.status === 'Approved' ? 'info' :
      activeExit.status === 'Completed' ? 'success' :
      activeExit.status === 'Revoked' ? 'warning' :
      activeExit.status === 'Rejected' ? 'danger' :
      activeExit.status === 'Withdrawn' ? 'secondary' :
      'danger'
    }`}
  >
    Status: {activeExit.status}
  </span>
</div>
            <Timeline currentStatus={activeExit.status} />
            
            <div className={styles.detailsGrid}>
              <div className={styles.detailBox}>
                <p>Proposed Last Working Day</p>
                <strong>{new Date(activeExit.lastWorkingDate).toLocaleDateString()}</strong>
              </div>
              <div className={styles.detailBox}>
                <p>Reason for leaving</p>
                <strong>{activeExit.reason}</strong>
              </div>
              {activeExit.leaderComment && (
                <div className={styles.leaderRemarks}>
                  <p style={{ color: 'var(--text-muted)', marginBottom: '0.25rem', fontSize: '0.9rem' }}>Leader's Remarks</p>
                  <strong style={{ fontSize: '1.05rem', color: 'var(--info)' }}>{activeExit.leaderComment}</strong>
                </div>
              )}
            </div>
          </div>

          <div className={styles.twoColumnGrid}>
            <div className={styles.contentStack}>
              <div className={`glass ${styles.cardSection} ${styles.exitCompletionCard}`}>
                <div className={styles.completionHeader}>
                  <div>
                    <h3 className={styles.cardTitle}>
                      <FileText size={22} /> Exit Completion Form
                    </h3>
                    <p className={styles.cardSubtitle}>
                      Complete successor assignment, knowledge transfer, handover, and asset return in one submission.
                    </p>
                  </div>
                  <span className="badge badge-info">Last working day: {new Date(activeExit.lastWorkingDate).toLocaleDateString()}</span>
                </div>
                {showExitForm || editExitForm ? (

                <form onSubmit={handleExitCompletionSubmit} className={styles.formGroup} encType="multipart/form-data">
                  <section className={styles.completionSection}>
                    <div className={styles.sectionHeading}>
                      <span className={styles.sectionNumber}>1</span>
                      <div>
                        <h4>Successor Assignment</h4>
                        <p>Select one or more employees from your sangh.</p>
                      </div>
                    </div>

                    <div>
  <button
    type="button"
    className={styles.selectSuccessorBtn}
    onClick={() => {
  console.log("OPEN MODAL");
  setShowSuccessorModal(true);
}}
  >
    {selectedSuccessors.length > 0
      ? `Selected (${selectedSuccessors.length}) Successors`
      : 'Select Successors'}
  </button>

  <div className={styles.selectedChips}>
    {selectedSuccessors.map(code => {
      const member = sameSanghMembers.find(
        m => m.employeeId === code
      );

      return (
        <span
          key={code}
          className={styles.successorChip}
        >
          {member?.name}
        </span>
      );
    })}
  </div>
</div>
                  </section>

                  <section className={styles.completionSection}>
                    <div className={styles.sectionHeading}>
                      <span className={styles.sectionNumber}>2</span>
                      <div>
                        <h4>Knowledge Transfer</h4>
                        <p>Provide the final documentation and completion status.</p>
                      </div>
                    </div>

                    <div className={styles.formRow}>
                      <div>
                        <label className={styles.label}>Upload KT Document (PDF/Word)</label>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,.jpg,.png"
                          onChange={event => setDocFile(event.target.files[0])}
                          className={styles.inputField}
                          style={{ padding: '0.4rem' }}
                        />
                      </div>
                      <div>
                        <label className={styles.label}>OR Document URL (Drive/SharePoint)</label>
                        <input
                          type="url"
                          placeholder="https://drive.google.com/..."
                          value={docUrl}
                          onChange={event => setDocUrl(event.target.value)}
                          className={styles.inputField}
                        />
                      </div>
                    </div>
                    <small className={styles.helperText}>Provide either an uploaded file or a valid URL.</small>


                    <div className={styles.formRow}>
                      <div>
                        <label className={styles.label}>KT Completion Percentage</label>
                        <div className={styles.percentageField}>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            step="1"
                            value={ktCompletionPercentage}
                            onChange={event => setKtCompletionPercentage(Number(event.target.value))}
                          />
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={ktCompletionPercentage}
                            onChange={event => setKtCompletionPercentage(Number(event.target.value))}
                            className={styles.inputField}
                            required
                          />
                          <span>%</span>
                        </div>
                      </div>
                      <div>
                        <label className={styles.label}>KT Notes</label>
                        <textarea
                          rows="3"
                          value={ktNotes}
                          onChange={event => setKtNotes(event.target.value)}
                          placeholder="Summarize completed sessions, pending context, and key handover notes."
                          className={styles.inputField}
                          required
                        />
                      </div>
                    </div>
                  </section>

                  <section className={styles.completionSection}>
                    <div className={styles.sectionHeading}>
                      <span className={styles.sectionNumber}>3</span>
                      <div>
                        <h4>KT Handover Checklist</h4>
                        <p>All checklist items must be completed before final submission.</p>
                      </div>
                    </div>

                    <div className={styles.checklistGrid}>
                      {ktTasks.length === 0 ? (
                        <p className={styles.helperText}>No checklist tasks initialized.</p>
                      ) : ktTasks.map((task, index) => (
                        <label key={task.id || `${task.description}-${index}`} className={styles.checklistOption}>
                          <input
                            type="checkbox"
                            checked={task.status === 'Completed'}
                            onChange={() => toggleKtTask(index)}
                          />
                          <span className={task.status === 'Completed' ? styles.checkboxTextCompleted : ''}>
                            {task.description}
                          </span>
                        </label>
                      ))}
                    </div>
                  </section>

                  <section className={styles.completionSection}>
                    <div className={styles.sectionHeading}>
                      <span className={styles.sectionNumber}>4</span>
                      <div>
                        <h4>Asset Return</h4>
                        <p>Confirm assigned assets and schedule return no later than your last working day.</p>
                      </div>
                    </div>

                    <div className={styles.assetTable}>
                      <div className={styles.assetTableHeader}>
                        <span>Asset Name</span>
                        <span>Asset Status</span>
                      </div>
                      {assets?.length ? assets.map(asset => (
                        <div key={asset.id} className={styles.assetTableRow}>
                          <span>
                            <strong>{asset.assetName}</strong>
                            <small>{asset.assetType || 'Company asset'}{asset.serialNumber ? ` • ${asset.serialNumber}` : ''}</small>
                          </span>
                          <span className={`badge badge-${asset.returnStatus === 'Returned' ? 'success' : 'warning'}`}>
                            {asset.returnStatus}
                          </span>
                        </div>
                      )) : (
                        <p className={styles.helperText}>No assets are currently assigned to you.</p>
                      )}
                    </div>

                    <div className={styles.formRow}>
                      <div>
                        <label className={styles.label}>Asset Return Date</label>
                        <input
                          type="date"
                          value={contact.assetReturnDate}
                          max={String(activeExit.lastWorkingDate).slice(0, 10)}
                          onChange={event => setContact({ ...contact, assetReturnDate: event.target.value })}
                          className={styles.inputField}
                          required
                        />
                        <p className={styles.helperText}>
                          Must be on or before {new Date(activeExit.lastWorkingDate).toLocaleDateString()}.
                        </p>
                      </div>
                      <div>
                        <label className={styles.label}>Return Method</label>
                        <select
                          value={contact.assetReturnMethod}
                          onChange={event => setContact({ ...contact, assetReturnMethod: event.target.value })}
                          className={styles.inputField}
                        >
                          <option value="In-Person">In-Person Dropoff</option>
                          <option value="Mail Courier">Courier Mail-In</option>
                        </select>
                      </div>
                    </div>

                    <div className={styles.formRow}>
                      <div>
                        <label className={styles.label}>Preferred Time Slot</label>
                        <select
                          value={contact.assetReturnTimeSlot}
                          onChange={event => setContact({ ...contact, assetReturnTimeSlot: event.target.value })}
                          className={styles.inputField}
                        >
                          <option value="10:00 AM - 12:00 PM">10:00 AM - 12:00 PM</option>
                          <option value="12:00 PM - 02:00 PM">12:00 PM - 02:00 PM</option>
                          <option value="02:00 PM - 04:00 PM">02:00 PM - 04:00 PM</option>
                          <option value="04:00 PM - 06:00 PM">04:00 PM - 06:00 PM</option>
                        </select>
                      </div>
                    </div>

                    <div className={styles.contactGrid}>
                      <div>
                        <label className={styles.label}>
                          <Mail size={14} /> Personal Email
                        </label>
                        <input
                          type="email"
                          value={contact.personalEmail}
                          onChange={event => setContact({ ...contact, personalEmail: event.target.value })}
                          className={styles.inputField}
                          required
                        />
                      </div>
                      <div>
                        <label className={styles.label}>
                          <Phone size={14} /> Personal Mobile
                        </label>
                        <input
                          type="tel"
                          value={contact.personalPhone}
                          onChange={event => setContact({ ...contact, personalPhone: event.target.value })}
                          className={styles.inputField}
                          required
                        />
                      </div>
                      <div className={styles.fullWidthField}>
                        <label className={styles.label}>
                          <MapPin size={14} /> Future Communication Address
                        </label>
                        <textarea
                          rows="2"
                          value={contact.communicationAddress}
                          onChange={event => setContact({ ...contact, communicationAddress: event.target.value })}
                          className={styles.inputField}
                          required
                        />
                      </div>
                    </div>
                  </section>

                  {completionError && (
                    <div className={styles.formError} role="alert">
                      <AlertTriangle size={18} />
                      {completionError}
                    </div>
                  )}

                  <div className={styles.submitBar}>
                    <div>
                      <strong>Final Submission</strong>
                      <p>All four sections will be saved together.</p>
                    </div>
                    <Button type="submit" disabled={exitCompletionMutation.isPending}>
                      {exitCompletionMutation.isPending ? 'Submitting...' : 'Submit Exit Completion'}
                    </Button>
                  </div>
                </form>
                ) : (
  <div className={styles.successCard}>
    <h3>✅ Exit Completion Submitted</h3>

    <p>
      Your exit completion details have been submitted successfully.
    </p>

    <Button
      type="button"
      onClick={() => {
        setEditExitForm(true);
        setShowExitForm(true);
      }}
    >
      Edit Submission
    </Button>
  </div>
)}
              </div>
            </div>

            {/* Sangh clearance remains a separate read-only status card. */}
            <div className={styles.contentStack}>
              <div className={`glass ${styles.cardSection}`}>
                <h3 className={styles.cardTitle}>Sangh Clearances</h3>
                <ul className={styles.list}>
                  {clearances?.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '1rem' }}>Clearance processes pending approval of resignation.</p>
                  ) : clearances?.map(clearance => (
                    <li key={clearance.id} className={styles.listItem}>
                      <div className={styles.listItemContent}>
                        <span className={styles.listItemTitle}>{clearance.department}</span>
                        <span className={styles.listItemSubtitle}>
                          {clearance.comment ? `"${clearance.comment}"` : 'Awaiting verification'}
                        </span>
                      </div>
                      <span className={`badge badge-${
                        clearance.status === 'Approved' ? 'success' : 
                        clearance.status === 'Rejected' ? 'danger' : 'warning'
                      }`}>
                        {clearance.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Read-Only F&F Settlement Summary */}
          {settlement && (
            <div className={`glass ${styles.cardSection}`}>
              <h3 className={styles.cardTitle}>Full & Final (F&F) Settlement Summary</h3>
              <p className={styles.cardSubtitle}>
                Your final financial settlement has been computed by HR. Status: <strong>{settlement.status}</strong>
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
                <div style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Base Salary Payable</span>
                  <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>₹ {settlement.baseSalary.toLocaleString()}</div>
                </div>
                <div style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Leave Encashment</span>
                  <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>₹ {settlement.leaveEncashment.toLocaleString()}</div>
                </div>
                <div style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Bonus / Allowances</span>
                  <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>₹ {settlement.bonus.toLocaleString()}</div>
                </div>
                <div style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Deductions</span>
                  <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--danger)' }}>- ₹ {settlement.deductions.toLocaleString()}</div>
                </div>
              </div>
              <div style={{ background: 'var(--bg-main)', padding: '1.5rem', borderRadius: '6px', border: '1px solid var(--info)', marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 600 }}>Net Payable Amount:</span>
                <span style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--info)' }}>₹ {settlement.netAmount.toLocaleString()}</span>
              </div>
              {settlement.remarks && (
                <div style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  <strong>HR Remarks:</strong> {settlement.remarks}
                </div>
              )}
            </div>
          )}

          {/* Acceptance Letter */}
          {(activeExit.status === 'Approved' || activeExit.status === 'Completed') && (
            <div className={`glass ${styles.cardSection}`} style={{ border: '1px solid var(--info)' }}>
              <h3 className={styles.cardTitle} style={{ color: 'var(--info)' }}>
                <CheckCircle2 size={22} style={{ display: 'inline', marginRight: '0.5rem' }} /> Resignation Accepted
              </h3>
              <p className={styles.cardSubtitle}>
                Your resignation has been formally accepted. You can download your Acceptance Letter below. Please complete your KT and sangh clearances to finalize your exit.
              </p>
              <Button onClick={() => handlePrintDocument('acceptance')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem', background: 'var(--info)' }}>
                <Download size={16} /> Download Acceptance Letter
              </Button>
            </div>
          )}

          {/* Exit Interview */}
          {activeExit.status === 'Approved' && !activeExit.exitInterviewCompleted && (
            <div className={`glass ${styles.cardSection}`}>
              <h3 className={styles.cardTitle}>
                <HelpCircle size={22} style={{ color: 'var(--primary-color)' }} /> Exit Survey & Feedback
              </h3>
              <p className={styles.cardSubtitle}>
                Your insights are highly valuable to help us improve our company culture and processes. Please share your honest feedback.
              </p>
              {surveySuccess ? (
                <div className="badge badge-success" style={{ padding: '1rem', width: '100%', justifyContent: 'center' }}>
                  {surveySuccess}
                </div>
              ) : (
                <form onSubmit={handleSurveySubmit} className={styles.formGroup}>
                  {surveyError && <p style={{ color: 'var(--danger)' }}>{surveyError}</p>}
                  
                  <div className={styles.formRow}>
                    <div>
                      <label className={styles.label}>Primary Reason for Leaving</label>
                      <select 
                        value={survey.reasonForLeaving}
                        onChange={e => setSurvey({ ...survey, reasonForLeaving: e.target.value })}
                        className={styles.inputField}
                      >
                        <option value="Career Growth / Better Opportunity">Career Growth / Better Opportunity</option>
                        <option value="Compensation / Financial">Compensation / Financial</option>
                        <option value="Work-Life Balance">Work-Life Balance</option>
                        <option value="Health or Personal Reasons">Health or Personal Reasons</option>
                        <option value="Management / Team Issues">Management / Team Issues</option>
                      </select>
                    </div>

                    <div>
                      <label className={styles.label}>Would you consider rejoining?</label>
                      <select 
                        value={survey.wouldRejoin}
                        onChange={e => setSurvey({ ...survey, wouldRejoin: e.target.value })}
                        className={styles.inputField}
                      >
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                        <option value="Maybe">Maybe</option>
                      </select>
                    </div>
                  </div>

                  <div className={styles.formRow}>
                    <div>
                      <label className={styles.label}>Rate Work Culture (1-5)</label>
                      <input 
                        type="number" 
                        min="1" 
                        max="5"
                        value={survey.workCultureRating}
                        onChange={e => setSurvey({ ...survey, workCultureRating: parseInt(e.target.value) })}
                        className={styles.inputField}
                        required
                      />
                    </div>
                    <div>
                      <label className={styles.label}>Rate Leader Support (1-5)</label>
                      <input 
                        type="number" 
                        min="1" 
                        max="5"
                        value={survey.managerSupportRating}
                        onChange={e => setSurvey({ ...survey, managerSupportRating: parseInt(e.target.value) })}
                        className={styles.inputField}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className={styles.label}>What could we have done to support you better? (Improvements)</label>
                    <textarea 
                      rows="3"
                      value={survey.improvements}
                      onChange={e => setSurvey({ ...survey, improvements: e.target.value })}
                      placeholder="Share your thoughts on culture, leadership, tech stack or salary structures..."
                      className={styles.inputField}
                    />
                  </div>

                  <label className={styles.checkboxLabel}>
                    <input 
                      type="checkbox" 
                      checked={survey.isAnonymous}
                      onChange={e => setSurvey({ ...survey, isAnonymous: e.target.checked })}
                    />
                    <span className={styles.checkboxText}>Submit survey completely anonymously (HR won't see your name)</span>
                  </label>

                  <Button type="submit" disabled={surveyMutation.isPending} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: 'fit-content' }}>
                    <Send size={16} /> Submit Feedback
                  </Button>
                </form>
              )}
            </div>
          )}

          {/* Final Document Download Center */}
          {activeExit.status === 'Completed' && (
            <div className={`glass ${styles.cardSection}`} style={{ border: '1px solid var(--secondary-color)' }}>
              <h3 className={styles.cardTitle} style={{ color: 'var(--secondary-color)' }}>
                <CheckCircle2 size={24} /> Offboarding Successfully Completed
              </h3>
              <p className={styles.cardSubtitle}>
                Your exit has been successfully finalized. You may now download your official Relieving and Experience documents below.
              </p>

              <div className={styles.downloadActions}>
                <Button onClick={() => handlePrintDocument('relieving')} variant="secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Download size={16} /> Relieving Letter
                </Button>
                <Button onClick={() => handlePrintDocument('experience')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Download size={16} /> Experience Certificate
                </Button>
              </div>
            </div>
          )}
          {showSuccessorModal && (
  <div className={styles.modalOverlay}>
    <div className={styles.modalCard}>
      <h3>Select Successors</h3>

      <input
        type="text"
        placeholder="Search employee..."
        value={successorSearch}
        onChange={(e) => setSuccessorSearch(e.target.value)}
        className={styles.inputField}
      />

      <div className={styles.modalBody}>
        {sameSanghMembers
          .filter(m => m.employeeId !== user?.employeeId)
          .filter(m =>
            m.name.toLowerCase().includes(
              successorSearch.toLowerCase()
            )
          )
          .map(member => (
            <label
              key={member.employeeId}
              className={styles.successorOption}
            >
              <input
                type="checkbox"
                checked={selectedSuccessors.includes(member.employeeId)}
                onChange={() => {
                  setSelectedSuccessors(current =>
                    current.includes(member.employeeId)
                      ? current.filter(id => id !== member.employeeId)
                      : [...current, member.employeeId]
                  );
                }}
              />

              <span>
                {member.name}
                {member.designation
                  ? ` (${member.designation})`
                  : ''}
              </span>
            </label>
          ))}
      </div>

      <Button
        type="button"
        onClick={() => setShowSuccessorModal(false)}
      >
        Done
      </Button>
    </div>
  </div>
)}
        </div>
      )}
    </div>
  );
}
