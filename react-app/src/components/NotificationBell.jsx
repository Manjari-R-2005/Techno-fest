import React, { useState, useRef, useEffect } from 'react';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './NotificationBell.css';

const NotificationBell = () => {
  const { unreadCount, unreadIssues, recentIssues, markIssueAsRead, markMultipleIssuesAsRead, isDepartmentHead, myWaterLeakageCount, myWaterLeakageIssues } = useNotifications();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState('unread');
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleBellClick = () => {
    setIsOpen(!isOpen);
  };

  const handleIssueClick = async (issueId) => {
    if (isDepartmentHead) {
      await markIssueAsRead(issueId);
    }
    setIsOpen(false);
    // Navigate to issue details or relevant page
    navigate(`/issue/${issueId}`);
  };

  const handleMarkAllAsRead = async () => {
    const issueIds = unreadIssues.map(issue => issue._id);
    if (issueIds.length > 0) {
      await markMultipleIssuesAsRead(issueIds);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const truncateText = (text, maxLength = 100) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const renderIssueItem = (issue, isUnread = false) => (
    <div 
      key={issue._id} 
      className={`notification-item ${isUnread ? 'unread' : ''}`}
      onClick={() => handleIssueClick(issue._id)}
    >
      <div className="issue-header">
        <div className="issue-title">{issue.title}</div>
        <div className="issue-time">{formatDate(issue.createdAt)}</div>
      </div>
      <div className="issue-content">
        <div className="issue-description">
          {truncateText(issue.description)}
        </div>
        <div className="issue-reporter">
          <strong>{issue.contactName}</strong> • {issue.contactEmail}
        </div>
        {issue.images && issue.images.length > 0 && (
          <div className="issue-image">
            <img 
              src={`http://localhost:5000${issue.images[0]}`} 
              alt="Issue" 
              className="thumbnail"
            />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="notification-bell-container" ref={dropdownRef}>
      <div className={`notification-bell`} onClick={handleBellClick} title={'Notifications'}>
        <i className="fas fa-bell"></i>
        {isDepartmentHead && unreadCount > 0 && (
          <span className="notification-badge">{unreadCount}</span>
        )}
        {!isDepartmentHead && myWaterLeakageCount > 0 && (
          <span className="notification-badge">{myWaterLeakageCount}</span>
        )}
      </div>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="dropdown-header">
            <h3>{isDepartmentHead ? 'Notifications' : 'My Issues'}</h3>
            {isDepartmentHead && unreadCount > 0 && (
              <button 
                className="mark-all-read-btn"
                onClick={handleMarkAllAsRead}
              >
                Mark all as read
              </button>
            )}
          </div>

          {isDepartmentHead ? (
            <>
              <div className="dropdown-tabs">
                <button 
                  className={`tab ${selectedTab === 'unread' ? 'active' : ''}`}
                  onClick={() => setSelectedTab('unread')}
                >
                  Unread ({unreadIssues.length})
                </button>
                <button 
                  className={`tab ${selectedTab === 'recent' ? 'active' : ''}`}
                  onClick={() => setSelectedTab('recent')}
                >
                  Recent ({recentIssues.length})
                </button>
              </div>

              <div className="dropdown-content">
                {selectedTab === 'unread' ? (
                  unreadIssues.length > 0 ? (
                    unreadIssues.map(issue => renderIssueItem(issue, true))
                  ) : (
                    <div className="no-notifications">
                      <i className="fas fa-check-circle"></i>
                      <p>All caught up! No unread notifications.</p>
                    </div>
                  )
                ) : (
                  recentIssues.length > 0 ? (
                    recentIssues.map(issue => renderIssueItem(issue, false))
                  ) : (
                    <div className="no-notifications">
                      <i className="fas fa-inbox"></i>
                      <p>No recent notifications.</p>
                    </div>
                  )
                )}
              </div>
            </>
          ) : (
            <div className="dropdown-content">
              {myWaterLeakageIssues.length > 0 ? (
                myWaterLeakageIssues.map(issue => renderIssueItem(issue, false))
              ) : (
                <div className="no-notifications">
                  <i className="fas fa-inbox"></i>
                  <p>No issues reported yet.</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
