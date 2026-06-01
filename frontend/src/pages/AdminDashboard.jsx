import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [returns, setReturns] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState('');

  const statusColor = { Pending: '#f59e0b', Approved: '#3b82f6', 'In Transit': '#8b5cf6', Received: '#06b6d4', Refunded: '#10b981', Rejected: '#ef4444' };
  const nextStatus = { Pending: ['Approved', 'Rejected'], Approved: ['In Transit'], 'In Transit': ['Received'], Received: ['Refunded'] };

  useEffect(() => {
    Promise.all([
      API.get('/returns'),
      API.get('/reports/summary'),
    ]).then(([returnsRes, statsRes]) => {
      setReturns(returnsRes.data.data);
      setStats(statsRes.data.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id, status) => {
    setUpdating(id);
    try {
      await API.patch(`/returns/${id}/status`, { status });
      setReturns(prev => prev.map(r => r._id === id ? { ...r, status } : r));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setUpdating('');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <nav style={{ background: '#1a1a2e', color: '#fff', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: '700', fontSize: '1.2rem' }}>🛡️ Admin Dashboard</span>
        <div>
          <span style={{ color: '#94a3b8', marginRight: '1rem' }}>{user?.name}</span>
          <button onClick={() => { logout(); navigate('/login'); }} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '0.4rem 1rem', borderRadius: '6px', cursor: 'pointer' }}>Logout</button>
        </div>
      </nav>
      <div style={{ padding: '2rem' }}>
        {/* Stats Cards */}
        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
            {[
              { label: 'Total Returns', value: stats.totalReturns, color: '#2563eb' },
              { label: 'Total Customers', value: stats.totalUsers, color: '#7c3aed' },
              { label: 'Total Refunded', value: `₦${stats.totalRefunded?.toLocaleString()}`, color: '#059669' },
              { label: 'Pending', value: stats.returnsByStatus?.find(s => s._id === 'Pending')?.count || 0, color: '#d97706' },
            ].map(s => (
              <div key={s.label} style={{ background: '#fff', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)', borderTop: `4px solid ${s.color}` }}>
                <p style={{ color: '#666', fontSize: '0.85rem', marginBottom: '0.5rem' }}>{s.label}</p>
                <p style={{ fontSize: '1.75rem', fontWeight: '700', color: s.color }}>{s.value}</p>
              </div>
            ))}
          </div>
        )}
        {/* Returns Table */}
        <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: 0 }}>All Returns</h3>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                {['Return ID', 'Customer', 'Order', 'Reason', 'Status', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.8rem', color: '#666', fontWeight: '600', borderBottom: '1px solid #e2e8f0' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" style={{ padding: '2rem', textAlign: 'center' }}>Loading...</td></tr>
              ) : returns.map(r => (
                <tr key={r._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem', fontWeight: '600' }}>{r.returnId}</td>
                  <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem' }}>{r.customerId?.name || 'N/A'}</td>
                  <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem' }}>{r.orderId}</td>
                  <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem' }}>{r.reason}</td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <span style={{ background: statusColor[r.status] || '#999', color: '#fff', padding: '0.2rem 0.6rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600' }}>{r.status}</span>
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    {(nextStatus[r.status] || []).map(s => (
                      <button key={s} onClick={() => updateStatus(r._id, s)}
                        disabled={updating === r._id}
                        style={{ marginRight: '0.4rem', padding: '0.3rem 0.75rem', background: statusColor[s], color: '#fff', border: 'none', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer' }}>
                        → {s}
                      </button>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;