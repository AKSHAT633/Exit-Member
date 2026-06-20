import { useQuery } from '@tanstack/react-query';
import api from '../api/axiosClient';
import { useNavigate } from 'react-router-dom';

export default function ExitRequestList() {
  const navigate = useNavigate();
  const { data: exits, isLoading } = useQuery({
    queryKey: ['allExitsList'],
    queryFn: async () => {
      const res = await api.get('/exit-requests');
      return res.data;
    }
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <h1>All Exit Requests</h1>
      
      <div className="glass" style={{ padding: '2rem', overflowX: 'auto' }}>
        {isLoading ? (
          <p>Loading...</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '0.75rem 0' }}>ID</th>
                <th style={{ padding: '0.75rem 0' }}>Member Name</th>
                <th style={{ padding: '0.75rem 0' }}>Leader</th>
                <th style={{ padding: '0.75rem 0' }}>Status</th>
                <th style={{ padding: '0.75rem 0' }}>Last Working Date</th>
                <th style={{ padding: '0.75rem 0' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {exits?.map(req => (
                <tr key={req.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '0.75rem 0', color: 'var(--text-muted)' }}>{req.id}</td>
                  <td style={{ padding: '0.75rem 0', fontWeight: 500 }}>{req.employeeName}</td>
                  <td style={{ padding: '0.75rem 0' }}>{req.leaderName}</td>
                  <td style={{ padding: '0.75rem 0' }}>
                    <span style={{ 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: 'var(--radius-sm)', 
                      fontSize: '0.75rem',
                      backgroundColor: req.status === 'Pending' ? 'var(--warning-light)' : 
                                       req.status === 'Approved' ? 'var(--info-light)' : 
                                       req.status === 'Completed' ? 'var(--success-light)' : 'var(--danger-light)',
                      color: req.status === 'Pending' ? 'var(--warning)' : 
                             req.status === 'Approved' ? 'var(--info)' : 
                             req.status === 'Completed' ? 'var(--success)' : 'var(--danger)'
                    }}>
                      {req.status}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem 0' }}>{req.lastWorkingDate ? new Date(req.lastWorkingDate).toLocaleDateString() : 'N/A'}</td>
                  <td style={{ padding: '0.75rem 0' }}>
                    <button 
                      onClick={() => navigate(`/exits/${req.id}`)}
                      style={{ 
                        background: 'none', border: 'none', color: 'var(--primary-color)', 
                        cursor: 'pointer', fontSize: '0.875rem' 
                      }}>
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
