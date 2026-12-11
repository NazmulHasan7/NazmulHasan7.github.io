import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Camera,
  Code2,
  Copy,
  ExternalLink,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Moon,
  Phone,
  Rocket,
  Send,
  Sun,
  Terminal,
} from 'lucide-react';
import { fallbackPortfolio as portfolioData } from './data/fallbackPortfolio';

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [activeCategory, setActiveCategory] = useState('All');
  const [githubUser, setGithubUser] = useState(null);
  const [githubRepos, setGithubRepos] = useState(portfolioData.fallbackGithubRepos);
  const [githubLive, setGithubLive] = useState(false);
  const [leetcode, setLeetcode] = useState(portfolioData.fallbackLeetcode);
  const [leetcodeLive, setLeetcodeLive] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [contactStatus, setContactStatus] = useState(null);
  const [avatarError, setAvatarError] = useState(false);
  const [galleryErrors, setGalleryErrors] = useState({});

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    fetch('https://api.github.com/users/NazmulHasan7')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((u) => {
        setGithubUser(u);
        setGithubLive(true);
      })
      .catch(() => {});

    fetch('https://api.github.com/users/NazmulHasan7/repos?sort=updated&per_page=100')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((repos) => {
        if (Array.isArray(repos) && repos.length > 0) {
          const cseRepos = repos.filter((repo) =>
            /cse\s*-?(327|331|445|215)/i.test(repo.name || '')
          );
          setGithubRepos((cseRepos.length > 0 ? cseRepos : repos).slice(0, 2));
          setGithubLive(true);
        }
      })
      .catch(() => {});

    fetch('https://leetcode-stats-api.herokuapp.com/nazmulhasan7')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (data && data.status === 'success') {
          setLeetcode(data);
          setLeetcodeLive(true);
        }
      })
      .catch(() => {});
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(portfolioData.projects.map((p) => p.category)));
    return ['All', ...unique];
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return portfolioData.projects;
    return portfolioData.projects.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(formData.subject || `Portfolio Inquiry from ${formData.name}`);
    const body = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`
    );
    window.location.href = `mailto:${portfolioData.email}?subject=${subject}&body=${body}`;
    setContactStatus(`Opening your email client to send directly to ${portfolioData.email}.`);
  };

  const copyEmail = () => {
    navigator.clipboard?.writeText(portfolioData.email);
    setContactStatus(`Copied ${portfolioData.email} to clipboard!`);
  };

  const totalSolved = leetcode.totalSolved || 0;
  const easyPct = totalSolved ? Math.round((leetcode.easySolved / totalSolved) * 100) : 45;
  const medPct = totalSolved ? Math.round((leetcode.mediumSolved / totalSolved) * 100) : 40;
  const hardPct = totalSolved ? Math.round((leetcode.hardSolved / totalSolved) * 100) : 15;

  return (
    <>
      <header className="navbar">
        <div className="container navbar-inner">
          <a href="#top" className="brand">
            <span className="brand-mark">NH</span>
            <span>Nazmul Hasan</span>
          </a>

          <nav className="nav-links" aria-label="Main navigation">
            <a href="#awards">Awards</a>
            <a href="#coding-profiles">GitHub &amp; LeetCode</a>
            <a href="#experience">Experience</a>
            <a href="#projects">Projects</a>
            <a href="#skills">Skills</a>
            <a href="#contact">Contact</a>
          </nav>

          <div className="nav-actions">
            <a
              className="icon-btn"
              href={portfolioData.links.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
            >
              <Linkedin size={17} />
            </a>
            <a
              className="icon-btn"
              href={portfolioData.links.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              title="GitHub"
            >
              <Github size={17} />
            </a>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle theme"
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="hero">
          <div className="container">
            <div className="hero-grid">
              <div>
                <div className="hero-identity">
                  <div className="avatar-ring">
                    <div className="avatar-inner">
                      {!avatarError ? (
                        <img
                          src={portfolioData.avatarUrl}
                          alt={portfolioData.name}
                          onError={() => setAvatarError(true)}
                        />
                      ) : (
                        <span>NH</span>
                      )}
                    </div>
                  </div>
                  <div className="status-pill" style={{ marginBottom: 0 }}>
                    <span className="pulse-dot" />
                    <span>NAGAD SOC • 24/7 MFS PLATFORM</span>
                  </div>
                </div>

                <h1>
                  Building Reliable <span className="gradient-text">MFS Services</span> &amp; Operational Automation.
                </h1>

                <p className="hero-subtitle">{portfolioData.subtitle}</p>
                <p className="hero-summary">{portfolioData.summary}</p>

                <div className="hero-ctas">
                  <a href="#projects" className="btn btn-primary">
                    <Code2 size={17} />
                    <span>Explore Systems</span>
                  </a>
                  <a href="#coding-profiles" className="btn btn-secondary">
                    <Terminal size={17} />
                    <span>GitHub &amp; LeetCode</span>
                  </a>
                </div>
              </div>

              <div className="console-card">
                <div className="console-header">
                  <div className="console-dots">
                    <span style={{ background: '#ef4444' }} />
                    <span style={{ background: '#f59e0b' }} />
                    <span style={{ background: '#10b981' }} />
                  </div>
                  <span className="console-title">system-profile.json</span>
                </div>
                <div className="console-body">
                  <div className="console-cmd">$ nazmul --status --profiles</div>
                  <div className="console-row">
                    <span className="console-key">ROLE</span>
                    <span className="console-val">Senior System Engineer</span>
                  </div>
                  <div className="console-row">
                    <span className="console-key">AWARD</span>
                    <span className="console-val gold">H1 2026 Outstanding</span>
                  </div>
                  <div className="console-row">
                    <span className="console-key">DEGREE</span>
                    <span className="console-val gold">Summa Cum Laude (3.89)</span>
                  </div>
                  <div className="console-row">
                    <span className="console-key">GITHUB</span>
                    <span className="console-val green">@NazmulHasan7</span>
                  </div>
                  <div className="console-row">
                    <span className="console-key">LEETCODE</span>
                    <span className="console-val green">@nazmulhasan7 (Java)</span>
                  </div>
                  <div className="console-row">
                    <span className="console-key">HOSTING</span>
                    <span className="console-val">GitHub Pages Static</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-value">3+ Years</div>
                <div className="metric-label">MFS Engineering &amp; 24/7 Ops</div>
              </div>
              <div className="metric-card">
                <div className="metric-value">H1 2026 Award</div>
                <div className="metric-label">Outstanding Performance @ Nagad</div>
              </div>
              <div className="metric-card">
                <div className="metric-value">3.89 / 4.00</div>
                <div className="metric-label">NSU CSE • Summa Cum Laude</div>
              </div>
              <div className="metric-card">
                <div className="metric-value">Java • Spring • ELK</div>
                <div className="metric-label">Core Production Stack</div>
              </div>
            </div>
          </div>
        </section>

        {/* Awards */}
        <section id="awards" className="section">
          <div className="container">
            <div className="section-header">
              <div className="section-kicker">// Recognition &amp; Honors</div>
              <h2 className="section-title">Awards &amp; Academic Distinctions</h2>
            </div>

            <div className="awards-grid">
              {portfolioData.awards.map((award) => (
                <article key={award.title} className="glass-card">
                  <div className="award-badge">
                    <Award size={14} />
                    <span>{award.badge}</span>
                  </div>
                  <h3>{award.title}</h3>
                  <div className="award-meta">
                    {award.issuer} • {award.period}
                  </div>
                  <p>{award.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* GitHub & LeetCode */}
        <section id="coding-profiles" className="section">
          <div className="container">
            <div className="section-header">
              <div className="section-kicker">// Live Developer Telemetry</div>
              <h2 className="section-title">GitHub &amp; LeetCode Intelligence</h2>
            </div>

            <div className="profiles-grid">
              <article className="glass-card">
                <div className="profile-head">
                  <div>
                    <h3>LeetCode (@nazmulhasan7)</h3>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      Primary Language: Java • Bangladesh
                    </div>
                  </div>
                  <span className="live-chip">{leetcodeLive ? '● LIVE API' : 'VERIFIED'}</span>
                </div>

                <div className="stat-row">
                  <div className="stat-box">
                    <div className="stat-num">{leetcode.totalSolved ?? 'Active'}</div>
                    <div className="stat-lbl">Solved</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-num">{leetcode.ranking ? `#${leetcode.ranking}` : '~9,400s'}</div>
                    <div className="stat-lbl">Global Rank</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-num">
                      {leetcode.acceptanceRate ? `${leetcode.acceptanceRate}%` : 'Java'}
                    </div>
                    <div className="stat-lbl">{leetcode.acceptanceRate ? 'Acceptance' : 'Top Skill'}</div>
                  </div>
                </div>

                <div className="diff-bar-wrap">
                  <div className="diff-row">
                    <span className="diff-label" style={{ color: 'var(--accent)' }}>Easy</span>
                    <div className="diff-track">
                      <div className="diff-fill" style={{ width: `${easyPct}%`, background: 'var(--accent)' }} />
                    </div>
                    <span>{leetcode.easySolved ?? '—'}</span>
                  </div>
                  <div className="diff-row">
                    <span className="diff-label" style={{ color: 'var(--gold)' }}>Medium</span>
                    <div className="diff-track">
                      <div className="diff-fill" style={{ width: `${medPct}%`, background: 'var(--gold)' }} />
                    </div>
                    <span>{leetcode.mediumSolved ?? '—'}</span>
                  </div>
                  <div className="diff-row">
                    <span className="diff-label" style={{ color: 'var(--red)' }}>Hard</span>
                    <div className="diff-track">
                      <div className="diff-fill" style={{ width: `${hardPct}%`, background: 'var(--red)' }} />
                    </div>
                    <span>{leetcode.hardSolved ?? '—'}</span>
                  </div>
                </div>

                <a href={portfolioData.links.leetcode} target="_blank" rel="noreferrer" className="project-link">
                  <span>View LeetCode Profile</span>
                  <ExternalLink size={14} />
                </a>
              </article>

              <article className="glass-card">
                <div className="profile-head">
                  <div>
                    <h3>GitHub (@NazmulHasan7)</h3>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      {githubUser?.bio || 'Public Repositories & Open Source Work'}
                    </div>
                  </div>
                  <span className="live-chip">{githubLive ? '● LIVE API' : 'VERIFIED'}</span>
                </div>

                {githubUser && (
                  <div className="stat-row">
                    <div className="stat-box">
                      <div className="stat-num">{githubUser.public_repos}</div>
                      <div className="stat-lbl">Repos</div>
                    </div>
                    <div className="stat-box">
                      <div className="stat-num">{githubUser.followers}</div>
                      <div className="stat-lbl">Followers</div>
                    </div>
                    <div className="stat-box">
                      <div className="stat-num">{githubUser.following}</div>
                      <div className="stat-lbl">Following</div>
                    </div>
                  </div>
                )}

                <div className="repos-grid">
                  {githubRepos.slice(0, 2).map((repo) => (
                    <div key={repo.id || repo.name} className="glass-card repo-card">
                      <div>
                        <a href={repo.html_url} target="_blank" rel="noreferrer" className="repo-title">
                          {repo.name}
                        </a>
                        <p style={{ fontSize: '0.82rem', marginTop: '0.35rem' }}>
                          {repo.description || 'Repository on GitHub'}
                        </p>
                      </div>
                      <div className="repo-meta">
                        <span>{repo.language || 'Code'}</span>
                        <span>★ {repo.stargazers_count ?? 0}</span>
                        <span>⑂ {repo.forks_count ?? 0}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <a href={portfolioData.links.github} target="_blank" rel="noreferrer" className="project-link">
                  <span>View All on GitHub</span>
                  <ExternalLink size={14} />
                </a>
              </article>
            </div>
          </div>
        </section>

        {/* Experience */}
        <section id="experience" className="section">
          <div className="container">
            <div className="section-header">
              <div className="section-kicker">// Career Trajectory</div>
              <h2 className="section-title">Professional Experience</h2>
            </div>

            <div className="timeline">
              {portfolioData.experiences.map((exp) => (
                <div key={`${exp.role}-${exp.period}`} className="timeline-item">
                  <span className={`timeline-node ${exp.current ? 'active' : ''}`} />
                  <article className={`glass-card exp-card ${exp.current ? 'current' : ''}`}>
                    <div className="exp-top">
                      <div>
                        <h3 className="exp-role">{exp.role}</h3>
                        <div className="exp-company">
                          {exp.company} — {exp.location}
                        </div>
                      </div>
                      <span className="exp-period">{exp.period}</span>
                    </div>

                    <ul className="exp-list">
                      {exp.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>

                    <div className="tag-row">
                      {exp.tags.map((tag) => (
                        <span key={tag} className="tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Projects */}
        <section id="projects" className="section">
          <div className="container">
            <div className="section-header">
              <div className="section-kicker">// Engineering Showcase</div>
              <h2 className="section-title">Key Projects &amp; Platforms</h2>
            </div>

            <div className="filter-bar" role="tablist" aria-label="Filter projects">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="projects-grid">
              {filteredProjects.map((project, idx) => (
                <article key={project.title} className="glass-card project-card">
                  <div>
                    <div className="project-top">
                      <span className="project-cat">{project.category}</span>
                      <span className="project-idx">//{String(idx + 1).padStart(2, '0')}</span>
                    </div>
                    <h3>{project.title}</h3>
                    <div className="project-sub">{project.subtitle}</div>
                    <p className="project-desc">{project.description}</p>
                    {project.impact && <div className="project-impact">⚡ {project.impact}</div>}
                  </div>

                  <div>
                    <div className="tag-row">
                      {project.tech.map((t) => (
                        <span key={t} className="tag">
                          {t}
                        </span>
                      ))}
                    </div>
                    {project.url && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noreferrer"
                        className="project-link"
                      >
                        <span>Visit Live Archive</span>
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Skills */}
        <section id="skills" className="section">
          <div className="container">
            <div className="section-header">
              <div className="section-kicker">// Technical Arsenal</div>
              <h2 className="section-title">Skills &amp; Domain Expertise</h2>
            </div>

            <div className="skills-grid">
              {portfolioData.skillGroups.map((group) => (
                <article key={group.category} className="glass-card">
                  <h3 style={{ marginBottom: '0.85rem' }}>{group.category}</h3>
                  <div className="tag-row">
                    {group.items.map((item) => (
                      <span key={item} className="tag">
                        {item}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Education Timeline */}
        <section id="education" className="section">
          <div className="container">
            <div className="section-header">
              <div className="section-kicker">// Academic Timeline</div>
              <h2 className="section-title">Education</h2>
            </div>

            <div className="timeline">
              {portfolioData.education.map((edu, idx) => (
                <div key={edu.institution} className="timeline-item">
                  <span className={`timeline-node ${idx === 0 ? 'active' : ''}`} />
                  <article className="glass-card">
                    <div className="exp-top" style={{ marginBottom: '0.5rem' }}>
                      <div>
                        <div className="edu-honor" style={{ marginBottom: '0.5rem' }}>
                          <GraduationCap size={13} style={{ display: 'inline', marginRight: 6 }} />
                          {edu.honor}
                        </div>
                        <h3>{edu.institution}</h3>
                        <div className="edu-degree" style={{ marginBottom: 0 }}>{edu.degree}</div>
                      </div>
                      <span className="exp-period">{edu.period}</span>
                    </div>
                    <div className="edu-meta" style={{ marginTop: '0.6rem' }}>
                      <span>{edu.grade}</span>
                      <span>{edu.location}</span>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Photo & Milestone Gallery */}
        <section id="gallery" className="section">
          <div className="container">
            <div className="section-header">
              <div className="section-kicker">// Visual Highlights</div>
              <h2 className="section-title">Moments &amp; Milestones</h2>
            </div>

            <div className="gallery-grid">
              {portfolioData.gallery.map((item) => (
                <article key={item.title} className="glass-card gallery-card">
                  <div className="gallery-media">
                    <span className="gallery-tag">{item.tag}</span>
                    {!galleryErrors[item.imageUrl] ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        onError={() =>
                          setGalleryErrors((prev) => ({ ...prev, [item.imageUrl]: true }))
                        }
                      />
                    ) : (
                      <div className="gallery-placeholder">
                        <Camera size={24} />
                        <span>Add photo at {item.imageUrl.replace('./', 'public/')}</span>
                      </div>
                    )}
                  </div>
                  <div className="gallery-body">
                    <h3 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>{item.title}</h3>
                    <p>{item.caption}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="section">
          <div className="container">
            <div className="section-header">
              <div className="section-kicker">// Get In Touch</div>
              <h2 className="section-title">Let&apos;s Connect</h2>
            </div>

            <div className="contact-grid">
              <div className="glass-card">
                <h3 style={{ marginBottom: '0.75rem' }}>Direct Channels</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1rem' }}>
                  Open to backend architecture discussions, fintech engineering, and technical collaborations.
                </p>

                <a className="contact-item" href={`mailto:${portfolioData.email}`}>
                  <Mail size={18} />
                  <span>{portfolioData.email}</span>
                </a>
                <a className="contact-item" href={`tel:${portfolioData.phone}`}>
                  <Phone size={18} />
                  <span>{portfolioData.phone}</span>
                </a>
                <div className="contact-item">
                  <MapPin size={18} />
                  <span>{portfolioData.location}</span>
                </div>
                <a
                  className="contact-item"
                  href={portfolioData.links.linkedin}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Linkedin size={18} />
                  <span>LinkedIn Profile</span>
                </a>
                <a
                  className="contact-item"
                  href={portfolioData.links.github}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Github size={18} />
                  <span>GitHub (@NazmulHasan7)</span>
                </a>
                <a
                  className="contact-item"
                  href={portfolioData.links.leetcode}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Terminal size={18} />
                  <span>LeetCode (@nazmulhasan7)</span>
                </a>

                <button type="button" onClick={copyEmail} className="btn btn-secondary" style={{ marginTop: '1rem' }}>
                  <Copy size={16} />
                  <span>Copy Email Address</span>
                </button>
              </div>

              <form className="glass-card" onSubmit={handleContactSubmit}>
                <h3 style={{ marginBottom: '1rem' }}>Send a Message</h3>
                <div className="form-group">
                  <label htmlFor="name">Your Name</label>
                  <input
                    id="name"
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                    id="email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="subject">Subject</label>
                  <input
                    id="subject"
                    type="text"
                    placeholder="Opportunity, collaboration, or inquiry"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="message">Message</label>
                  <textarea
                    id="message"
                    rows={4}
                    required
                    placeholder="Write your message..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  />
                </div>

                <button type="submit" className="btn btn-primary">
                  <Send size={16} />
                  <span>Send via Email</span>
                </button>

                {contactStatus && <div className="form-status success">{contactStatus}</div>}
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div>
            © {new Date().getFullYear()} {portfolioData.name} • React Portfolio
          </div>
          <div className="backend-badge">
            <Rocket size={13} color="var(--accent)" />
            <span>Static Hosting Ready (GitHub Pages)</span>
          </div>
        </div>
      </footer>
    </>
  );
}
