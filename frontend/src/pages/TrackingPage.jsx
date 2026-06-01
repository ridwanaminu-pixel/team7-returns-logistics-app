import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const TrackingPage = () => {
  const { returnId } = useParams();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tracking, setTracking] = useState(null);
  const [returnData, setReturnData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [returnRes, trackingRes] = await Promise.allSettled([
          API.get(`/returns/${returnId}`),
          API.get(`/tracking/${returnId}`),
        ]);
        if (returnRes.status === 'fulfilled') setReturnData(returnRes.value.data.data);
        if (trackingRes.status === 'fulfilled') setTracking(trackingRes.value.data.data);
      } catch (err) {
        setError('Failed to load tracking data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [returnId]);

  const statusSteps = ['Pending', 'Approved', 'In Transit', 'Received', 'Refunded'];
  const currentStep = returnData ? statusSteps.indexOf(returnData.status) : 0;
  const statusColor = { Pending: '#f59e0b', Approved: '#3b82f6', 'In Transit': '#8b5cf6', Received: '#06b6d4', Refunded: '#10b981', Rejected: '#ef4444' };

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <nav style={{ background: '#1a1a2e', color: '#fff', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: '700', fontSize: '1.2rem' }}>📍 Shipment Tracking</span>
        <div>
          <button onClick={() => navigate(-1)} style={{ background: '#334155', color: '#fff', border: 'none', padding: '0.4rem 1rem', borderRadius: '6px', cursor: 'pointer', marginRight: '0.5rem' }}>← Back</button>
          <button onClick={() => { logout(); navigate('/login'); }} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '0.4rem 1rem', borderRadius: '6px', cursor: 'pointer' }}>Logout</button>
        </div>
      </nav>
      <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
        {loading ? <div style={{ textAlign: 'center', padding: '3rem' }}>Loading tracking info...</div>
          : error ? <div style={{ textAlign: 'center', color: '#ef4444', padding: '3rem' }}>{error}</div>
          : (
            <>
              {/* Return Summary */}
              {returnData && (
                <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem', boxShadow: '0 2px 10px rgba(0,0,0,0.08)' }}>
                  <h3 style={{ marginBottom: '1rem', color: '#1a1a2e' }}>Return Summary</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    {[
                      ['Return ID', returnData.returnId],
                      ['Order ID', returnData.orderId],
                      ['Reason', returnData.reason],
                      ['Status', returnData.status],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <p style={{ color: '#666', fontSize: '0.8rem', margin: 0 }}>{label}</p>
                        <p style={{ fontWeight: '600', margin: '0.2rem 0 0', color: label === 'Status' ? (statusColor[value] || '#333') : '#1a1a2e' }}>{value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Progress Stepper */}
              {returnData && returnData.status !== 'Rejected' && (
                <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem', boxShadow: '0 2px 10px rgba(0,0,0,0.08)' }}>
                  <h3 style={{ marginBottom: '1.5rem', color: '#1a1a2e' }}>Return Progress</h3>
                  <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: '20px', left: '10%', right: '10%', height: '3px', background: '#e2e8f0', zIndex: 0 }} />
                    {statusSteps.map((step, i) => (
                      <div key={step} style={{ textAlign: 'center', flex: 1, position: 'relative', zIndex: 1 }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: i <= currentStep ? '#2563eb' : '#e2e8f0', color: i <= currentStep ? '#fff' : '#999', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', fontWeight: '700', fontSize: '0.85rem' }}>
                          {i < currentStep ? '✓' : i + 1}
                        </div>
                        <p style={{ fontSize: '0.72rem', marginTop: '0.5rem', color: i <= currentStep ? '#2563eb' : '#999', fontWeight: i === currentStep ? '700' : '400' }}>{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Shipment Tracking Details */}
              {tracking ? (
                <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 2px 10px rgba(0,0,0,0.08)' }}>
                  <h3 style={{ marginBottom: '1rem', color: '#1a1a2e' }}>Shipment Details</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                    {[
                      ['Tracking ID', tracking.trackingId],
                      ['Carrier', tracking.carrier],
                      ['Current Location', tracking.currentLocation],
                      ['Status', tracking.status],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <p style={{ color: '#666', fontSize: '0.8rem', margin: 0 }}>{label}</p>
                        <p style={{ fontWeight: '600', margin: '0.2rem 0 0' }}>{value}</p>
                      </div>
                    ))}
                  </div>
                  <h4 style={{ color: '#1a1a2e', marginBottom: '1rem' }}>Transit History</h4>
                  {tracking.transitLogs?.map((log, i) => (
                    <div key={i} style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem', padding: '0.75rem', background: '#f8fafc', borderRadius: '8px', borderLeft: '3px solid #2563eb' }}>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontWeight: '600', margin: 0, fontSize: '0.9rem' }}>{log.status}</p>
                        <p style={{ color: '#666', margin: '0.2rem 0 0', fontSize: '0.8rem' }}>{log.location} • {new Date(log.timestamp).toLocaleString()}</p>
                        {log.notes && <p style={{ color: '#888', margin: '0.2rem 0 0', fontSize: '0.8rem' }}>{log.notes}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ background: '#fff', borderRadius: '12px', padding: '2rem', textAlign: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.08)' }}>
                  <p style={{ color: '#666' }}>No shipment tracking available yet. Tracking will appear once your return is approved and shipped.</p>
                </div>
              )}
            </>
          )}
      </div>
    </div>
  );
};

export default TrackingPage;