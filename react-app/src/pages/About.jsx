import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './About.css';
import { Footer } from '../components/Navbar';
import { useTranslation } from 'react-i18next';

const About = () => {
  const { t } = useTranslation();
  // Carousel images
  const carouselImages = [
    {
      src: "data:image/jpeg;base64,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",
      alt: "Community working together"
    }, 
    {
      src: "https://innovationinpolitics.eu/wp-content/uploads/2020/01/5ba9ffe43afa9.jpg",
            alt: "Neighborhood improvement"
    },
    {
      src: "https://jaro-website.s3.ap-south-1.amazonaws.com/2024/08/15-Problem-Solving-Skills.jpg",
            alt: "Volunteers in action"
    }
  ];
  const [currentSlide, setCurrentSlide] = useState(0);

  // Optional: auto-advance every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [carouselImages.length]);

  const goToPrev = () => {
    setCurrentSlide((prev) => (prev - 1 + carouselImages.length) % carouselImages.length);
  };
  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % carouselImages.length);
  };

  return (
    <div className="about-page">
        {/* Hero Section */}
        <section className="about-hero">
          <div className="about-hero-content">
            <h1>{t('aboutTitle')}</h1>
            <p>{t('aboutSubtitle')}</p>
          </div>
        </section>

        {/* Mission Section */}
        <section className="mission-section">
          <div className="container">
            <div className="mission-content">
              <div className="mission-text">
                <h2>{t('ourMission')}</h2>
                <p>{t('missionP1')}</p>
                <p>{t('missionP2')}</p>
                <div className="mission-carousel">
                  {carouselImages.map((img, idx) => (
                    <div key={img.src} className={`carousel-slide${idx === currentSlide ? ' active' : ''}`}>
                      <img src={img.src} alt={t(`aboutCarouselAlt${idx+1}`)} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="values-section">
          <div className="container">
            <h2>{t('ourCoreValues')}</h2>
            <div className="values-grid">
              {[
                {
                  titleKey: 'values.communityFirst.title',
                  descKey: 'values.communityFirst.desc',
                  imageUrl: 'https://images.unsplash.com/photo-1503676382389-4809596d5290?w=200&h=200&fit=crop',
                  emoji: '🤝'
                },
                {
                  titleKey: 'values.transparency.title',
                  descKey: 'values.transparency.desc',
                  imageUrl: 'https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=200&h=200&fit=crop',
                  emoji: '🔍'
                },
                {
                  titleKey: 'values.efficiency.title',
                  descKey: 'values.efficiency.desc',
                  imageUrl: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=200&h=200&fit=crop',
                  emoji: '⚡'
                },
                {
                  titleKey: 'values.sustainability.title',
                  descKey: 'values.sustainability.desc',
                  imageUrl: 'https://images.unsplash.com/photo-1465101178521-c1a9136a3b99?w=200&h=200&fit=crop',
                  emoji: '🌱'
                }
              ].map(value => (
                <div className="value-card" key={value.titleKey}>
                  <div className="value-icon-square">
                    {value.imageUrl ? (
                      <img src={value.imageUrl} alt={t(value.titleKey)} className="value-avatar-img" onError={e => {e.target.style.display='none'; e.target.nextSibling.style.display='flex';}} />
                    ) : null}
                    <span className="value-avatar-fallback" style={{display: value.imageUrl ? 'none' : 'flex'}}>{value.emoji}</span>
                  </div>
                  <h3>{t(value.titleKey)}</h3>
                  <p>{t(value.descKey)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="team-section">
          <div className="container">
            <h2>{t('ourTeam')}</h2>
            <p className="team-intro">{t('teamIntro')}</p>
            <div className="team-grid">
              {[
                {
                  nameKey: 'team.john.name',
                  roleKey: 'team.john.role',
                  bioKey: 'team.john.bio',
                  imageUrl: 'https://randomuser.me/api/portraits/men/32.jpg',
                  emoji: '👨‍💼'
                },
                {
                  nameKey: 'team.sarah.name',
                  roleKey: 'team.sarah.role',
                  bioKey: 'team.sarah.bio',
                  imageUrl: 'https://randomuser.me/api/portraits/women/44.jpg',
                  emoji: '👩‍💻'
                },
                {
                  nameKey: 'team.mike.name',
                  roleKey: 'team.mike.role',
                  bioKey: 'team.mike.bio',
                  imageUrl: 'https://randomuser.me/api/portraits/men/65.jpg',
                  emoji: '👨‍🔧'
                },
                {
                  nameKey: 'team.emily.name',
                  roleKey: 'team.emily.role',
                  bioKey: 'team.emily.bio',
                  imageUrl: 'https://randomuser.me/api/portraits/women/68.jpg',
                  emoji: '👩‍🎨'
                }
              ].map(member => (
                <div className="team-member" key={member.nameKey}>
                  <div className="member-avatar">
                    {member.imageUrl ? (
                      <img src={member.imageUrl} alt={t(member.nameKey)} className="team-avatar-img" onError={e => {e.target.style.display='none'; e.target.nextSibling.style.display='block';}} />
                    ) : null}
                    <span className="team-avatar-fallback" style={{display: member.imageUrl ? 'none' : 'block'}}>{member.emoji}</span>
                  </div>
                  <h3>{t(member.nameKey)}</h3>
                  <p className="member-role">{t(member.roleKey)}</p>
                  <p className="member-bio">{t(member.bioKey)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="about-cta">
          <div className="container">
            <h2>{t('aboutCtaTitle')}</h2>
            <p>{t('aboutCtaText')}</p>
            <div className="cta-buttons">
              <Link to="/report" className="btn btn-primary">{t('reportIssue')}</Link>
              <Link to="/contact" className="btn btn-secondary">{t('contactTitle')}</Link>
            </div>
          </div>
        </section>
      <Footer />
    </div>
  );
};

export default About; 