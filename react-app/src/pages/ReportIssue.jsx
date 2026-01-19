import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './ReportIssue.css';
import { Footer } from '../components/Navbar';
import { useTranslation } from 'react-i18next';

const ReportIssue = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Pothole',
    location: '',
    priority: 'Medium',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    address: '',
    landmark: ''
  });
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect to login if not authenticated
  React.useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage('');

    const submitData = new FormData();
    Object.keys(formData).forEach(key => {
      submitData.append(key, formData[key]);
    });
    if (file) submitData.append('media', file);

    try {
      const res = await fetch('http://localhost:5000/api/issues', {
        method: 'POST',
        body: submitData,
      });
      const result = await res.json();
      if (res.ok) {
        // Check if email was sent successfully
        if (result.emailSent) {
          setMessage(`✅ Issue reported successfully and forwarded to the relevant department! Redirecting to issues page...`);
        } else {
          const errorMessage = result.emailError || 'Unknown error';
          const details = result.emailErrorDetails ? `\n\nTechnical details: ${result.emailErrorDetails}` : '';
          setMessage(`✅ Issue reported successfully! (Email notification failed: ${errorMessage})${details} Redirecting to issues page...`);
        }
        
        // Reset form
        setFormData({
          title: '',
          description: '',
          category: 'Pothole',
          location: '',
          priority: 'Medium',
          contactName: '',
          contactEmail: '',
          contactPhone: '',
          address: '',
          landmark: ''
        });
        setFile(null);
        
        // Redirect to issues page after 3 seconds to allow user to read the message
        setTimeout(() => {
          navigate('/my-issues?from=report');
        }, 3000);
      } else {
        setMessage(`❌ Failed to report issue: ${result.error || 'Please try again.'}`);
      }
    } catch (err) {
      console.error(err);
      setMessage('❌ Error submitting issue. Please check your connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="report-issue-page">
      <div className="report-container">
        <div className="report-header">
          <h1>🚨 {t('reportIssue')}</h1>
          <p>{t('homeSubtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="report-form">
          <div className="form-section">
            <h3>📋 {t('issueDetails')}</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="title">{t('issueTitle')} *</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  required
                  onChange={handleInputChange}
                  placeholder={t('issueTitlePlaceholder')}
                />
              </div>
              <div className="form-group">
                <label htmlFor="category">{t('category')} *</label>
                <select 
                  id="category" 
                  name="category" 
                  value={formData.category} 
                  onChange={handleInputChange}
                >
                  <option value="Pothole">🕳️ {t('catPothole')}</option>
                  <option value="Garbage">🗑️ {t('catGarbage')}</option>
                  <option value="Streetlight">💡 {t('catStreetlight')}</option>
                  <option value="Water Leakage">💧 {t('catWaterLeakage')}</option>
                  <option value="Road Damage">🛣️ {t('catRoadDamage')}</option>
                  <option value="Drainage">🌊 {t('catDrainage')}</option>
                  <option value="Traffic Signal">🚦 {t('catTrafficSignal')}</option>
                  <option value="Public Safety">🛡️ {t('catPublicSafety')}</option>
                  <option value="Other">📌 {t('catOther')}</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">{t('detailedDescription')} *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                required
                onChange={handleInputChange}
                placeholder={t('detailedDescriptionPlaceholder')}
                rows="4"
              ></textarea>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="priority">{t('priorityLevel')}</label>
                <select 
                  id="priority" 
                  name="priority" 
                  value={formData.priority} 
                  onChange={handleInputChange}
                >
                  <option value="Low">🟢 {t('priorityLow')}</option>
                  <option value="Medium">🟡 {t('priorityMedium')}</option>
                  <option value="High">🟠 {t('priorityHigh')}</option>
                  <option value="Critical">🔴 {t('priorityCritical')}</option>
                </select>
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>📍 {t('locationInformation')}</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="address">{t('streetAddress')} *</label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  value={formData.address}
                  required
                  onChange={handleInputChange}
                  placeholder={t('streetAddressPlaceholder')}
                />
              </div>
              <div className="form-group">
                <label htmlFor="landmark">{t('nearbyLandmark')}</label>
                <input
                  type="text"
                  id="landmark"
                  name="landmark"
                  value={formData.landmark}
                  onChange={handleInputChange}
                  placeholder={t('nearbyLandmarkPlaceholder')}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="location">{t('gpsOrLocation')}</label>
              <input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                placeholder={t('gpsOrLocationPlaceholder')}
              />
            </div>
          </div>

          <div className="form-section">
            <h3>📸 {t('evidenceDocumentation')}</h3>
            <div className="form-group">
              <label htmlFor="media">{t('uploadMediaOptional')}</label>
              <input
                type="file"
                id="media"
                accept="image/*,video/*"
                onChange={(e) => setFile(e.target.files[0])}
                className="file-input"
              />
              <small>{t('supportedFormats')}</small>
            </div>
          </div>

          <div className="form-section">
            <h3>📞 {t('contactInformation')}</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="contactName">{t('contactName')}</label>
                <input
                  type="text"
                  id="contactName"
                  name="contactName"
                  value={formData.contactName}
                  onChange={handleInputChange}
                  placeholder={t('contactNamePlaceholder')}
                />
              </div>
              <div className="form-group">
                <label htmlFor="contactEmail">{t('contactEmail')}</label>
                <input
                  type="email"
                  id="contactEmail"
                  name="contactEmail"
                  value={formData.contactEmail}
                  onChange={handleInputChange}
                  placeholder={t('contactEmailPlaceholder')}
                />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="contactPhone">{t('contactPhone')}</label>
              <input
                type="tel"
                id="contactPhone"
                name="contactPhone"
                value={formData.contactPhone}
                onChange={handleInputChange}
                placeholder={t('contactPhonePlaceholder')}
              />
            </div>
          </div>

          {message && (
            <div className={`message ${message.includes('✅') ? 'success' : 'error'}`}>
              {message}
            </div>
          )}

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  {t('submit')}...
                </>
              ) : (
                <>
                  <i className="fas fa-paper-plane"></i>
                  {t('submit')}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
      <Footer />
    </div>
  );
};

export default ReportIssue;
