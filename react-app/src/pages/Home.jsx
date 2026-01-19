import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';
import { Footer } from '../components/Navbar';
import { useTranslation } from 'react-i18next';

const Home = () => {
  const { t } = useTranslation();

  return (
    <div className="home">
        {/* Hero Section */}
        <section className="hero">
          <div className="hero-content">
            <div className="hero-text">
              <h1 className="hero-title">
                {t('homeTitleStart')} <span className="highlight">{t('homeTitleHighlight')}</span>
              </h1>
              <p className="hero-subtitle">
                {t('homeSubtitle')}
              </p>
              <div className="hero-buttons">
                <Link to="/report" className="btn btn-primary">
                  🚨 {t('reportIssue')}
                </Link>
                <Link to="/issues" className="btn btn-secondary">
                  📋 {t('viewIssues')}
                </Link>
              </div>
            </div>
            <div className="hero-image">
              <div className="hero-visual">
                          </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="features">
          <h2 className="section-title">{t('whyChoose')}</h2>
          <div className="features-grid">
            {[
              {
                title: t('featureEasyReportingTitle'),
                description: t('featureEasyReportingDesc'),
                imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRDlX7eYK8jGS8ERDd3nyIMn3j1Bvs9XcunWmxkvd_Wgxb9JNHKAzaphDvDzW_O9VxRQy8&usqp=CAU',
                emoji: '📱'
              },
              {
                title: t('featureTrackProgressTitle'),
                description: t('featureTrackProgressDesc'),
                imageUrl: 'https://static.vecteezy.com/system/resources/previews/013/055/209/non_2x/project-tracking-goal-tracker-task-completion-or-checklist-to-remind-project-progress-concept-businessman-project-manager-holding-big-pencil-to-check-completed-tasks-in-project-management-timeline-free-vector.jpg',
                emoji: '📊'
              },
              {
                title: t('featureCommunityDrivenTitle'),
                description: t('featureCommunityDrivenDesc'),
                imageUrl: 'https://media.licdn.com/dms/image/v2/D5612AQFRglwxBMjoJg/article-cover_image-shrink_600_2000/article-cover_image-shrink_600_2000/0/1695875036903?e=2147483647&v=beta&t=DwmwxjEsU_TogbScWg16ZAFA3YIHsQQVV0JA42DEgew',
                emoji: '🤝'
              },
              {
                title: t('featureFastResponseTitle'),
                description: t('featureFastResponseDesc'),
                imageUrl: 'https://www.shutterstock.com/shutterstock/photos/1974014144/display_1500/stock-vector-quick-response-web-icon-fast-service-vector-icon-in-white-background-1974014144.jpg',
                emoji: '⚡'
              }
            ].map(feature => (
              <div className="feature-card" key={feature.title}>
                <div className="feature-img-top">
                  {feature.imageUrl ? (
                    <img src={feature.imageUrl} alt={feature.title} className="feature-card-img" onError={e => {e.target.style.display='none'; e.target.nextSibling.style.display='flex';}} />
                  ) : null}
                  <span className="feature-card-fallback" style={{display: feature.imageUrl ? 'none' : 'flex'}}>{feature.emoji}</span>
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Stats Section */}
        <section className="stats">
          <div className="stats-container">
            <div className="stat-item">
              <div className="stat-number">10,000+</div>
              <div className="stat-label">{t('issuesReported')}</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">8,500+</div>
              <div className="stat-label">{t('issuesResolved')}</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">50,000+</div>
              <div className="stat-label">{t('activeUsers')}</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">95%</div>
              <div className="stat-label">{t('satisfactionRate')}</div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="cta">
          <div className="cta-content">
            <h2>{t('ctaTitle')}</h2>
            <p>{t('ctaText')}</p>
            <div className="cta-buttons">
              <Link to="/report" className="btn btn-primary btn-large">
                {t('ctaStartReporting')}
              </Link>
              <Link to="/stories" className="btn btn-secondary">
                {t('ctaViewStories')}
              </Link>
            </div>
          </div>
        </section>

        {/* Quick Links Section */}
        <section className="quick-links">
          <div className="container">
            <h2>{t('quickLinksTitle')}</h2>
            <div className="links-grid">
              <Link to="/about" className="link-card">
                <div className="link-icon">🏢</div>
                <h3>{t('aboutUs')}</h3>
                <p>{t('aboutUsDesc')}</p>
              </Link>
              <Link to="/stories" className="link-card">
                <div className="link-icon">📈</div>
                <h3>{t('successStories')}</h3>
                <p>{t('successStoriesDesc')}</p>
              </Link>
              <Link to="/contact" className="link-card">
                <div className="link-icon">📞</div>
                <h3>{t('contactUs')}</h3>
                <p>{t('contactUsDesc')}</p>
              </Link>
            </div>
          </div>
        </section>
      <Footer />
    </div>
  );
};

export default Home;
