import { useQuery } from '@tanstack/react-query';
import api from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function ClearanceDashboard() {
  const { user } = useAuth();
  
  // Fetch all resignations that are 'Approved' and need clearance
  const { data: exits, isLoading } = useQuery({
    queryKey: ['clearanceExits'],
    queryFn: async () => {
      const res = await api.get('/exit-requests');
      return res.data.filter(req => req.status === 'Approved');
    }
  });

  if (!['IT', 'HR'].includes(user.role)) {
    return <div className="glass" style={{ padding: '2rem' }}>Not Authorized to view Clearances</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ marginBottom: '0.5rem' }}>Clearance Dashboard</h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage and track sangh exit clearances.</p>
      </div>

      <div className="glass" style={{ padding: '2rem' }}>
        <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-main)' }}>Pending Clearances</h3>
        {isLoading ? <p>Loading...</p> : (
          <div className="responsive-table-wrapper">
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '1rem 0.5rem', color: 'var(--text-muted)' }}>Member Name</th>
                <th style={{ padding: '1rem 0.5rem', color: 'var(--text-muted)' }}>LWD</th>
                <th style={{ padding: '1rem 0.5rem', color: 'var(--text-muted)' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {exits?.length === 0 ? (
                <tr><td colSpan="3" style={{ padding: '1rem', textAlign: 'center' }}>No pending clearances.</td></tr>
              ) : exits?.map(req => (
                <tr key={req.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '1rem 0.5rem', fontWeight: 500 }}>{req.employeeName}</td>
                  <td style={{ padding: '1rem 0.5rem' }}>{new Date(req.lastWorkingDate).toLocaleDateString()}</td>
                  <td style={{ padding: '1rem 0.5rem' }}>
                    <Link to={`/exits/${req.id}`} style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: 500 }}>
                      Manage Clearance →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>
    </div>
  );
}
