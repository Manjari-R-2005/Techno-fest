import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Stories.css';
import { Footer } from '../components/Navbar';
import { useTranslation } from 'react-i18next';

const Stories = () => {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [scrollProgress, setScrollProgress] = useState(0);
  const carouselRef = useRef(null);

  const categories = ['All', 'Infrastructure', 'Safety', 'Environment', 'Community'];

  const stories = [
    {
      id: 1,
      titleKey: 'stories.1.title',
      category: "Infrastructure",
      locationKey: 'stories.1.location',
      descriptionKey: 'stories.1.description',
      impactKey: 'stories.1.impact',
      beforeAfterKey: 'stories.1.beforeAfter',
      dateKey: 'stories.1.date',
      image: "🛣️",
      imageUrl: "https://www.holcim.co.uk/sites/uk/files/styles/media_xl/public/img/ss_pothole_cold.webp?h=c6980913&itok=uFNFiGs1",
      statusKey: 'stories.1.status'
    },
    {
      id: 2,
      titleKey: 'stories.2.title',
      category: "Community",
      locationKey: 'stories.2.location',
      descriptionKey: 'stories.2.description',
      impactKey: 'stories.2.impact',
      beforeAfterKey: 'stories.2.beforeAfter',
      dateKey: 'stories.2.date',
      image: "🎠",
      imageUrl: "https://www.falconheights.org/home/showpublishedimage/1679/638757399814230000",
      statusKey: 'stories.2.status'
    },
    {
      id: 3,
      titleKey: 'stories.3.title',
      category: "Safety",
      locationKey: 'stories.3.location',
      descriptionKey: 'stories.3.description',
      impactKey: 'stories.3.impact',
      beforeAfterKey: 'stories.3.beforeAfter',
      dateKey: 'stories.3.date',
      image: "💡",
      imageUrl: "https://t4.ftcdn.net/jpg/02/72/63/73/360_F_272637398_Bi066fD9vmIwSeDxQ8WgY6snLzvfoayq.jpg",
      statusKey: 'stories.3.status'
    },
    {
      id: 4,
      titleKey: 'stories.4.title',
      category: "Environment",
      locationKey: 'stories.4.location',
      descriptionKey: 'stories.4.description',
      impactKey: 'stories.4.impact',
      beforeAfterKey: 'stories.4.beforeAfter',
      dateKey: 'stories.4.date',
      image: "💧",
      imageUrl: "https://www.bharatpetroleum.in/images/900x420-_MG_5247.png",
      statusKey: 'stories.4.status'
    },
    {
      id: 5,
      titleKey: 'stories.5.title',
      category: "Infrastructure",
      locationKey: 'stories.5.location',
      descriptionKey: 'stories.5.description',
      impactKey: 'stories.5.impact',
      beforeAfterKey: 'stories.5.beforeAfter',
      dateKey: 'stories.5.date',
      image: "🚦",
      imageUrl: "https://parquery.com/media/filer_public_thumbnails/filer_public/32/cf/32cffbab-756a-4c96-9e8b-222742a53e6c/control_adaptive_traffic_signals_with_artificial_intelligence.jpg__1200x840_q85_subject_location-600%2C420_subsampling-2.jpg",
      statusKey: 'stories.5.status'
    },
    {
      id: 6,
      titleKey: 'stories.6.title',
      category: "Safety",
      locationKey: 'stories.6.location',
      descriptionKey: 'stories.6.description',
      impactKey: 'stories.6.impact',
      beforeAfterKey: 'stories.6.beforeAfter',
      dateKey: 'stories.6.date',
      image: "🚨",
      imageUrl: "https://www.niehs.nih.gov/sites/default/files/health/assets/images/emergency_response_og.jpg",
      statusKey: 'stories.6.status'
    }
  ];

  const filteredStories = selectedCategory === 'All' 
    ? stories 
    : stories.filter(story => story.category === selectedCategory);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const updateScrollProgress = () => {
      const scrollLeft = carousel.scrollLeft;
      const scrollWidth = carousel.scrollWidth - carousel.clientWidth;
      const progress = scrollWidth > 0 ? (scrollLeft / scrollWidth) * 100 : 0;
      setScrollProgress(progress);
    };

    carousel.addEventListener('scroll', updateScrollProgress);
    
    // Initial calculation
    updateScrollProgress();

    return () => {
      carousel.removeEventListener('scroll', updateScrollProgress);
    };
  }, [filteredStories]);

  const featuredBeforeImg = "https://images.unsplash.com/photo-1464983953574-0892a716854b?w=600&h=400&fit=crop";
  const featuredAfterImg = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&h=400&fit=crop";

  return (
    <div className="stories-page">
      {/* Hero Section */}
      <section className="stories-hero">
        <div className="stories-hero-content">
          <h1>{t('successTitle')}</h1>
          <p>{t('successSubtitle')}</p>
        </div>
      </section>

      {/* Stats Overview */}
      <section className="stories-stats">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-number">100K+</div>
              <div className="stat-label">{t('statsIssuesResolved')}</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">500+</div>
              <div className="stat-label">{t('statsCommunitiesServed')}</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">95%</div>
              <div className="stat-label">{t('statsSuccessRate')}</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">2M+</div>
              <div className="stat-label">{t('statsLivesImpacted')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Section */}
      <section className="filter-section">
        <div className="container">
          <div className="filter-container">
            <h3>{t('filterByCategory')}</h3>
            <div className="filter-buttons">
              {categories.map(category => (
                <button
                  key={category}
                  className={`filter-btn ${selectedCategory === category ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {t(`categoryLabels.${category}`)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stories Grid */}
      <section className="stories-grid-section">
        <div className="container">
          <div className="stories-carousel" ref={carouselRef}>
            {filteredStories.map(story => (
              <div key={story.id} className="story-card-carousel">
                <div className="story-card-top">
                  <div className="story-avatar">
                    {story.imageUrl ? (
                      <img 
                        src={story.imageUrl} 
                        alt={story.title}
                        className="story-image"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'block';
                        }}
                      />
                    ) : null}
                    <span className="story-image-fallback" style={{ display: story.imageUrl ? 'none' : 'block' }}>
                      {story.image}
                    </span>
                  </div>
                </div>
                <div className="story-card-body">
                  <div className="story-title">{t(story.titleKey)}</div>
                  <div className="story-location"> {t(story.locationKey)}</div>
                  <div className="story-description">{t(story.descriptionKey)}</div>
                  <div className="story-impact"><strong>{t('impactLabel')}:</strong> {t(story.impactKey)}</div>
                  <div className="story-comparison"><strong>{t('beforeAfterLabel')}:</strong> {t(story.beforeAfterKey)}</div>
                  <div className="story-date"> {t(story.dateKey)}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Scroll Progress Bar */}
          <div className="scroll-progress">
            <div className="scroll-progress-bar">
              <div 
                className="scroll-progress-fill"
                style={{ width: `${scrollProgress}%` }}
              ></div>
            </div>
            <span className="scroll-progress-text">{t('scrollMoreStories')}</span>
          </div>
        </div>
      </section>

      {/* Featured Story */}
      <section className="featured-story">
        <div className="container">
          <div className="featured-content">
            <div className="featured-text">
              <h2>{t('featuredSuccessStory')}</h2>
              <h3>{t('featuredDowntownTitle')}</h3>
              <p>{t('featuredDowntownText')}</p>
              <div className="featured-stats">
                <div className="featured-stat">
                  <span className="stat-number">200+</span>
                  <span className="stat-label">{t('reportsFiled')}</span>
                </div>
                <div className="featured-stat">
                  <span className="stat-number">$2.5M</span>
                  <span className="stat-label">{t('investment')}</span>
                </div>
                <div className="featured-stat">
                  <span className="stat-number">12</span>
                  <span className="stat-label">{t('months')}</span>
                </div>
              </div>
            </div>
            <div className="featured-visual">
              <div className="transformation-card premium-transformation-card">
                <div className="transformation-before premium-image-card">
                  <h4>{t('before')}</h4>
                  <img src={featuredBeforeImg} alt="Before downtown revitalization" className="featured-img" />
                  <p>{t('featuredBeforeDesc')}</p>
                </div>
                <div className="transformation-arrow">➡️</div>
                <div className="transformation-after premium-image-card">
                  <h4>{t('after')}</h4>
                  <img src={featuredAfterImg} alt="After downtown revitalization" className="featured-img" />
                  <p>{t('featuredAfterDesc')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="stories-cta">
        <div className="container">
          <h2>Be Part of the Next Success Story</h2>
          <p>Your report could be the catalyst for positive change in your community.</p>
          <div className="cta-buttons">
            <Link to="/report" className="btn btn-primary">{t('reportIssue')}</Link>
            <Link to="/about" className="btn btn-secondary">{t('navAbout')}</Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Stories;