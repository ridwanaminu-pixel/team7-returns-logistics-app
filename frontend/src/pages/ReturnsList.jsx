import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const ReturnsList = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/returns').then(({ data }) => setReturns(data.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const statusColor = { Pending: '#f59e0b', Approved: '#3b82f6', 'In Transit': '#8b5cf6', Received: '#06b6d4', Refunded: '#10b981', Rejected: '#ef4444' };

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <nav style={{ background: '#1a1a2e', color: '#fff', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: '700', fontSize: '1.2rem' }}>📋 My Returns</span>
        <div>
          <Link to="/dashboard" style={{ color: '#94a3b8', marginRight: '1rem', textDecoration: 'none' }}>Dashboard</Link>
          <button onClick={() => { logout(); navigate('/login'); }} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '0.4rem 1rem', borderRadius: '6px', cursor: 'pointer' }}>Logout</button>
        </div>
      </nav>
      <div style={{ padding: '2rem' }}>
        <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#1a1a2e', color: '#fff' }}>
                {['Return ID', 'Order ID', 'Reason', 'Status', 'Date', 'Action'].map(h => (
                  <th key={h} style={{ padding: '1rem', textAlign: 'left', fontSize: '0.85rem' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" style={{ padding: '2rem', textAlign: 'center' }}>Loading...</td></tr>
              ) : returns.length === 0 ? (
                <tr><td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>No returns found.</td></tr>
              ) : returns.map((r, i) => (
                <tr key={r._id} style={{ background: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                  <td style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: '600' }}>{r.returnId}</td>
                  <td style={{ padding: '1rem', fontSize: '0.85rem' }}>{r.orderId}</td>
                  <td style={{ padding: '1rem', fontSize: '0.85rem' }}>{r.reason}</td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{ background: statusColor[r.status] || '#999', color: '#fff', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600' }}>{r.status}</span>
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.85rem' }}>{new Date(r.dateInitiated).toLocaleDateString()}</td>
                  <td style={{ padding: '1rem' }}>
                    <Link to={`/tracking/${r._id}`} style={{ color: '#2563eb', fontSize: '0.85rem' }}>Track →</Link>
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

export default ReturnsList;