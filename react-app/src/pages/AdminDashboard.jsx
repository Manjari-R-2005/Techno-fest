import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './AdminDashboard.css';

const statusOptions = ['Open', 'In Progress', 'Resolved', 'Closed'];

const AdminDashboard = () => {
  const { user, isAuthenticated, loading } = useAuth();
  const [issues, setIssues] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && (!isAuthenticated || user?.role !== 'admin')) {
      navigate('/');
    }
  }, [isAuthenticated, user, loading, navigate]);

  useEffect(() => {
    fetchAllIssues();
  }, []);

  const fetchAllIssues = async (isRetry = false) => {
    try {
      if (!isRetry) {
        setFetching(true);
        setError(null);
      }
      
      const response = await fetch('http://localhost:5000/api/issues/all', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(10000)
      });
      
      if (!response.ok) {
        throw new Error(`Server error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      setIssues(Array.isArray(data) ? data : []);
      setError(null);
      setRetryCount(0);
    } catch (err) {
      console.error('Failed to fetch issues:', err);
      
      let errorMessage = 'Failed to fetch issues.';
      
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
      
      // Retry logic for network errors
      if (retryCount < 2 && (err.name === 'TimeoutError' || err.message.includes('Failed to fetch'))) {
        setTimeout(() => {
          setRetryCount(prev => prev + 1);
          fetchAllIssues(true);
        }, 2000 * (retryCount + 1));
      }
    } finally {
      setFetching(false);
    }
  };

  const handleStatusChange = async (issueId, newStatus) => {
    try {
      const response = await fetch(`http://localhost:5000/api/issues/${issueId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (response.ok) {
        fetchAllIssues();
      } else {
        setError('Failed to update status');
      }
    } catch (err) {
      setError('Failed to update status');
    }
  };

  if (loading || fetching) {
    return (
      <div className="view-issues-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading admin dashboard...</p>
          {retryCount > 0 && <p className="retry-info">Retrying... (Attempt {retryCount + 1}/3)</p>}
        </div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="view-issues-page">
      <section className="issues-hero">
        <div className="issues-hero-content">
          <h1>Admin Dashboard</h1>
          <p>Manage all reported issues and update their status</p>
        </div>
      </section>
      <section className="issues-grid-section">
        <div className="container">
          <h2>All Issues ({issues.length})</h2>
          {error && (
            <div className="error-message">
              <div className="error-content">
                <i className="fas fa-exclamation-triangle"></i>
                <span>{error}</span>
                <button 
                  className="retry-button" 
                  onClick={() => {
                    setRetryCount(0);
                    fetchAllIssues();
                  }}
                >
                  <i className="fas fa-redo"></i> Try Again
                </button>
              </div>
            </div>
          )}
          <div className="admin-table-wrapper">
            <table className="admin-issues-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Reported On</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {issues.map(issue => (
                  <tr key={issue._id}>
                    <td>{issue._id}</td>
                    <td>{issue.title}</td>
                    <td>{issue.category}</td>
                    <td>{issue.status}</td>
                    <td>{issue.priority}</td>
                    <td>{new Date(issue.createdAt).toLocaleDateString()}</td>
                    <td>
                      <select
                        value={issue.status}
                        onChange={e => handleStatusChange(issue._id, e.target.value)}
                        className="admin-status-select"
                      >
                        {statusOptions.map(status => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard; 