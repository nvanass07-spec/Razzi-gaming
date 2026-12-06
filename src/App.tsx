
import MyProjects from './MyProjects';
import { useEffect, useState } from 'react';
import Admin from './Admin';
import ProfilePage, { UserButton } from './ProfilePage';
import Login from './Login';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import './App.css';
import './pro.css';
import './Admin.css';
import './Games.css';
import { supabase } from './supabase';

export type Item = {
  id: number;
  name: string;
  image: string;
  link: string;
  description: string;
  section: string;
  sort_order?: number;
};

type Profile = {
  name: string;
  role: string;
  bio: string;
  location: string;
};

type HeroSettings = {
  hero_photo_url: string;
  hero_zoom: number;
  hero_x: number;
  hero_y: number;
  background_image_url: string;
};

type SiteConfig = {
  profile?: Partial<Profile>;
  about?: {
    title?: string;
    text?: string;
    skills?: string[] | string;
  };
  contact?: {
    title?: string;
    text?: string;
    email?: string;
    button?: string;
    link?: string;
  };
  content?: Record<string, string>;
  design?: {
    accent?: string;
    background?: string;
  };
  sections?: {
    hero?: boolean;
    about?: boolean;
    games?: boolean;
    series?: boolean;
    projects?: boolean;
    achievements?: boolean;
    socials?: boolean;
    contact?: boolean;
  };
  seo?: {
    title?: string;
    description?: string;
  };
};

const defaultProfile: Profile = {
  name: 'RAZZI21',
  role: 'GAMER • CONTENT CREATOR • DEVELOPER',
  bio: 'I love gaming, creating digital experiences and building things on the internet. Always learning, always creating.',
  location: 'Morocco',
};

const defaultHeroSettings: HeroSettings = {
  hero_photo_url: '',
  hero_zoom: 1,
  hero_x: 50,
  hero_y: 35,
  background_image_url: '',
};

const defaultSections = {
  hero: true,
  about: true,
  games: true,
  series: true,
  projects: true,
  achievements: true,
  socials: true,
  contact: true,
};

const defaultAbout = {
  title: 'MORE THAN JUST A GAMER.',
  text: defaultProfile.bio,
  skills: [
    'GAMING',
    'CONTENT CREATION',
    'WEB DEVELOPMENT',
    'CREATIVITY',
  ],
};

const defaultContact = {
  title: "LET'S BUILD",
  text: 'Have an idea or want to collaborate? Let’s talk.',
  email: '',
  button: 'FIND ME ONLINE ↗',
  link: '',
};

const defaultContent: Record<string, string> = {
  navHome: 'HOME',
  navAbout: 'ABOUT',
  navGames: 'GAMES',
  navSeries: 'SERIES',
  navProjects: 'PROJECTS',
  navSocials: 'SOCIALS',
  navAdmin: 'ADMIN ↗',

  heroAvailability: 'AVAILABLE FOR NEW PROJECTS',
  heroWelcome: 'WELCOME TO MY WORLD',
  heroHeadingPrefix: "I'M",
  heroHeadingSuffix: 'AND I CREATE.',
  heroPrimaryButton: 'EXPLORE MY WORK ↗',
  heroSecondaryButton: 'ABOUT ME',
  heroCircleLabel: 'GAMING / CREATIVITY / CODE',
  heroBottomLeft: '01 — INTRODUCTION',
  heroBottomRight: 'SCROLL TO DISCOVER ↓',

  aboutEyebrow: '01 / WHO AM I',
  aboutHeading: 'ABOUT ME.',

  gamesEyebrow: '02 / MY FAVORITES',
  gamesHeading: 'GAMES I PLAY.',
  gamesDescription: 'The games I enjoy and the worlds I explore.',
  gameExplore: 'EXPLORE GAME',
  gameMore: 'MORE',
  gameShowLess: 'SHOW LESS',
  gameMoreDescription: 'Discover more games...',

  seriesEyebrow: '03 / MY WATCHLIST',
  seriesHeading: 'MY SERIES.',
  seriesDescription: 'Stories, characters and worlds I enjoy.',

  projectsEyebrow: '04 / WHAT I BUILD',
  projectsHeading: 'MY PROJECTS.',
  projectsDescription: "Websites, ideas and digital experiences I've created.",
  projectVisit: 'VISIT PROJECT ↗',

  achievementsEyebrow: '05 / MY JOURNEY',
  achievementsHeading: 'ACHIEVEMENTS.',

  socialsEyebrow: '06 / FIND ME ONLINE',
  socialsHeading: "LET'S CONNECT.",
  socialsDescription: 'Follow my journey and stay connected.',

  contactEyebrow: '07 / GET IN TOUCH',
  contactHeadingSuffix: 'SOMETHING GREAT.',

  footerRole: 'GAMER. CREATOR. DEVELOPER.',
  footerCopyright: '© 2026 RAZZI21. ALL RIGHTS RESERVED.',
};

function readProfile(): Profile {
  try {
    const saved = localStorage.getItem('razzi-profile');
    return saved
      ? { ...defaultProfile, ...JSON.parse(saved) }
      : defaultProfile;
  } catch {
    return defaultProfile;
  }
}

function Portfolio() {
  const [items, setItems] = useState<Item[]>([]);
  const [profile, setProfile] = useState<Profile>(() => readProfile());
  const [about, setAbout] = useState(defaultAbout);
  const [contact, setContact] = useState(defaultContact);
  const [sections, setSections] = useState(defaultSections);
  const [content, setContent] = useState(defaultContent);
  const [accent, setAccent] = useState('#ff3030');
  const [designBackground, setDesignBackground] = useState('');

  // ADMIN ACCESS
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let active = true;

    const checkAdmin = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData.session?.user;

      if (!user) {
        if (active) setIsAdmin(false);
        return;
      }

      const { data, error } = await supabase
        .from('admins')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (active) {
        setIsAdmin(!error && !!data);
      }
    };

    checkAdmin();

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      checkAdmin();
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // CURSOR SPOTLIGHT + 3D TILT EFFECTS
  
  // CURSOR SPOTLIGHT + 3D TILT EFFECTS
  useEffect(() => {
    const app = document.querySelector<HTMLElement>('.app');
    if (!app) return;

    const spotlight = app.querySelector<HTMLElement>('.cursor-spotlight');
    if (!spotlight) return;

    const finePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    );

    if (!finePointer.matches) return;

    spotlight.style.setProperty('position', 'fixed', 'important');
    spotlight.style.setProperty('inset', '0', 'important');
    spotlight.style.setProperty('z-index', '20', 'important');
    spotlight.style.setProperty('pointer-events', 'none', 'important');

    let activeCard: HTMLElement | null = null;

    const resetCard = () => {
      if (!activeCard) return;

      activeCard.classList.remove('is-tilting');
      activeCard.style.removeProperty('--tilt-x');
      activeCard.style.removeProperty('--tilt-y');
      activeCard = null;
    };

    const handlePointerMove = (event: PointerEvent) => {
      app.style.setProperty('--spotlight-x', `${event.clientX}px`);
      app.style.setProperty('--spotlight-y', `${event.clientY}px`);
      app.classList.add('spotlight-active');

      const element = event.target;
      if (!(element instanceof Element)) return;

      const target = element.closest<HTMLElement>(
        '.content-card, .game-showcase-card, .ps-series-card'
      );

      if (activeCard !== target) {
        resetCard();
        activeCard = target;
      }

      if (!target) return;

      const rect = target.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;

      target.style.setProperty('--tilt-x', `${(0.5 - y) * 8}deg`);
      target.style.setProperty('--tilt-y', `${(x - 0.5) * 10}deg`);
      target.classList.add('is-tilting');
    };

    const handlePointerLeave = () => {
      app.classList.remove('spotlight-active');
      resetCard();
    };

    app.addEventListener('pointermove', handlePointerMove);
    app.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      app.removeEventListener('pointermove', handlePointerMove);
      app.removeEventListener('pointerleave', handlePointerLeave);

      app.classList.remove('spotlight-active');
      resetCard();

      spotlight.style.removeProperty('position');
      spotlight.style.removeProperty('inset');
      spotlight.style.removeProperty('z-index');
      spotlight.style.removeProperty('pointer-events');
    };
  }, []);


  const [seo, setSeo] = useState({
    title: 'RAZZI21 | Gamer • Creator • Developer',
    description: 'Welcome to RAZZI21 personal portfolio.',
  });

  const [seriesIndex, setSeriesIndex] = useState(0);
  const [showAllGames, setShowAllGames] = useState(false);
  const [gamesVisibleCount, setGamesVisibleCount] = useState(4);

  const [heroSettings, setHeroSettings] = useState<HeroSettings>(
    defaultHeroSettings
  );

  const games = items.filter(item => item.section === 'games');
  const series = items.filter(item => item.section === 'series');
  const projects = items.filter(item => item.section === 'projects');
  const socials = items.filter(item => item.section === 'socials');
  const achievements = items.filter(item => item.section === 'achievements');

  const visibleGames = showAllGames
    ? games
    : games.slice(0, Math.max(1, gamesVisibleCount));

  useEffect(() => {
    async function loadItems() {
      const { data, error } = await supabase
        .from('site_items')
        .select('*')
        .eq('is_published', true)
        .order('sort_order', { ascending: true })
        .order('id', { ascending: true });

      if (error) {
        console.error(error.message);
      } else {
        setItems(data || []);
      }
    }

    loadItems();
  }, []);

  useEffect(() => {
    async function loadSiteSettings() {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle();

      if (error) {
        console.error('Site settings error:', error.message);
        return;
      }

      if (!data) return;

      setHeroSettings({
        hero_photo_url: data.hero_photo_url || '',
        hero_zoom: Number(data.hero_zoom ?? 1),
        hero_x: Number(data.hero_x ?? 50),
        hero_y: Number(data.hero_y ?? 35),
        background_image_url: data.background_image_url || '',
      });

      setGamesVisibleCount(
        Math.max(1, Number(data.games_visible_count ?? 4))
      );

      const config: SiteConfig = data.site_config || {};

      if (config.profile) {
        setProfile({
          ...defaultProfile,
          ...config.profile,
        });
      }

      if (config.about) {
        const savedSkills = config.about.skills;

        setAbout({
          ...defaultAbout,
          ...config.about,
          skills: Array.isArray(savedSkills)
            ? savedSkills
            : typeof savedSkills === 'string'
              ? savedSkills.split(',').map(skill => skill.trim()).filter(Boolean)
              : defaultAbout.skills,
        });
      }

      if (config.contact) {
        setContact({
          ...defaultContact,
          ...config.contact,
        });
      }

      if (config.content) {
        setContent({
          ...defaultContent,
          ...config.content,
        });
      }

      if (config.sections) {
        setSections({
          ...defaultSections,
          ...config.sections,
        });
      }

      if (config.design) {
        setAccent(config.design.accent || '#ff3030');
        setDesignBackground(config.design.background || '');
      }

      if (config.seo) {
        setSeo({
          title: config.seo.title || 'RAZZI21 | Gamer • Creator • Developer',
          description:
            config.seo.description ||
            'Welcome to RAZZI21 personal portfolio.',
        });
      }
    }

    loadSiteSettings();
  }, []);

  useEffect(() => {
    document.title = seo.title;

    let descriptionTag = document.querySelector(
      'meta[name="description"]'
    ) as HTMLMetaElement | null;

    if (!descriptionTag) {
      descriptionTag = document.createElement('meta');
      descriptionTag.name = 'description';
      document.head.appendChild(descriptionTag);
    }

    descriptionTag.content = seo.description;
  }, [seo]);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });

    document.querySelectorAll('main section:not(.hero)').forEach(section => {
      section.classList.add('reveal');
      observer.observe(section);
    });

    return () => observer.disconnect();
  }, [sections]);

  function goTo(id: string) {
    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
    });
  }

  const appStyle = {
    '--accent': accent,
    '--accent-color': accent,
    ...(designBackground ? { backgroundColor: designBackground } : {}),
    ...(heroSettings.background_image_url
      ? {
          backgroundImage: `linear-gradient(rgba(5,5,7,.10),rgba(5,5,7,.20)), url("${heroSettings.background_image_url}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
          backgroundRepeat: 'no-repeat',
          backgroundAttachment: 'fixed',
        }
      : {}),
  } as React.CSSProperties;

  return (
    <div
      className={`app luxury-theme ${heroSettings.background_image_url ? 'has-site-background' : ''}`}
      style={appStyle}
    >
      <div className="site-background-glow" />
      <div className="cursor-spotlight" aria-hidden="true" />

      <header className="navbar">
        <a href="#home" className="brand">
          RAZZI<span>21</span>
        </a>

        <nav className="nav-links">
          {sections.hero && <a href="#home">{content.navHome}</a>}
          {sections.about && <a href="#about">{content.navAbout}</a>}
          {sections.games && <a href="#games">{content.navGames}</a>}
          {sections.series && <a href="#series">{content.navSeries}</a>}
          {sections.projects && <a href="#projects">{content.navProjects}</a>}
          {sections.socials && <a href="#socials">{content.navSocials}</a>}
        </nav>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <UserButton />

          {isAdmin && (
            <Link className="admin-trigger" to="/admin">
              {content.navAdmin}
            </Link>
          )}
        </div>
      </header>

      <main>
        {/* HERO */}
        {sections.hero && (
          <section
            id="home"
            className="hero"
            style={{
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="hero-content">
              <div className="availability">
                <span className="status-dot" />
                {content.heroAvailability}
              </div>

              <p className="hero-small">{content.heroWelcome}</p>

              <h1>
                {content.heroHeadingPrefix} <span>{profile.name}</span>
                <br />
                {content.heroHeadingSuffix}
              </h1>

              <p className="hero-role">{profile.role}</p>
              <p className="hero-bio">{profile.bio}</p>

              <div className="hero-actions">
                <button className="btn-primary" onClick={() => goTo('projects')}>
                  {content.heroPrimaryButton}
                </button>

                <button className="btn-secondary" onClick={() => goTo('about')}>
                  {content.heroSecondaryButton}
                </button>
              </div>

              <div className="hero-location">
                <span>⌖</span> {profile.location}
              </div>

              <div className="hero-decoration">
                <div className="hero-circle">
                  <img
                    className="hero-photo"
                    src={heroSettings.hero_photo_url || '/images/me.jpg'}
                    alt={profile.name}
                    decoding="async"
                    style={{
                      width: '100%',
                      height: '100%',
                      display: 'block',
                      objectFit: 'cover',
                      objectPosition: `${heroSettings.hero_x}% ${heroSettings.hero_y}%`,
                      transform: `scale(${heroSettings.hero_zoom})`,
                      transformOrigin: 'center center',
                    }}
                  />
                </div>
              </div>

              <div className="circle-label">
                {content.heroCircleLabel}
              </div>
            </div>

            <div className="hero-bottom">
              <span>{content.heroBottomLeft}</span>
              <span>{content.heroBottomRight}</span>
            </div>
          </section>
        )}

        {/* ABOUT */}
        {sections.about && (
          <section id="about" className="section">
            <div className="section-heading">
              <p className="section-label">{content.aboutEyebrow}</p>
              <h2>{content.aboutHeading}</h2>
            </div>

            <div className="about-grid">
              <div className="about-number">21</div>

              <div className="about-text">
                <h3>{about.title}</h3>
                <p>{about.text || profile.bio}</p>

                <div className="skill-list">
                  {about.skills.map((skill, index) => (
                    <span key={`${skill}-${index}`}>{skill}</span>
                  ))}
                </div>

                <div className="about-social-buttons">
                  {socials.map((social) => (
                    <a
                      className="about-social-button"
                      href={social.link || '#'}
                      key={social.id}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        if (!social.link) e.preventDefault();
                      }}
                    >
                      <span className="about-social-icon">
                        {social.image ? (
                          <img src={social.image} alt="" decoding="async" />
                        ) : (
                          <span className="about-social-fallback">
                            {social.name.charAt(0)}
                          </span>
                        )}
                      </span>

                      <span className="about-social-name">{social.name}</span>
                      <span className="about-social-arrow">↗</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* GAMES */}
        {sections.games && (
          <section id="games" className="section section-dark games-section">
            <div className="section-heading">
              <p className="section-label">{content.gamesEyebrow}</p>
              <h2>{content.gamesHeading}</h2>
              <p className="section-description">
                {content.gamesDescription}
              </p>
            </div>

            {games.length > 0 ? (
              <div className="games-showcase">
                {visibleGames.map((game, index) => (
                  <article className="game-showcase-card" key={game.id}>
                    <div className="game-showcase-title">
                      <span className="game-card-number">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h3>{game.name}</h3>
                    </div>

                    {game.link ? (
                      <a
                        className="game-cover-link"
                        href={game.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${content.gameExplore} ${game.name}`}
                      >
                        {game.image ? (
                          <img
                            src={game.image}
                            alt={game.name}
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <div className="game-cover-placeholder">
                            <span>RAZZI21</span>
                          </div>
                        )}
                        <span className="game-cover-overlay">
                          {content.gameExplore} <b>↗</b>
                        </span>
                      </a>
                    ) : (
                      <div className="game-cover-link">
                        {game.image ? (
                          <img
                            src={game.image}
                            alt={game.name}
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <div className="game-cover-placeholder">
                            <span>RAZZI21</span>
                          </div>
                        )}
                        <span className="game-cover-overlay">
                          {game.description || 'RAZZI21'}
                        </span>
                      </div>
                    )}
                  </article>
                ))}

                {games.length > gamesVisibleCount && (
                  <button
                    className={`game-more-card ${showAllGames ? 'is-expanded' : ''}`}
                    onClick={() => setShowAllGames(old => !old)}
                    type="button"
                  >
                    <span className="game-more-icon">
                      {showAllGames ? '−' : '+'}
                    </span>
                    <strong>
                      {showAllGames ? content.gameShowLess : content.gameMore}
                    </strong>
                    <span className="game-more-description">
                      {showAllGames
                        ? content.gameShowLess
                        : content.gameMoreDescription}
                    </span>
                    <span className="game-more-arrows">
                      {showAllGames ? '‹‹' : '››'}
                    </span>
                  </button>
                )}
              </div>
            ) : (
              <div className="empty-message">No games added yet.</div>
            )}
          </section>
        )}

        {/* MY SERIES */}
        {sections.series && (
          <section id="series" className="section">
            <div className="section-heading">
              <p className="section-label">{content.seriesEyebrow}</p>
              <h2>{content.seriesHeading}</h2>
              <p className="section-description">
                {content.seriesDescription}
              </p>
            </div>

            {series.length > 0 ? (
              <div className="ps-series-carousel">
                <button
                  className="series-arrow series-arrow-left"
                  onClick={() =>
                    setSeriesIndex((old) =>
                      (old - 1 + series.length) % series.length
                    )
                  }
                  aria-label="Previous series"
                >
                  ‹
                </button>

                <div className="ps-series-track">
                  {[-3, -2, -1, 0, 1, 2, 3].map((offset) => {
                    const index =
                      (seriesIndex + offset + series.length) % series.length;

                    const item = series[index];
                    if (!item) return null;

                    return (
                      <article
                        key={`${item.id}-${offset}`}
                        className={`ps-series-card ${
                          offset === 0
                            ? 'active'
                            : Math.abs(offset) === 1
                            ? 'near'
                            : 'far'
                        }`}
                        onClick={() => setSeriesIndex(index)}
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <div className="ps-series-placeholder" />
                        )}
                      </article>
                    );
                  })}
                </div>

                <button
                  className="series-arrow series-arrow-right"
                  onClick={() =>
                    setSeriesIndex((old) => (old + 1) % series.length)
                  }
                  aria-label="Next series"
                >
                  ›
                </button>
              </div>
            ) : (
              <div className="empty-panel">
                <span>🎬</span>
                <h3>NO SERIES ADDED YET</h3>
                <p>My favorite series will appear here.</p>
              </div>
            )}
          </section>
        )}

        {/* PROJECTS */}
        {/* PROJECTS */}
{sections.projects && (
  <MyProjects
    projects={projects}
    eyebrow={content.projectsEyebrow}
    heading={content.projectsHeading}
    description={content.projectsDescription}
    visitText={content.projectVisit}
  />
)}
        {/* ACHIEVEMENTS */}
        {sections.achievements && (
          <section id="achievements" className="section section-dark">
            <div className="section-heading">
              <p className="section-label">{content.achievementsEyebrow}</p>
              <h2>{content.achievementsHeading}</h2>
            </div>

            {achievements.length ? (
              <div className="achievement-list">
                {achievements.map((item, index) => (
                  <article className="achievement-item" key={item.id}>
                    <span className="achievement-number">0{index + 1}</span>
                    <div>
                      <h3>{item.name}</h3>
                      <p>{item.description}</p>
                    </div>
                    {item.link && (
                      <a href={item.link} target="_blank" rel="noopener noreferrer">
                        VIEW ↗
                      </a>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-panel">
                <span>✦</span>
                <h3>THE JOURNEY IS JUST BEGINNING</h3>
                <p>More achievements coming soon.</p>
              </div>
            )}
          </section>
        )}

        {/* SOCIALS */}
        {sections.socials && (
          <section id="socials" className="section">
            <div className="section-heading">
              <p className="section-label">{content.socialsEyebrow}</p>
              <h2>{content.socialsHeading}</h2>
              <p className="section-description">
                {content.socialsDescription}
              </p>
            </div>

            <div className="social-list">
              {socials.length ? socials.map(social => (
                <a
                  className="social-link"
                  href={social.link || '#'}
                  key={social.id}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={e => {
                    if (!social.link) e.preventDefault();
                  }}
                >
                  <span>{social.name}</span>
                  <span className="social-description">{social.description}</span>
                  <span className="social-arrow">↗</span>
                </a>
              )) : (
                <p className="empty-message">Social links coming soon.</p>
              )}
            </div>
          </section>
        )}

        {/* CONTACT */}
        {sections.contact && (
          <section id="contact" className="contact-section">
            <p className="section-label">{content.contactEyebrow}</p>
            <h2>
              {contact.title}
              <br />
              <span>{content.contactHeadingSuffix}</span>
            </h2>
            <p>{contact.text}</p>

            {contact.email && (
              <p className="contact-email">
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </p>
            )}

            {contact.link ? (
              <a
                className="btn-primary"
                href={contact.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                {contact.button}
              </a>
            ) : contact.email ? (
              <a className="btn-primary" href={`mailto:${contact.email}`}>
                {contact.button}
              </a>
            ) : (
              <button className="btn-primary" onClick={() => goTo('socials')}>
                {contact.button}
              </button>
            )}
          </section>
        )}
      </main>

      {/* BACK TO TOP */}
      <button
        type="button"
        className="to-top"
        aria-label="Back to top"
        onClick={() => goTo('home')}
      >
        ↑
      </button>

      <footer className="footer">
        <a href="#home" className="brand">RAZZI<span>21.</span></a>
        <p>{content.footerRole}</p>
        <p>{content.footerCopyright}</p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Portfolio />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/login" element={<Login />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
