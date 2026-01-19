import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './WaterLeakageDashboard.css';

const MyIssues = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [fromReport, setFromReport] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    console.log('MyIssues useEffect triggered:', { 
      isAuthenticated, 
      userEmail: user?.email, 
      userLoaded: !!user, 
      authLoading 
    });
    
    // Wait for auth to finish loading and ensure user data is available
    if (!authLoading && isAuthenticated && user?.email) {
      console.log('Auth loaded, user authenticated, proceeding to fetch issues');
      
      // Check if we're coming from report page
      const urlParams = new URLSearchParams(window.location.search);
      const fromReport = urlParams.get('from') === 'report';
      
      if (fromReport) {
        // Add delay when coming from report to allow server processing
        setTimeout(() => {
          fetchMyIssues();
        }, 2000);
        
        // Clean up URL parameter
        window.history.replaceState({}, document.title, window.location.pathname);
      } else {
        // Load issues immediately for all users
        fetchMyIssues();
      }
    } else if (!authLoading && !isAuthenticated) {
      console.log('Auth loaded but user not authenticated');
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, user]);

  const fetchMyIssues = async () => {
    if (!user?.email) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      // Check if user is a department head
      const isDepartmentHead = (user?.role === 'departmentHead' && user?.departmentHead?.category) || 
                               (user?.email?.toLowerCase() === 'manjari.raveendran@gmail.com');
      
      let apiUrl;
      if (isDepartmentHead) {
        // For department heads, fetch issues by category
        let category;
        if (user?.email?.toLowerCase() === 'manjari.raveendran@gmail.com') {
          category = 'Water Leakage';
        } else {
          category = user.departmentHead?.category;
        }
        const encodedCategory = encodeURIComponent(category);
        apiUrl = `http://localhost:5000/api/issues/search?category=${encodedCategory}`;
        console.log(`Fetching issues for department head - Category: ${category}, URL: ${apiUrl}`);
      } else {
        // For regular users, fetch issues by reporter email
        const params = new URLSearchParams({ email: user.email }).toString();
        apiUrl = `http://localhost:5000/api/issues/by-reporter?${params}`;
        console.log(`Fetching issues for regular user - Email: ${user.email}, URL: ${apiUrl}`);
      }
      
      // Create AbortController for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`Server error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      console.log(`API Response data:`, data);
      console.log(`Data is array:`, Array.isArray(data));
      console.log(`Data length:`, data?.length);
      
      setIssues(Array.isArray(data) ? data : []);
      setError(null);
      setRetryCount(0);
    } catch (err) {
      console.log('Failed to fetch my issues', err);
      console.log('API URL:', apiUrl);
      console.log('User email:', user?.email);
      console.log('Retry count:', retryCount);
      
      // If coming from report page, suppress errors and retry silently
      if (fromReport && retryCount < 5) {
        setTimeout(() => {
          setRetryCount(prev => prev + 1);
          fetchMyIssues();
        }, 3000);
        return; // Don't show error, just keep loading
      }
      
      // If from report and all retries failed, show empty state instead of error
      if (fromReport) {
        setIssues([]);
        setError(null);
        return;
      }
      
      // If user is manjari.raveendran@gmail.com (Water Leakage head), retry immediately without delay
      if (user?.email?.toLowerCase() === 'manjari.raveendran@gmail.com' && retryCount < 5) {
        console.log(`Water Leakage head retry attempt ${retryCount + 1}`);
        setTimeout(() => {
          setRetryCount(prev => prev + 1);
          fetchMyIssues();
        }, 500); // Very short delay
        return; // Don't show error, just keep loading
      }
      
      // Only show error if we have no data to display and not from report
      let errorMessage = 'Failed to load your issues.';
      
      if (err.name === 'AbortError') {
        errorMessage = 'Request timed out. Please check your connection.';
      } else if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
        errorMessage = 'Unable to connect to server. Please ensure the server is running.';
      } else if (err.message.includes('Server error')) {
        errorMessage = `Server error: ${err.message}`;
      } else {
        errorMessage = `Error: ${err.message}`;
      }
      
      setError(errorMessage);
      
      // Regular retry logic for non-report scenarios
      if (!fromReport && retryCount < 1 && (err.name === 'AbortError' || err.message.includes('Failed to fetch'))) {
        setTimeout(() => {
          setRetryCount(prev => prev + 1);
          fetchMyIssues();
        }, 1000);
      }
    } finally {
      // Don't set loading to false if coming from report and still retrying
      // Also don't set loading to false if manjari.raveendran@gmail.com is still retrying
      const isWaterLeakageHead = user?.email?.toLowerCase() === 'manjari.raveendran@gmail.com';
      if (!(fromReport && retryCount < 3 && error) && !(isWaterLeakageHead && retryCount < 3 && error)) {
        setLoading(false);
      }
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

  const markAsSolved = async (issueId) => {
    try {
      setSaving(true);
      setError(null);
      
      console.log('Attempting to mark issue as solved:', issueId);
      
      const response = await fetch(`http://localhost:5000/api/issues/${issueId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ status: 'Resolved' })
      });
      
      console.log('Response status:', response.status);

      if (response.ok) {
        const updatedIssue = await response.json();
        console.log('Issue successfully marked as resolved:', updatedIssue);
        
        // Update the issue in the local state
        setIssues(prevIssues => 
          prevIssues.map(issue => 
            issue._id === issueId 
              ? { ...issue, status: 'Resolved', updatedAt: new Date() }
              : issue
          )
        );
        
        // Update selected issue if it's the same one
        if (selectedIssue?._id === issueId) {
          setSelectedIssue(prev => ({ ...prev, status: 'Resolved', updatedAt: new Date() }));
        }
        
        // Close modal after successful update
        setTimeout(() => {
          closeModal();
        }, 1000);
        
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
        alert(`Failed to mark issue as solved: ${errorMessage}`);
      }
    } catch (error) {
      console.error('Error updating issue:', error);
      const errorMessage = error.name === 'TypeError' && error.message.includes('fetch') 
        ? 'Unable to connect to server. Please check if the server is running.'
        : error.message;
      
      setError(`Failed to mark issue as solved: ${errorMessage}`);
      alert(`Failed to mark issue as solved: ${errorMessage}`);
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Pothole': return '🕳️';
      case 'Garbage': return '🗑️';
      case 'Streetlight': return '💡';
      case 'Water Leakage': return '💧';
      case 'Road Damage': return '🛣️';
      case 'Drainage': return '🌊';
      case 'Traffic Signal': return '🚦';
      case 'Public Safety': return '🛡️';
      default: return '📌';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return '#e74c3c';
      case 'Open':
        return '#e74c3c';
      case 'In Progress':
        return '#f39c12';
      case 'Solved':
        return '#27ae60';
      case 'Resolved':
        return '#27ae60';
      case 'Closed':
        return '#95a5a6';
      default:
        return '#95a5a6';
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>{user?.role === 'departmentHead' ? `${user.departmentHead?.category || 'Department'} Issues Dashboard` : user?.email?.toLowerCase() === 'manjari.raveendran@gmail.com' ? 'Water Leakage Issues Dashboard' : 'My Local Issues'}</h1>
        <div className="dashboard-stats">
          <div className="stat-item">
            <span className="stat-number">{issues.length}</span>
            <span className="stat-label">Total Issues</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{issues.filter(i => ['Pending', 'Open', 'In Progress'].includes(i.status)).length}</span>
            <span className="stat-label">Pending</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{issues.filter(i => ['Solved', 'Resolved'].includes(i.status)).length}</span>
            <span className="stat-label">Solved</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading your issues...</p>
          {retryCount > 0 && !fromReport && user?.email?.toLowerCase() !== 'manjari.raveendran@gmail.com' && <p className="retry-info">Retrying... (Attempt {retryCount + 1}/3)</p>}
          {fromReport && (
            <p className="loading-info">Processing your newly reported issue...</p>
          )}
          {user?.email?.toLowerCase() === 'manjari.raveendran@gmail.com' && (
            <p className="loading-info">Loading Water Leakage issues...</p>
          )}
        </div>
      ) : error && !fromReport && user?.email?.toLowerCase() !== 'manjari.raveendran@gmail.com' ? (
        <div className="error">
          <div className="error-content">
            <i className="fas fa-exclamation-triangle"></i>
            <h3>Unable to Load Issues</h3>
            <p>{error}</p>
            <button 
              className="retry-button" 
              onClick={() => {
                setRetryCount(0);
                fetchMyIssues();
              }}
            >
              <i className="fas fa-redo"></i> Try Again
            </button>
          </div>
        </div>
      ) : fromReport && issues.length === 0 ? (
        <div className="loading">
          <div className="spinner"></div>
          <p>Your issue has been submitted successfully!</p>
          <p>Loading your updated issues list...</p>
        </div>
      ) : (
        <div className="issues-grid">
          {issues.length === 0 ? (
            <div className="no-issues">
              <i className="fas fa-inbox"></i>
              <h3>{user?.role === 'departmentHead' ? `No ${user.departmentHead?.category || 'department'} issues reported yet` : user?.email?.toLowerCase() === 'manjari.raveendran@gmail.com' ? 'No Water Leakage issues reported yet' : 'No issues reported yet'}</h3>
              <p>{user?.role === 'departmentHead' ? 'All caught up! No issues reported in your department category.' : user?.email?.toLowerCase() === 'manjari.raveendran@gmail.com' ? 'All caught up! No Water Leakage issues reported.' : 'Your reported local issues will appear here once you submit them.'}</p>
            </div>
          ) : (
            issues.map(issue => (
              <div 
                key={issue._id} 
                className="issue-card"
                onClick={() => handleIssueClick(issue)}
                style={{ cursor: 'pointer' }}
              >
                <div className="issue-header">
                  <div className="issue-category">
                    <span className="category-icon">{getCategoryIcon(issue.category)}</span>
                    <span className="category-name">{issue.category}</span>
                  </div>
                  <span 
                    className="issue-status" 
                    style={{ backgroundColor: getStatusColor(issue.status) }}
                  >
                    {issue.status}
                  </span>
                </div>
                <h3 className="issue-title">{issue.title}</h3>
                <p className="issue-description">
                  {issue.description.length > 100 
                    ? `${issue.description.substring(0, 100)}...` 
                    : issue.description
                  }
                </p>
                <div className="issue-details">
                  <div className="issue-info">
                    <span><strong>Priority:</strong> {issue.priority}</span>
                    <span><strong>Location:</strong> {issue.address || issue.location}</span>
                    <span><strong>Reported:</strong> {formatDate(issue.createdAt)}</span>
                  </div>
                  {issue.images && issue.images.length > 0 && (
                    <div className="issue-photos">
                      <img 
                        src={`http://localhost:5000${issue.images[0]}`} 
                        alt="Issue" 
                        className="thumbnail" 
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(`http://localhost:5000${issue.images[0]}`, '_blank');
                        }} 
                      />
                      {issue.images.length > 1 && (
                        <span className="photo-count">+{issue.images.length - 1} more</span>
                      )}
                    </div>
                  )}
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
              <div className="issue-meta">
                <div className="meta-item">
                  <strong>Category:</strong>
                  <span className="category-badge">
                    <span className="category-icon">{getCategoryIcon(selectedIssue.category)}</span>
                    {selectedIssue.category}
                  </span>
                </div>
                <div className="meta-item">
                  <strong>Status:</strong>
                  <span 
                    className="status-badge" 
                    style={{ backgroundColor: getStatusColor(selectedIssue.status) }}
                  >
                    {selectedIssue.status}
                  </span>
                </div>
                <div className="meta-item">
                  <strong>Priority:</strong>
                  <span className={`priority-badge priority-${selectedIssue.priority?.toLowerCase()}`}>
                    {selectedIssue.priority}
                  </span>
                </div>
                <div className="meta-item">
                  <strong>Reported:</strong>
                  <span>{formatDate(selectedIssue.createdAt)}</span>
                </div>
              </div>

              <div className="issue-content">
                <div className="content-section">
                  <h3>Description</h3>
                  <p>{selectedIssue.description}</p>
                </div>

                <div className="content-section">
                  <h3>Location Details</h3>
                  <p><strong>Address:</strong> {selectedIssue.address}</p>
                  {selectedIssue.landmark && (
                    <p><strong>Landmark:</strong> {selectedIssue.landmark}</p>
                  )}
                </div>

                <div className="content-section">
                  <h3>Contact Information</h3>
                  <p><strong>Name:</strong> {selectedIssue.contactName}</p>
                  <p><strong>Email:</strong> {selectedIssue.contactEmail}</p>
                  {selectedIssue.contactPhone && (
                    <p><strong>Phone:</strong> {selectedIssue.contactPhone}</p>
                  )}
                </div>

                {selectedIssue.images && selectedIssue.images.length > 0 && (
                  <div className="content-section">
                    <h3>Photos</h3>
                    <div className="modal-photos">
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
              {(user?.role === 'departmentHead' || user?.email?.toLowerCase() === 'manjari.raveendran@gmail.com') && selectedIssue.status !== 'Solved' && (
                <button className="btn btn-primary" onClick={() => markAsSolved(selectedIssue._id)} disabled={saving}>
                  {saving ? 'Saving...' : 'Finish'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyIssues;
