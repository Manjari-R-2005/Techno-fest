import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './WaterLeakageDashboard.css';

const MyWaterLeakageIssues = () => {
  const { user, isAuthenticated } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (isAuthenticated && user?.email) {
      fetchMyIssues();
      // Removed automatic polling to prevent intermittent server errors
    }
  }, [isAuthenticated, user]);

  const fetchMyIssues = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams({ email: user.email, category: 'Water Leakage' }).toString();
      const res = await fetch(`http://localhost:5000/api/issues/by-reporter?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(10000)
      });
      
      if (!res.ok) {
        // If server error, still try to show any cached/existing data
        if (issues.length > 0) {
          console.warn('Server error but keeping existing data');
          return;
        }
        throw new Error(`Server error: ${res.status} ${res.statusText}`);
      }
      
      const data = await res.json();
      
      if (data.error) {
        // If API error but we have existing data, keep it
        if (issues.length > 0) {
          console.warn('API error but keeping existing data');
          return;
        }
        throw new Error(data.error);
      }
      
      setIssues(Array.isArray(data) ? data : []);
      setError(null);
      setRetryCount(0);
    } catch (err) {
      console.error('Failed to fetch my issues', err);
      
      // If we have existing data, don't show error - just keep the data
      if (issues.length > 0) {
        console.warn('Fetch failed but keeping existing data visible');
        return;
      }
      
      // Only show error if we have no data to display
      let errorMessage = 'Failed to load your Water Leakage issues.';
      
      if (err.name === 'TimeoutError') {
        errorMessage = 'Request timed out. Please check your connection.';
      } else if (err.message.includes('Failed to fetch')) {
        errorMessage = 'Unable to connect to server. Please ensure the server is running.';
      } else if (err.message.includes('Server error')) {
        errorMessage = `Server error: ${err.message}`;
      } else {
        errorMessage = `Error: ${err.message}`;
      }
      
      setError(errorMessage);
      
      // Retry logic only for first-time loads
      if (retryCount < 2 && (err.name === 'TimeoutError' || err.message.includes('Failed to fetch'))) {
        setTimeout(() => {
          setRetryCount(prev => prev + 1);
          fetchMyIssues();
        }, 2000 * (retryCount + 1));
      }
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  if (!isAuthenticated) return null;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>My Water Leakage Issues</h1>
        <div className="dashboard-stats">
          <div className="stat-item">
            <span className="stat-number">{issues.length}</span>
            <span className="stat-label">Total</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{issues.filter(i => i.status === 'Pending').length}</span>
            <span className="stat-label">Pending</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{issues.filter(i => i.status === 'Solved').length}</span>
            <span className="stat-label">Solved</span>
          </div>
        </div>
      </div>

      <div className="dashboard-actions">
        <button 
          className="refresh-button" 
          onClick={() => {
            setRetryCount(0);
            fetchMyIssues();
          }}
          disabled={loading}
        >
          <i className="fas fa-sync-alt"></i> {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading your water leakage issues...</p>
          {retryCount > 0 && <p className="retry-info">Retrying... (Attempt {retryCount + 1}/3)</p>}
        </div>
      ) : error ? (
        <div className="issues-grid">
          {issues.length === 0 ? (
            <div className="no-issues">
              <i className="fas fa-inbox"></i>
              <h3>No issues yet</h3>
              <p>Your reported Water Leakage issues will appear here.</p>
            </div>
          ) : (
            issues.map(issue => (
              <div key={issue._id} className="issue-card">
                <div className="issue-header">
                  <h3 className="issue-title">{issue.title}</h3>
                  <span className="issue-status" style={{ backgroundColor: issue.status === 'Solved' ? '#27ae60' : '#e67e22' }}>
                    {issue.status}
                  </span>
                </div>
                <p className="issue-description">{issue.description}</p>
                <div className="issue-details">
                  <div className="issue-info">
                    <span><strong>Priority:</strong> {issue.priority}</span>
                    <span><strong>Location:</strong> {issue.location}</span>
                    <span><strong>Reported:</strong> {formatDate(issue.createdAt)}</span>
                  </div>
                  {issue.images && issue.images.length > 0 && (
                    <div className="issue-photos">
                      <img src={`http://localhost:5000${issue.images[0]}`} alt="Issue" className="thumbnail" onClick={() => window.open(`http://localhost:5000${issue.images[0]}`, '_blank')} />
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="issues-grid">
          {issues.length === 0 ? (
            <div className="no-issues">
              <i className="fas fa-inbox"></i>
              <h3>No issues yet</h3>
              <p>Your reported Water Leakage issues will appear here.</p>
            </div>
          ) : (
            issues.map(issue => (
              <div key={issue._id} className="issue-card">
                <div className="issue-header">
                  <h3 className="issue-title">{issue.title}</h3>
                  <span className="issue-status" style={{ backgroundColor: issue.status === 'Solved' ? '#27ae60' : '#e67e22' }}>
                    {issue.status}
                  </span>
                </div>
                <p className="issue-description">{issue.description}</p>
                <div className="issue-details">
                  <div className="issue-info">
                    <span><strong>Priority:</strong> {issue.priority}</span>
                    <span><strong>Location:</strong> {issue.location}</span>
                    <span><strong>Reported:</strong> {formatDate(issue.createdAt)}</span>
                  </div>
                  {issue.images && issue.images.length > 0 && (
                    <div className="issue-photos">
                      <img src={`http://localhost:5000${issue.images[0]}`} alt="Issue" className="thumbnail" onClick={() => window.open(`http://localhost:5000${issue.images[0]}`, '_blank')} />
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default MyWaterLeakageIssues;


