import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axiosClient';
import { Button } from '../components/ui/Button/Button';
import { useAuth } from '../context/AuthContext';

export default function AssetManagement() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [newAsset, setNewAsset] = useState({ assetName: '', assetType: 'Laptop', serialNumber: '', employeeId: '' });

  const { data: assets, isLoading } = useQuery({
    queryKey: ['assets'],
    queryFn: async () => {
      const res = await api.get('/assets');
      return res.data;
    },
    enabled: ['IT', 'HR'].includes(user.role)
  });

  const assignMutation = useMutation({
    mutationFn: async (assetData) => {
      return api.post('/assets/assign', assetData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['assets']);
      setNewAsset({ assetName: '', assetType: 'Laptop', serialNumber: '', employeeId: '' });
    }
  });

  const returnMutation = useMutation({
    mutationFn: async ({ id, remarks }) => {
      return api.put(`/assets/return/${id}`, { remarks });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['assets']);
    }
  });

  const handleAssign = (e) => {
    e.preventDefault();
    if (newAsset.assetName && newAsset.employeeId) {
      assignMutation.mutate(newAsset);
    }
  };

  if (!['IT', 'HR'].includes(user.role)) {
    return <div className="glass" style={{ padding: '2rem' }}>Not Authorized to view Assets</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ marginBottom: '0.5rem' }}>Asset Management</h1>
        <p style={{ color: 'var(--text-muted)' }}>Track, assign, and recover company assets.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        {/* Assign Asset Form */}
        <div className="glass" style={{ padding: '2rem', height: 'fit-content' }}>
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-main)' }}>Assign New Asset</h3>
          <form onSubmit={handleAssign} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <input 
              type="text" 
              placeholder="Member ID (Mongo ObjectId for now)" 
              value={newAsset.employeeId}
              onChange={e => setNewAsset({...newAsset, employeeId: e.target.value})}
              style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)' }}
              required
            />
            <input 
              type="text" 
              placeholder="Asset Name (e.g. MacBook Pro)" 
              value={newAsset.assetName}
              onChange={e => setNewAsset({...newAsset, assetName: e.target.value})}
              style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)' }}
              required
            />
            <select 
              value={newAsset.assetType}
              onChange={e => setNewAsset({...newAsset, assetType: e.target.value})}
              style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)' }}
            >
              <option value="Laptop">Laptop</option>
              <option value="ID Card">ID Card</option>
              <option value="SIM">SIM Card</option>
              <option value="Access Card">Access Card</option>
            </select>
            <input 
              type="text" 
              placeholder="Serial Number" 
              value={newAsset.serialNumber}
              onChange={e => setNewAsset({...newAsset, serialNumber: e.target.value})}
              style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)' }}
            />
            <Button type="submit" disabled={assignMutation.isLoading}>
              {assignMutation.isLoading ? 'Assigning...' : 'Assign Asset'}
            </Button>
          </form>
        </div>

        {/* Assets Table */}
        <div className="glass" style={{ padding: '2rem', overflowX: 'auto' }}>
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-main)' }}>Company Assets</h3>
          {isLoading ? <p>Loading assets...</p> : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <th style={{ padding: '1rem 0.5rem', color: 'var(--text-muted)' }}>Asset</th>
                  <th style={{ padding: '1rem 0.5rem', color: 'var(--text-muted)' }}>Type</th>
                  <th style={{ padding: '1rem 0.5rem', color: 'var(--text-muted)' }}>Member</th>
                  <th style={{ padding: '1rem 0.5rem', color: 'var(--text-muted)' }}>Status</th>
                  <th style={{ padding: '1rem 0.5rem', color: 'var(--text-muted)' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {assets?.length === 0 ? (
                  <tr><td colSpan="5" style={{ padding: '1rem', textAlign: 'center' }}>No assets tracked yet.</td></tr>
                ) : assets?.map(asset => (
                  <tr key={asset._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <div style={{ fontWeight: 500 }}>{asset.assetName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{asset.serialNumber}</div>
                    </td>
                    <td style={{ padding: '1rem 0.5rem' }}>{asset.assetType}</td>
                    <td style={{ padding: '1rem 0.5rem' }}>{asset.employeeId?.name || 'Unknown'}</td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <span style={{ 
                        padding: '0.25rem 0.75rem', 
                        borderRadius: '9999px', 
                        fontSize: '0.75rem', 
                        fontWeight: 600,
                        backgroundColor: asset.returnStatus === 'Returned' ? 'var(--success-light)' : 'var(--warning-light)',
                        color: asset.returnStatus === 'Returned' ? 'var(--success)' : 'var(--warning)'
                      }}>
                        {asset.returnStatus}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      {asset.returnStatus === 'Pending' && (
                        <Button variant="secondary" onClick={() => returnMutation.mutate({ id: asset._id, remarks: 'Returned in good condition' })}>
                          Mark Returned
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
