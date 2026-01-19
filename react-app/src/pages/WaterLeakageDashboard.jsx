import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './WaterLeakageDashboard.css';

const WaterLeakageDashboard = () => {
  const { user, token } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [processingIssues, setProcessingIssues] = useState(new Set());

  // Check if user is Water Leakage department head
  const isWaterLeakageHead = (
    (user?.role === 'departmentHead' && user?.departmentHead?.category === 'Water Leakage') ||
    (user?.email?.toLowerCase() === 'manjari.raveendran@gmail.com')
  );

  useEffect(() => {
    if (isWaterLeakageHead) {
      fetchWaterLeakageIssues();
      // Removed automatic polling to prevent intermittent server errors
    }
  }, [isWaterLeakageHead]);

  const fetchWaterLeakageIssues = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('http://localhost:5000/api/issues/search?category=Water%20Leakage', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(10000)
      });
      
      if (!response.ok) {
        // If server error, still try to show any cached/existing data
        if (issues.length > 0) {
          console.warn('Server error but keeping existing data');
          return;
        }
        throw new Error(`Server error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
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
      console.error('Error fetching issues:', err);
      
      // If we have existing data, don't show error - just keep the data
      if (issues.length > 0) {
        console.warn('Fetch failed but keeping existing data visible');
        return;
      }
      
      // Only show error if we have no data to display
      let errorMessage = 'Failed to fetch Water Leakage issues.';
      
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
          fetchWaterLeakageIssues();
        }, 2000 * (retryCount + 1));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleIssueClick = (issue) => {
    setSelectedIssue(issue);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedIssue(null);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return '#e74c3c';
      case 'In Progress':
        return '#f39c12';
      case 'Resolved':
        return '#27ae60';
      default:
        return '#95a5a6';
    }
  };

  const markAsSolved = async (issueId) => {
    // Prevent duplicate requests for the same issue
    if (processingIssues.has(issueId)) {
      console.log('Request already in progress for issue:', issueId);
      return;
    }

    try {
      // Add issue to processing set to prevent duplicates
      setProcessingIssues(prev => new Set(prev).add(issueId));
      setSaving(true);
      setError(null);
      
      console.log('Attempting to mark issue as solved:', issueId);
      
      // Create abort controller for request timeout
      const abortController = new AbortController();
      const timeoutId = setTimeout(() => abortController.abort(), 15000); // 15 second timeout
      
      const response = await fetch(`http://localhost:5000/api/issues/${issueId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ status: 'Resolved' }),
        signal: abortController.signal
      });
      
      clearTimeout(timeoutId);
      console.log('Response status:', response.status);
      
      if (response.ok) {
        const updatedIssue = await response.json();
        console.log('Issue successfully marked as resolved:', updatedIssue);
        
        // Update the issues list locally first for immediate feedback
        setIssues(prevIssues => 
          prevIssues.map(issue => 
            issue._id === issueId 
              ? { ...issue, status: 'Resolved', updatedAt: new Date() }
              : issue
          )
        );
        
        // Update the selected issue if it's the one we just updated
        if (selectedIssue && selectedIssue._id === issueId) {
          setSelectedIssue({ ...selectedIssue, status: 'Resolved', updatedAt: new Date() });
        }
        
        // Close modal after successful update
        setTimeout(() => {
          closeModal();
        }, 1000);
        
        // Refresh the issues list in background
        setTimeout(() => {
          fetchWaterLeakageIssues();
        }, 1500);
        
        console.log('Issue successfully finished!');
      } else {
        let errorData;
        try {
          errorData = await response.json();
        } catch (parseError) {
          errorData = { error: `HTTP ${response.status}: ${response.statusText}` };
        }
        
        console.error('Failed to update status:', response.status, response.statusText, errorData);
        const errorMessage = errorData.error || `Server error: ${response.status} ${response.statusText}`;
        setError(`Failed to mark issue as solved: ${errorMessage}`);
        
        // Show alert for immediate user feedback
        alert(`Failed to mark issue as solved: ${errorMessage}`);
      }
    } catch (err) {
      console.error('Failed to update status:', err);
      
      let errorMessage;
      if (err.name === 'AbortError') {
        errorMessage = 'Request timed out. Please try again.';
      } else if (err.name === 'TypeError' && err.message.includes('fetch')) {
        errorMessage = 'Unable to connect to server. Please check if the server is running.';
      } else {
        errorMessage = err.message;
      }
      
      setError(`Failed to mark issue as solved: ${errorMessage}`);
      
      // Show alert for immediate user feedback
      alert(`Failed to mark issue as solved: ${errorMessage}`);
    } finally {
      // Remove issue from processing set
      setProcessingIssues(prev => {
        const newSet = new Set(prev);
        newSet.delete(issueId);
        return newSet;
      });
      setSaving(false);
    }
  };

  if (!isWaterLeakageHead) {
    return (
      <div className="dashboard-container">
        <div className="access-denied">
          <h2>Access Denied</h2>
          <p>You don't have permission to access this dashboard.</p>
          <p>Only Water Leakage department heads can view this page.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading Water Leakage issues...</p>
          {retryCount > 0 && <p className="retry-info">Retrying... (Attempt {retryCount + 1}/3)</p>}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-container">
        <div className="error">
          <div className="error-content">
            <i className="fas fa-exclamation-triangle"></i>
            <h3>Unable to Load Issues</h3>
            <p>{error}</p>
            <button 
              className="retry-button" 
              onClick={() => {
                setRetryCount(0);
                fetchWaterLeakageIssues();
              }}
            >
              <i className="fas fa-redo"></i> Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Water Leakage Issues Dashboard</h1>
        <div className="dashboard-stats">
          <div className="stat-item">
            <span className="stat-number">{issues.length}</span>
            <span className="stat-label">Total Issues</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">
              {issues.filter(issue => issue.status === 'Pending').length}
            </span>
            <span className="stat-label">Pending</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">
              {issues.filter(issue => issue.status === 'Resolved').length}
            </span>
            <span className="stat-label">Resolved</span>
          </div>
        </div>
      </div>

      <div className="dashboard-actions">
        <button 
          className="refresh-button" 
          onClick={() => {
            setRetryCount(0);
            fetchWaterLeakageIssues();
          }}
          disabled={loading}
        >
          <i className="fas fa-sync-alt"></i> {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && issues.length === 0 ? (
        <div className="error">
          <div className="error-content">
            <i className="fas fa-exclamation-triangle"></i>
            <h3>Unable to Load Issues</h3>
            <p>{error}</p>
            <button 
              className="retry-button" 
              onClick={() => {
                setRetryCount(0);
                fetchWaterLeakageIssues();
              }}
            >
              <i className="fas fa-redo"></i> Try Again
            </button>
          </div>
        </div>
      ) : (
        <div className="issues-grid">
          {issues.length === 0 ? (
            <div className="no-issues">
              <i className="fas fa-check-circle"></i>
              <h3>No Water Leakage Issues</h3>
              <p>All caught up! No issues reported in this category.</p>
            </div>
          ) : (
            issues.map((issue) => (
            <div 
              key={issue._id} 
              className="issue-card"
              onClick={() => handleIssueClick(issue)}
            >
              <div className="issue-header">
                <h3 className="issue-title">{issue.title}</h3>
                <span 
                  className="issue-status"
                  style={{ backgroundColor: getStatusColor(issue.status) }}
                >
                  {issue.status}
                </span>
              </div>
              
              <p className="issue-description">
                {issue.description.length > 100 
                  ? `${issue.description.substring(0, 100)}...` 
                  : issue.description
                }
              </p>
              
              <div className="issue-details">
                <div className="issue-info">
                  <span><strong>Reporter:</strong> {issue.contactName}</span>
                  <span><strong>Email:</strong> {issue.contactEmail}</span>
                  <span><strong>Phone:</strong> {issue.contactPhone}</span>
                  <span><strong>Location:</strong> {issue.location}</span>
                  <span><strong>Priority:</strong> {issue.priority}</span>
                </div>
                
                <div className="issue-meta">
                  <span className="issue-date">
                    {formatDate(issue.createdAt)}
                  </span>
                  {issue.images && issue.images.length > 0 && (
                    <div className="issue-photos">
                      <i className="fas fa-camera"></i>
                      <span>{issue.images.length} photo(s)</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            ))
          )}
        </div>
      )}

      {/* Issue Detail Modal */}
      {showModal && selectedIssue && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedIssue.title}</h2>
              <button className="close-btn" onClick={closeModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <div className="modal-body">
              <div className="issue-full-details">
                <div className="detail-section">
                  <h3>Description</h3>
                  <p>{selectedIssue.description}</p>
                </div>
                
                <div className="detail-section">
                  <h3>Reporter Information</h3>
                  <div className="reporter-info">
                    <p><strong>Name:</strong> {selectedIssue.contactName}</p>
                    <p><strong>Email:</strong> {selectedIssue.contactEmail}</p>
                    <p><strong>Phone:</strong> {selectedIssue.contactPhone}</p>
                    <p><strong>Address:</strong> {selectedIssue.address}</p>
                    {selectedIssue.landmark && (
                      <p><strong>Landmark:</strong> {selectedIssue.landmark}</p>
                    )}
                  </div>
                </div>
                
                <div className="detail-section">
                  <h3>Issue Details</h3>
                  <div className="issue-details-grid">
                    <div className="detail-item">
                      <strong>Status:</strong>
                      <span className={`status-badge ${selectedIssue.status.toLowerCase()}`}>
                        {selectedIssue.status}
                      </span>
                    </div>
                    <div className="detail-item">
                      <strong>Priority:</strong> {selectedIssue.priority}
                    </div>
                    <div className="detail-item">
                      <strong>Location:</strong> {selectedIssue.location}
                    </div>
                    <div className="detail-item">
                      <strong>Reported:</strong> {formatDate(selectedIssue.createdAt)}
                    </div>
                  </div>
                </div>
                
                {selectedIssue.images && selectedIssue.images.length > 0 && (
                  <div className="detail-section">
                    <h3>Attached Photos</h3>
                    <div className="photo-gallery">
                      {selectedIssue.images.map((image, index) => (
                        <div key={index} className="photo-item">
                          <img 
                            src={`http://localhost:5000${image}`} 
                            alt={`Issue photo ${index + 1}`}
                            onClick={() => window.open(`http://localhost:5000${image}`, '_blank')}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeModal}>
                Close
              </button>
              {selectedIssue.status !== 'Resolved' && (
                <button 
                  className="btn btn-primary" 
                  onClick={() => markAsSolved(selectedIssue._id)} 
                  disabled={saving || processingIssues.has(selectedIssue._id)}
                >
                  {processingIssues.has(selectedIssue._id) ? 'Processing...' : saving ? 'Saving...' : 'Finish'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WaterLeakageDashboard;
