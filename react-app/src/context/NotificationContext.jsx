import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import axios from 'axios';

const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const { user, isAuthenticated, token } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadIssues, setUnreadIssues] = useState([]);
  const [recentIssues, setRecentIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pollingInterval, setPollingInterval] = useState(null);
  const [myIssues, setMyIssues] = useState([]);

  // Create axios instance with auth token
  const axiosInstance = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Update token when it changes
  useEffect(() => {
    if (token) {
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axiosInstance.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // Check if user is a department head (broaden detection for specific email)
  const isDepartmentHeadFn = useCallback(() => {
    if (!user) return false;
    const emailMatch = user.email?.toLowerCase() === 'manjari.raveendran@gmail.com';
    const roleMatch = user.role === 'departmentHead' && !!user?.departmentHead?.category;
    return emailMatch || roleMatch;
  }, [user]);

  // Fetch unread count
  const fetchUnreadCount = useCallback(async () => {
    if (!isDepartmentHeadFn() || !token) return;
    
    try {
      const response = await axiosInstance.get('/notifications/count');
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error('Error fetching unread count:', error);
      if (error.response?.status === 401) {
        setUnreadCount(0);
        setUnreadIssues([]);
        setRecentIssues([]);
      }
    }
  }, [isDepartmentHeadFn, axiosInstance, token]);

  // Fetch unread issues
  const fetchUnreadIssues = useCallback(async () => {
    if (!isDepartmentHeadFn() || !token) return;
    
    try {
      const response = await axiosInstance.get('/notifications/unread');
      setUnreadIssues(response.data);
    } catch (error) {
      console.error('Error fetching unread issues:', error);
      if (error.response?.status === 401) {
        setUnreadIssues([]);
      }
    }
  }, [isDepartmentHeadFn, axiosInstance, token]);

  // Fetch recent issues
  const fetchRecentIssues = useCallback(async () => {
    if (!isDepartmentHeadFn() || !token) return;
    
    try {
      const response = await axiosInstance.get('/notifications/recent');
      setRecentIssues(response.data);
    } catch (error) {
      console.error('Error fetching recent issues:', error);
      if (error.response?.status === 401) {
        setRecentIssues([]);
      }
    }
  }, [isDepartmentHeadFn, axiosInstance, token]);

  // Fetch my Water Leakage issues (reporter side)
  const fetchMyIssues = useCallback(async () => {
    if (!isAuthenticated || !user?.email) return;
    try {
      const response = await axiosInstance.get(`/issues/by-reporter`, {
        params: { email: user.email, category: 'Water Leakage' }
      });
      setMyIssues(response.data || []);
    } catch (error) {
      console.error('Error fetching my issues:', error);
      setMyIssues([]);
    }
  }, [isAuthenticated, user, axiosInstance]);

  // Mark issue as read
  const markIssueAsRead = useCallback(async (issueId) => {
    if (!isDepartmentHeadFn() || !token) return;
    
    try {
      await axiosInstance.patch(`/notifications/${issueId}/read`);
      await Promise.all([fetchUnreadCount(), fetchUnreadIssues(), fetchRecentIssues()]);
    } catch (error) {
      console.error('Error marking issue as read:', error);
    }
  }, [isDepartmentHeadFn, axiosInstance, token, fetchUnreadCount, fetchUnreadIssues, fetchRecentIssues]);

  // Mark multiple issues as read
  const markMultipleIssuesAsRead = useCallback(async (issueIds) => {
    if (!isDepartmentHeadFn() || !token) return;
    
    try {
      await axiosInstance.patch('/notifications/mark-multiple-read', { issueIds });
      await Promise.all([fetchUnreadCount(), fetchUnreadIssues(), fetchRecentIssues()]);
    } catch (error) {
      console.error('Error marking multiple issues as read:', error);
    }
  }, [isDepartmentHeadFn, axiosInstance, token, fetchUnreadCount, fetchUnreadIssues, fetchRecentIssues]);

  // Start polling for real-time updates
  const startPolling = useCallback(() => {
    if (pollingInterval) {
      clearInterval(pollingInterval);
    }
    const interval = setInterval(() => {
      if (isDepartmentHeadFn()) {
        fetchUnreadCount();
        fetchUnreadIssues();
      }
      if (isAuthenticated) {
        fetchMyIssues();
      }
    }, 10000);
    setPollingInterval(interval);
  }, [pollingInterval, isDepartmentHeadFn, fetchUnreadCount, fetchUnreadIssues, isAuthenticated, fetchMyIssues]);

  // Stop polling
  const stopPolling = useCallback(() => {
    if (pollingInterval) {
      clearInterval(pollingInterval);
      setPollingInterval(null);
    }
  }, [pollingInterval]);

  // Initialize notifications when user becomes authenticated
  useEffect(() => {
    if (isAuthenticated) {
      setLoading(true);
      const tasks = [];
      if (isDepartmentHeadFn()) {
        tasks.push(fetchUnreadCount(), fetchUnreadIssues(), fetchRecentIssues());
      }
      tasks.push(fetchMyIssues());
      Promise.all(tasks).finally(() => setLoading(false));
      startPolling();
    } else {
      stopPolling();
      setUnreadCount(0);
      setUnreadIssues([]);
      setRecentIssues([]);
      setMyIssues([]);
    }

    return () => stopPolling();
  }, [isAuthenticated, isDepartmentHeadFn, fetchUnreadCount, fetchUnreadIssues, fetchRecentIssues, startPolling, stopPolling]);

  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  const value = {
    unreadCount,
    unreadIssues,
    recentIssues,
    loading,
    isDepartmentHead: isDepartmentHeadFn(),
    markIssueAsRead,
    markMultipleIssuesAsRead,
    myWaterLeakageCount: myIssues.filter(i => i.status === 'Pending').length,
    myWaterLeakageIssues: myIssues,
    refreshNotifications: () => {
      if (isDepartmentHeadFn()) {
        fetchUnreadCount();
        fetchUnreadIssues();
        fetchRecentIssues();
      }
      fetchMyIssues();
    }
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};
