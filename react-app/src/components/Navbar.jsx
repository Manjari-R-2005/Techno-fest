import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import './Navbar.css';
import { useTranslation } from 'react-i18next';

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleChangeLanguage = (e) => {
    const lang = e.target.value;
    i18n.changeLanguage(lang);
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <div className="logo-container">
          <div className="logo-icon">
            <svg width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
              <g>
                <path d="M19 3C10.7157 3 4 9.71573 4 18C4 27.5 17.1 35.5 18.5 36.3C18.8 36.5 19.2 36.5 19.5 36.3C20.9 35.5 34 27.5 34 18C34 9.71573 27.2843 3 19 3Z" fill="#667eea"/>
                <circle cx="19" cy="18" r="7" fill="#ffd700"/>
                <polyline points="13,18 16,21 19,15 22,20 25,16" fill="none" stroke="#232b5d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </g>
            </svg>
          </div>
        </div>
        <h1 className="app-title">{t('appTitle', { defaultValue: 'CivicPulse' })}</h1>
      </div>
      <div className="nav-links">
        <Link to="/" className="nav-link">{t('navHome')}</Link>
        <Link to="/report" className="nav-link">{t('navReport')}</Link>
        {isAuthenticated && user?.role === 'departmentHead' && user?.departmentHead?.category === 'Water Leakage' && (
          <Link to="/water-leakage-dashboard" className="nav-link">{t('waterLeakageDashboard', { defaultValue: 'Water Leakage Dashboard' })}</Link>
        )}
        <Link to="/stories" className="nav-link">{t('navSuccess')}</Link>
        <Link to="/about" className="nav-link">{t('navAbout')}</Link>
        <Link to="/contact" className="nav-link">{t('navContact')}</Link>
        {isAuthenticated && user?.role === 'admin' && (
          <Link to="/admin" className="nav-link">{t('adminDashboard', { defaultValue: 'Admin Dashboard' })}</Link>
        )}
        <div className="nav-lang">
          <label htmlFor="nav-language-select" className="sr-only">{t('language')}</label>
          <select id="nav-language-select" onChange={handleChangeLanguage} value={i18n.language?.split('-')[0] || 'en'}>
            <option value="en">English</option>
            <option value="ta">தமிழ்</option>
            <option value="hi">हिंदी</option>
          </select>
        </div>
      </div>
      {!isAuthenticated ? (
        <div className="nav-auth">
          <div className="auth-buttons">
            <Link to="/login" className="btn btn-secondary nav-btn">
              <i className="fas fa-sign-in-alt"></i>
              {t('login', { defaultValue: 'Login' })}
            </Link>
            <Link to="/signup" className="btn btn-primary nav-btn">
              <i className="fas fa-user-plus"></i>
              {t('signup', { defaultValue: 'Sign Up' })}
            </Link>
          </div>
        </div>
      ) : (
        <div className="nav-auth">
          <div className="user-menu">
            <NotificationBell />
            <div className="user-info">
              <i className="fas fa-user-circle"></i>
              <span className="user-name">{user?.firstName}</span>
            </div>
            <div className="dropdown-menu">
              <div className="dropdown-header">
                <i className="fas fa-user"></i>
                <span>{user?.firstName} {user?.lastName}</span>
              </div>
              <div className="dropdown-divider"></div>
              <Link to="/profile" className="dropdown-item">
                <i className="fas fa-user-cog"></i>
                {t('profile', { defaultValue: 'Profile' })}
              </Link>
              <Link to="/my-issues" className="dropdown-item">
                <i className="fas fa-list-alt"></i>
                {t('myIssues', { defaultValue: 'My Issues' })}
              </Link>
              <button onClick={handleLogout} className="dropdown-item">
                <i className="fas fa-sign-out-alt"></i>
                {t('navLogout')}
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="footer">
      <div className="footer-content">
        <p>&copy; 2025 {t('appTitle', { defaultValue: 'CivicPulse' })}. {t('allRightsReserved')}</p>
        <p>
          {t('contactUsLabel')}: <a href="mailto:info@CivicPulse.com" style={{ color: '#ff69b4' }}>info@CivicPulse.com</a>
        </p>
      </div>
      <div className="social-icons">
        <a href="#" aria-label={t('facebook')}><i className="fab fa-facebook"></i></a>
        <a href="#" aria-label={t('instagram')}><i className="fab fa-instagram"></i></a>
        <a href="#" aria-label={t('twitter')}><i className="fab fa-twitter"></i></a>
      </div>
    </footer>
  );
}

export { Footer };

export default Navbar;
