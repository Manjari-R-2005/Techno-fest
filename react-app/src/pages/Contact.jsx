import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Contact.css';
import { Footer } from '../components/Navbar';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFacebookF, faTwitter, faInstagram, faLinkedinIn } from '@fortawesome/free-brands-svg-icons';
import { useTranslation } from 'react-i18next';


const Contact = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');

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
    setSubmitMessage('');

    try {
      const response = await fetch('http://localhost:5000/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const result = await response.json();
      if (result.success) {
        setSubmitMessage(t('contactSuccess'));
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else {
        setSubmitMessage(t('contactFail'));
      }
    } catch (err) {
      setSubmitMessage(t('contactNetworkError'));
    }
    setIsSubmitting(false);
  };

  return (
    <div className="contact-page">
      {/* Hero Section */}
      <section className="contact-hero">
        <div className="contact-hero-content">
          <h1>{t('contactTitle')}</h1>
          <p>{t('contactSubtitle')}</p>
        </div>
      </section>

      {/* Contact Content */}
      <section className="contact-content">
        <div className="container">
          <div className="contact-grid">
            {/* Contact Form */}
            <div className="contact-form-section">
              <h2>{t('contactFormTitle')}</h2>
              <p>{t('contactFormDesc')}</p>
              
              <form onSubmit={handleSubmit} className="contact-form">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="name">{t('fullName')} *</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      required
                      onChange={handleInputChange}
                      placeholder={t('fullNamePlaceholder')}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="email">{t('emailAddress')} *</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      required
                      onChange={handleInputChange}
                      placeholder={t('emailPlaceholder')}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="subject">{t('subject')} *</label>
                  <select
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    required
                    onChange={handleInputChange}
                  >
                    <option value="">{t('selectSubject')}</option>
                    <option value="General Inquiry">{t('subjectGeneral')}</option>
                    <option value="Technical Support">{t('subjectSupport')}</option>
                    <option value="Partnership">{t('subjectPartnership')}</option>
                    <option value="Feature Request">{t('subjectFeature')}</option>
                    <option value="Bug Report">{t('subjectBug')}</option>
                    <option value="Media Inquiry">{t('subjectMedia')}</option>
                    <option value="Other">{t('subjectOther')}</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="message">{t('message')} *</label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    required
                    onChange={handleInputChange}
                    placeholder={t('messagePlaceholder')}
                    rows="6"
                  ></textarea>
                </div>

                <button 
                  type="submit" 
                  className="submit-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? t('sending') : t('sendMessage')}
                </button>

                {submitMessage && (
                  <div className="submit-message success">
                    {submitMessage}
                  </div>
                )}
              </form>
            </div>

            {/* Contact Information */}
            <div className="contact-info-section">
              <h2>{t('contactInfoTitle')}</h2>
              <p>{t('contactInfoDesc')}</p>

              <div className="contact-methods">
                <div className="contact-method">
                  <div className="method-icon">📧</div>
                  <div className="method-content">
                    <h3>{t('email')}</h3>
                    <p>info@CivicPulse.com</p>
                    <small>{t('respondWithin')}</small>
                  </div>
                </div>

                <div className="contact-method">
                  <div className="method-icon">📞</div>
                  <div className="method-content">
                    <h3>{t('phone')}</h3>
                    <p>+91 7896540967</p>
                    <small>{t('businessHours')}</small>
                  </div>
                </div>

                <div className="contact-method">
                  <div className="method-icon">📍</div>
                  <div className="method-content">
                    <h3>{t('office')}</h3>
                    <p>123 Community Street<br />Chennai, Tamilnadu</p>
                    <small>{t('byAppointment')}</small>
                  </div>
                </div>

                <div className="contact-method">
                  <div className="method-icon">💬</div>
                  <div className="method-content">
                    <h3>{t('liveChat')}</h3>
                    <p>{t('liveChatAvailable')}</p>
                    <small>{t('automatedSupport')}</small>
                  </div>
                </div>
              </div>

              <div className="social-links">
                <h3 className="social-heading">{t('followUs')}</h3>

                <div className="social-icons">
                  
                  <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-icon">
                    <FontAwesomeIcon icon={faFacebookF} />
                  </a>
                  <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-icon">
                    <FontAwesomeIcon icon={faTwitter} />
                  </a>
                  <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-icon">
                    <FontAwesomeIcon icon={faInstagram} />
                  </a>
                  <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-icon">
                    <FontAwesomeIcon icon={faLinkedinIn} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="faq-section">
        <div className="container">
          <h2>{t('faqTitle')}</h2>
          <div className="faq-grid">
            <div className="faq-item">
              <h3>{t('faq1Q')}</h3>
              <p>{t('faq1A')}</p>
            </div>
            <div className="faq-item">
              <h3>{t('faq2Q')}</h3>
              <p>{t('faq2A')}</p>
            </div>
            <div className="faq-item">
              <h3>{t('faq3Q')}</h3>
              <p>{t('faq3A')}</p>
            </div>
            <div className="faq-item">
              <h3>{t('faq4Q')}</h3>
              <p>{t('faq4A')}</p>
            </div>
            <div className="faq-item">
              <h3>{t('faq5Q')}</h3>
              <p>{t('faq5A')}</p>
            </div>
            <div className="faq-item">
              <h3>{t('faq6Q')}</h3>
              <p>{t('faq6A')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="contact-cta">
        <div className="container">
          <h2>{t('ctaTitle')}</h2>
          <p>{t('ctaText')}</p>
          <div className="cta-buttons">
            <Link to="/report" className="btn btn-primary">{t('reportIssue')}</Link>
            <Link to="/about" className="btn btn-secondary">{t('aboutTitle')}</Link>
          </div>
        </div>
        </section>
      <Footer />
    </div>
  );
};

export default Contact;