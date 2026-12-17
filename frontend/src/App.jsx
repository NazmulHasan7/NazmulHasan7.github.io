import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Camera,
  Code2,
  ExternalLink,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Moon,
  Send,
  Sun,
  Terminal,
} from 'lucide-react';
import { fallbackPortfolio as portfolioData } from './data/fallbackPortfolio';

const YEARS = ['last', '2026', '2025', '2024', '2023'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function buildHeatmapColumns(dateCounts = {}, year = 'last') {
  const cols = [];
  let start;

  if (year === 'last') {
    const today = new Date();
    start = new Date(today);
    start.setDate(today.getDate() - (53 * 7 - 1));
    start.setDate(start.getDate() - start.getDay());
  } else {
    const jan1 = new Date(Number(year), 0, 1);
    start = new Date(jan1);
    start.setDate(jan1.getDate() - jan1.getDay());
  }

  for (let w = 0; w < 53; w++) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      const cur = new Date(start);
      cur.setDate(start.getDate() + w * 7 + d);
      const iso = cur.toISOString().slice(0, 10);
      const inSelectedYear = year === 'last' || iso.startsWith(year);
      const count = inSelectedYear ? dateCounts[iso] || 0 : 0;
      const lvl = count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4;
      days.push({ iso, count, lvl });
    }
    cols.push(days);
  }
  return cols;
}

function ActivityHeatmap({ dateCounts, year, onYearChange, loading = false }) {
  const cols = useMemo(() => buildHeatmapColumns(dateCounts, year), [dateCounts, year]);
  const yearTotal = useMemo(() => {
    return Object.entries(dateCounts).reduce((sum, [iso, cnt]) => {
      if (year === 'last' || iso.startsWith(year)) return sum + Number(cnt || 0);
      return sum;
    }, 0);
  }, [dateCounts, year]);

  return (
    <div className="heatmap-wrap">
      <div className="heatmap-header">
        <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
          {year === 'last' ? 'Last 12 Months' : year}: <strong>{loading ? 'Loading...' : `${yearTotal} contributions`}</strong>
        </span>
        <div className="year-tabs">
          {YEARS.map((y) => (
            <button
              key={y}
              type="button"
              className={`year-btn ${year === y ? 'active' : ''}`}
              onClick={() => onYearChange(y)}
            >
              {y === 'last' ? '12m' : y}
            </button>
          ))}
        </div>
      </div>

      {year !== 'last' && (
        <div className="heatmap-months">
          {MONTHS.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
      )}

      <div className="heatmap-grid">
        {cols.map((week, wIdx) => (
          <div key={wIdx} className="heatmap-col">
            {week.map((day) => (
              <span
                key={day.iso}
                className={`heatmap-cell ${day.lvl ? `lvl-${day.lvl}` : ''}`}
                title={`${day.iso}: ${day.count} contributions`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="heatmap-legend">
        <span>Less</span>
        <span className="heatmap-cell" />
        <span className="heatmap-cell lvl-1" />
        <span className="heatmap-cell lvl-2" />
        <span className="heatmap-cell lvl-3" />
        <span className="heatmap-cell lvl-4" />
        <span>More</span>
      </div>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [activeCategory, setActiveCategory] = useState('All');
  const [githubUser, setGithubUser] = useState(null);
  const [githubCounts, setGithubCounts] = useState({});
  const [ghYear, setGhYear] = useState('last');
  const [githubLive, setGithubLive] = useState(false);
  const [leetcode, setLeetcode] = useState(portfolioData.fallbackLeetcode);
  const [leetcodeCounts, setLeetcodeCounts] = useState({});
  const [lcYear, setLcYear] = useState('last');
  const [lcLoading, setLcLoading] = useState(false);
  const [leetcodeLive, setLeetcodeLive] = useState(false);

  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [contactStatus, setContactStatus] = useState(null);
  const [avatarError, setAvatarError] = useState(false);
  const [galleryErrors, setGalleryErrors] = useState({});
  const [previewImage, setPreviewImage] = useState(null);

  const [termInput, setTermInput] = useState('');
  const [termHistory, setTermHistory] = useState([
    { cmd: 'whoami', out: 'Nazmul Hasan — Senior System Engineer @ Nagad SOC (Innovation & Integration)' },
    { cmd: 'awards --latest', out: '★ H1 2026 Outstanding Performance Award (Nagad)\n★ Summa Cum Laude — B.Sc. CSE, NSU (CGPA 3.89/4.00)' },
    { cmd: 'help', out: 'Commands: whoami | awards | experience | projects | leetcode | github | contact | clear' },
  ]);
  const termEndRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!previewImage) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setPreviewImage(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewImage]);

  useEffect(() => {
    fetch(`https://github-contributions-api.jogruber.de/v4/NazmulHasan7?y=${ghYear}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (data && Array.isArray(data.contributions)) {
          const map = {};
          data.contributions.forEach((c) => {
            if (c.date) map[c.date] = c.count || 0;
          });
          setGithubCounts(map);
          setGithubLive(true);
        }
      })
      .catch(() => {});
  }, [ghYear]);

  useEffect(() => {
    fetch('https://api.github.com/users/NazmulHasan7')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((u) => {
        setGithubUser(u);
        setGithubLive(true);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const mergeCalendar = (rawCal) => {
      const raw = typeof rawCal === 'string' ? JSON.parse(rawCal) : rawCal;
      if (!raw || typeof raw !== 'object') return false;
      const entries = Object.entries(raw);
      if (entries.length === 0) return false;
      setLeetcodeCounts((prev) => {
        const next = { ...prev };
        entries.forEach(([ts, cnt]) => {
          const iso = new Date(Number(ts) * 1000).toISOString().slice(0, 10);
          next[iso] = Number(cnt);
        });
        return next;
      });
      return true;
    };

    fetch('https://leetcode-stats-api.herokuapp.com/nazmulhasan7')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (data && data.status === 'success') {
          setLeetcode(data);
          if (data.submissionCalendar) mergeCalendar(data.submissionCalendar);
          setLeetcodeLive(true);
        }
      })
      .catch(() => {});

    fetch('https://leetcode-api-faisalshohag.vercel.app/nazmulhasan7')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (data && data.totalSolved) {
          setLeetcode((prev) => ({ ...prev, ...data }));
          if (data.submissionCalendar) mergeCalendar(data.submissionCalendar);
          setLeetcodeLive(true);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    const calUrl =
      lcYear === 'last'
        ? 'https://alfa-leetcode-api.onrender.com/nazmulhasan7/calendar'
        : `https://alfa-leetcode-api.onrender.com/nazmulhasan7/calendar?year=${lcYear}`;

    const fetchCal = (attempt = 0) => {
      setLcLoading(true);
      fetch(calUrl)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((cal) => {
          if (cancelled) return;
          const raw =
            typeof cal?.submissionCalendar === 'string'
              ? JSON.parse(cal.submissionCalendar)
              : cal?.submissionCalendar;
          if (raw && typeof raw === 'object') {
            setLeetcodeCounts((prev) => {
              const next = { ...prev };
              Object.entries(raw).forEach(([ts, cnt]) => {
                const iso = new Date(Number(ts) * 1000).toISOString().slice(0, 10);
                next[iso] = Number(cnt);
              });
              return next;
            });
            setLeetcodeLive(true);
          }
          setLcLoading(false);
        })
        .catch(() => {
          if (!cancelled && attempt < 2) {
            setTimeout(() => fetchCal(attempt + 1), 2500);
          } else if (!cancelled) {
            setLcLoading(false);
          }
        });
    };

    fetchCal();
    return () => {
      cancelled = true;
    };
  }, [lcYear]);

  useEffect(() => {
    termEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [termHistory]);

  const runCommand = (rawCmd) => {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === 'clear') {
      setTermHistory([]);
      return;
    }

    let out = `Command not found: "${cmd}". Type "help" for available commands.`;
    if (cmd === 'help') {
      out = 'Commands: whoami | awards | experience | projects | leetcode | github | contact | clear';
    } else if (cmd === 'whoami') {
      out = `${portfolioData.name} — ${portfolioData.subtitle}\nLocation: ${portfolioData.location}`;
    } else if (cmd === 'awards') {
      out = portfolioData.awards.map((a) => `• ${a.title} (${a.issuer}, ${a.period})`).join('\n');
    } else if (cmd === 'experience') {
      out = portfolioData.experiences.map((e) => `• ${e.role} @ ${e.company} [${e.period}]`).join('\n');
    } else if (cmd === 'projects') {
      out = portfolioData.projects.map((p, i) => `0${i + 1}. ${p.title} (${p.category})`).join('\n');
    } else if (cmd === 'leetcode') {
      out = `LeetCode @nazmulhasan7 | Solved: ${leetcode.totalSolved ?? 'Active'} | Rank: ${leetcode.ranking ? `#${leetcode.ranking}` : '~9,400s'} | Language: Java`;
    } else if (cmd === 'github') {
      out = `GitHub @NazmulHasan7 | Public Repos: ${githubUser?.public_repos ?? 'Active'} | Followers: ${githubUser?.followers ?? '—'}`;
    } else if (cmd === 'contact') {
      out = `Email: ${portfolioData.email}\nLinkedIn: ${portfolioData.links.linkedin}`;
    }

    setTermHistory((prev) => [...prev, { cmd: rawCmd.trim(), out }]);
  };

  const handleTermSubmit = (e) => {
    e.preventDefault();
    runCommand(termInput);
    setTermInput('');
  };

  const githubStats = useMemo(() => {
    const vals = Object.values(githubCounts);
    const total = vals.reduce((acc, v) => acc + v, 0);
    const activeDays = vals.filter((v) => v > 0).length;
    const peakDay = vals.length ? Math.max(...vals) : 0;
    return { total, activeDays, peakDay };
  }, [githubCounts]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(portfolioData.projects.map((p) => p.category)))],
    []
  );

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return portfolioData.projects;
    return portfolioData.projects.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    const errors = {};
    const nameTrimmed = formData.name.trim();
    const emailTrimmed = formData.email.trim();
    const subjectTrimmed = formData.subject.trim();
    const msgTrimmed = formData.message.trim();

    if (nameTrimmed.length < 2) {
      errors.name = 'Please enter your name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (subjectTrimmed.length > 0 && subjectTrimmed.length < 3) {
      errors.subject = 'Subject must be at least 3 characters.';
    }
    if (msgTrimmed.length < 10) {
      errors.message = 'Please enter a message of at least 10 characters.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setContactStatus(null);
      return;
    }

    setFormErrors({});
    setSubmitting(true);
    setContactStatus(null);

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${portfolioData.contactEmail}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: nameTrimmed,
          email: emailTrimmed,
          _subject: subjectTrimmed || `Portfolio Inquiry from ${nameTrimmed}`,
          message: msgTrimmed,
          _template: 'table',
        }),
      });
      const data = await res.json();
      if (!res.ok || data.success === 'false' || data.success === false) {
        throw new Error(data.message || 'Failed to send message');
      }
      setContactStatus({
        type: 'success',
        text: `Message sent directly to ${portfolioData.contactEmail}!`,
      });
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setContactStatus({
        type: 'error',
        text: err.message || `Could not send automatically. Please email ${portfolioData.contactEmail} directly.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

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
            <a href="#education">Education</a>
            <a href="#gallery">Milestones</a>
            <a href="#contact">Contact</a>
          </nav>

          <div className="nav-actions">
            <a className="icon-btn" href={portfolioData.links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <Linkedin size={16} />
            </a>
            <a className="icon-btn" href={portfolioData.links.github} target="_blank" rel="noreferrer" aria-label="GitHub">
              <Github size={16} />
            </a>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle theme"
              title="Toggle Dark / Light Mode"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero with Interactive Terminal */}
        <section className="hero">
          <div className="container">
            <div className="hero-grid">
              <div>
                <div className="hero-identity">
                  <div
                    className="avatar-ring"
                    onClick={() =>
                      !avatarError &&
                      setPreviewImage({ src: portfolioData.avatarUrl, title: portfolioData.name })
                    }
                    title={!avatarError ? 'Click to preview photo' : undefined}
                  >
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
                  <div>
                    <div className="hero-name">{portfolioData.name}</div>
                    <div className="status-pill">
                      <span className="pulse-dot" />
                      <span>Senior System Engineer @ Nagad</span>
                    </div>
                  </div>
                </div>

                {/* <h1>
                  Building Reliable <span className="gradient-text">Backend Services</span> and Operational Automations
                </h1> */}

                <p className="hero-subtitle">{portfolioData.subtitle}</p>
                <p className="hero-summary">{portfolioData.summary}</p>

                <div className="hero-ctas">
                  <a href="#projects" className="btn btn-primary">
                    <Code2 size={16} />
                    <span>Explore Projects</span>
                  </a>
                  <a href="#coding-profiles" className="btn btn-secondary">
                    <Terminal size={16} />
                    <span>GitHub &amp; LeetCode</span>
                  </a>
                  <a href="#contact" className="btn btn-secondary">
                    <Mail size={16} />
                    <span>Contact Me</span>
                  </a>
                </div>
              </div>

              {/* Interactive Terminal */}
              <div className="terminal-card">
                <div className="terminal-header">
                  <div className="terminal-dots">
                    <span style={{ background: '#ef4444' }} />
                    <span style={{ background: '#f59e0b' }} />
                    <span style={{ background: '#10b981' }} />
                  </div>
                  <span className="terminal-title">nazmul@portfolio:~</span>
                </div>

                <div className="terminal-quick">
                  {['whoami', 'awards', 'experience', 'projects', 'leetcode', 'github', 'clear'].map((cmd) => (
                    <button key={cmd} type="button" className="cmd-chip" onClick={() => runCommand(cmd)}>
                      {cmd}
                    </button>
                  ))}
                </div>

                <div className="terminal-output">
                  {termHistory.map((item, idx) => (
                    <div key={idx}>
                      <div className="term-line-cmd">$ {item.cmd}</div>
                      <div className="term-line-out">{item.out}</div>
                    </div>
                  ))}
                  <div ref={termEndRef} />
                </div>

                <form className="terminal-input-row" onSubmit={handleTermSubmit}>
                  <span className="terminal-prompt">$</span>
                  <input
                    className="terminal-input"
                    value={termInput}
                    onChange={(e) => setTermInput(e.target.value)}
                    placeholder="Type command (e.g. help, awards, github)..."
                    aria-label="Interactive terminal input"
                  />
                </form>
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
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{award.description}</p>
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
                    <h3>LeetCode Activity (@nazmulhasan7)</h3>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      Problem Solving Breakdown &amp; 52-Week Heatmap
                    </div>
                  </div>
                  <span className="live-chip">{leetcodeLive ? '● LIVE' : 'VERIFIED'}</span>
                </div>

                <div className="stat-row">
                  <div className="stat-box">
                    <div className="stat-num">{leetcode.totalSolved ?? 1452}</div>
                    <div className="stat-lbl">Solved</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-num">#{leetcode.ranking ?? 9912}</div>
                    <div className="stat-lbl">Global Rank</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-num">{leetcode.acceptanceRate ? `${leetcode.acceptanceRate}%` : 'Java'}</div>
                    <div className="stat-lbl">{leetcode.acceptanceRate ? 'Acceptance' : 'Primary'}</div>
                  </div>
                </div>

                <div className="diff-bar-wrap" style={{ marginBottom: '1rem' }}>
                  <div className="diff-row">
                    <span className="diff-label" style={{ color: 'var(--green)' }}>Easy</span>
                    <div className="diff-track">
                      <div
                        className="diff-fill"
                        style={{
                          width: `${Math.round(((leetcode.easySolved ?? 545) / (leetcode.totalEasy ?? 979)) * 100)}%`,
                          background: 'var(--green)',
                        }}
                      />
                    </div>
                    <span>{leetcode.easySolved ?? 545} / {leetcode.totalEasy ?? 979}</span>
                  </div>
                  <div className="diff-row">
                    <span className="diff-label" style={{ color: 'var(--gold)' }}>Medium</span>
                    <div className="diff-track">
                      <div
                        className="diff-fill"
                        style={{
                          width: `${Math.round(((leetcode.mediumSolved ?? 841) / (leetcode.totalMedium ?? 2160)) * 100)}%`,
                          background: 'var(--gold)',
                        }}
                      />
                    </div>
                    <span>{leetcode.mediumSolved ?? 841} / {leetcode.totalMedium ?? 2160}</span>
                  </div>
                  <div className="diff-row">
                    <span className="diff-label" style={{ color: 'var(--red)' }}>Hard</span>
                    <div className="diff-track">
                      <div
                        className="diff-fill"
                        style={{
                          width: `${Math.round(((leetcode.hardSolved ?? 66) / (leetcode.totalHard ?? 999)) * 100)}%`,
                          background: 'var(--red)',
                        }}
                      />
                    </div>
                    <span>{leetcode.hardSolved ?? 66} / {leetcode.totalHard ?? 999}</span>
                  </div>
                </div>

                <div className="activity-graph-box">
                  <ActivityHeatmap dateCounts={leetcodeCounts} year={lcYear} onYearChange={setLcYear} loading={lcLoading} />
                </div>

                <a href={portfolioData.links.leetcode} target="_blank" rel="noreferrer" className="project-link">
                  <span>View LeetCode Profile</span>
                  <ExternalLink size={14} />
                </a>
              </article>

              <article className="glass-card">
                <div className="profile-head">
                  <div>
                    <h3>GitHub Activity (@NazmulHasan7)</h3>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      {githubUser?.bio || 'Contributions & 52-Week Activity Heatmap'}
                    </div>
                  </div>
                  <span className="live-chip">{githubLive ? '● LIVE' : 'HEATMAP'}</span>
                </div>

                <div className="stat-row">
                  <div className="stat-box">
                    <div className="stat-num">{githubStats.total || '—'}</div>
                    <div className="stat-lbl">Contributions</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-num">{githubStats.activeDays || '—'}</div>
                    <div className="stat-lbl">Active Days</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-num">{githubUser?.public_repos ?? githubStats.peakDay}</div>
                    <div className="stat-lbl">{githubUser?.public_repos ? 'Public Repos' : 'Peak Day'}</div>
                  </div>
                </div>

                <div className="diff-bar-wrap" style={{ marginBottom: '1rem' }}>
                  <div className="diff-row">
                    <span className="diff-label" style={{ color: 'var(--accent)' }}>Consistency</span>
                    <div className="diff-track">
                      <div
                        className="diff-fill"
                        style={{
                          width: `${Math.min(100, Math.round((githubStats.activeDays / 365) * 100))}%`,
                          background: 'var(--accent)',
                        }}
                      />
                    </div>
                    <span>{githubStats.activeDays} / 365d</span>
                  </div>
                  <div className="diff-row">
                    <span className="diff-label" style={{ color: 'var(--gold)' }}>Peak Day</span>
                    <div className="diff-track">
                      <div
                        className="diff-fill"
                        style={{
                          width: `${Math.min(100, githubStats.peakDay * 7)}%`,
                          background: 'var(--gold)',
                        }}
                      />
                    </div>
                    <span>{githubStats.peakDay} commits</span>
                  </div>
                  <div className="diff-row">
                    <span className="diff-label" style={{ color: 'var(--green)' }}>Daily Avg</span>
                    <div className="diff-track">
                      <div
                        className="diff-fill"
                        style={{
                          width: `${githubStats.activeDays ? Math.min(100, Math.round((githubStats.total / githubStats.activeDays) * 18)) : 0}%`,
                          background: 'var(--green)',
                        }}
                      />
                    </div>
                    <span>{githubStats.activeDays ? (githubStats.total / githubStats.activeDays).toFixed(1) : '0'} / day</span>
                  </div>
                </div>

                <div className="activity-graph-box">
                  <ActivityHeatmap dateCounts={githubCounts} year={ghYear} onYearChange={setGhYear} />
                </div>

                <a href={portfolioData.links.github} target="_blank" rel="noreferrer" className="project-link">
                  <span>View GitHub Profile</span>
                  <ExternalLink size={14} />
                </a>
              </article>
            </div>
          </div>
        </section>

        {/* Work Experience Timeline */}
        <section id="experience" className="section">
          <div className="container">
            <div className="section-header">
              <div className="section-kicker">// Career Trajectory</div>
              <h2 className="section-title">Work Experience Timeline</h2>
            </div>

            <div className="timeline">
              {portfolioData.experiences.map((exp) => (
                <div key={`${exp.role}-${exp.period}`} className="timeline-item">
                  <span className={`timeline-node ${exp.current ? 'active' : ''}`} />
                  <article className={`glass-card exp-card ${exp.current ? 'current' : ''}`}>
                    <div className="exp-top">
                      <div>
                        <h3 className="exp-role">{exp.role}</h3>
                        <div className="exp-company">{exp.company} — {exp.location}</div>
                      </div>
                      <span className="exp-period">{exp.period}</span>
                    </div>
                    <ul className="exp-list">
                      {exp.highlights.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                    <div className="tag-row">
                      {exp.tags.map((tag) => <span key={tag} className="tag">{tag}</span>)}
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

            <div className="filter-bar">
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
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{project.description}</p>
                    {project.impact && <div className="project-impact">⚡ {project.impact}</div>}
                  </div>
                  <div className="tag-row">
                    {project.tech.map((t) => <span key={t} className="tag">{t}</span>)}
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
                    {group.items.map((item) => <span key={item} className="tag">{item}</span>)}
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
                        <h3>{edu.institution}</h3>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{edu.degree}</div>
                      </div>
                      <span className="exp-period">{edu.period}</span>
                    </div>
                    <div className="tag-row" style={{ marginTop: '0.6rem' }}>
                      <span className="tag">{edu.grade}</span>
                      <span className="tag">{edu.location}</span>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Gallery */}
        <section id="gallery" className="section">
          <div className="container">
            <div className="section-header">
              <div className="section-kicker">// Visual Highlights</div>
              <h2 className="section-title">Moments &amp; Milestones</h2>
            </div>

            <div className="gallery-grid">
              {portfolioData.gallery.map((item) => (
                <article key={item.title} className="glass-card gallery-card">
                  <div
                    className="gallery-media"
                    onClick={() =>
                      !galleryErrors[item.imageUrl] &&
                      setPreviewImage({ src: item.imageUrl, title: item.title })
                    }
                    title={!galleryErrors[item.imageUrl] ? 'Click to preview full image' : undefined}
                  >
                    <span className="gallery-tag">{item.tag}</span>
                    {!galleryErrors[item.imageUrl] ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        onError={() => setGalleryErrors((prev) => ({ ...prev, [item.imageUrl]: true }))}
                      />
                    ) : (
                      <div className="gallery-placeholder">
                        <Camera size={22} />
                        <span>Add photo at {item.imageUrl.replace('./', 'public/')}</span>
                      </div>
                    )}
                  </div>
                  <div className="gallery-body">
                    <h3 style={{ fontSize: '1.02rem', marginBottom: '0.3rem' }}>{item.title}</h3>
                    <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{item.caption}</p>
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
                <a className="contact-item" href={`mailto:${portfolioData.email}`}>
                  <Mail size={17} />
                  <span>{portfolioData.email}</span>
                </a>
                <div className="contact-item">
                  <MapPin size={17} />
                  <span>{portfolioData.location}</span>
                </div>
                <a className="contact-item" href={portfolioData.links.linkedin} target="_blank" rel="noreferrer">
                  <Linkedin size={17} />
                  <span>LinkedIn Profile</span>
                </a>
                <a className="contact-item" href={portfolioData.links.github} target="_blank" rel="noreferrer">
                  <Github size={17} />
                  <span>GitHub (@NazmulHasan7)</span>
                </a>
                <a className="contact-item" href={portfolioData.links.leetcode} target="_blank" rel="noreferrer">
                  <Terminal size={17} />
                  <span>LeetCode (@nazmulhasan7)</span>
                </a>
              </div>

              <form className="glass-card" onSubmit={handleContactSubmit} noValidate>
                <h3 style={{ marginBottom: '0.95rem' }}>Send a Message</h3>
                <div className="form-group">
                  <label htmlFor="name">Your Name</label>
                  <input
                    id="name"
                    className={formErrors.name ? 'input-invalid' : ''}
                    value={formData.name}
                    onChange={(e) => {
                      setFormData({ ...formData, name: e.target.value });
                      if (formErrors.name) setFormErrors({ ...formErrors, name: null });
                    }}
                    placeholder="Enter your name"
                  />
                  {formErrors.name && <span className="field-error">{formErrors.name}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                    id="email"
                    type="email"
                    className={formErrors.email ? 'input-invalid' : ''}
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value });
                      if (formErrors.email) setFormErrors({ ...formErrors, email: null });
                    }}
                    placeholder="you@example.com"
                  />
                  {formErrors.email && <span className="field-error">{formErrors.email}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="subject">Subject</label>
                  <input
                    id="subject"
                    className={formErrors.subject ? 'input-invalid' : ''}
                    value={formData.subject}
                    onChange={(e) => {
                      setFormData({ ...formData, subject: e.target.value });
                      if (formErrors.subject) setFormErrors({ ...formErrors, subject: null });
                    }}
                    placeholder="Opportunity or inquiry"
                  />
                  {formErrors.subject && <span className="field-error">{formErrors.subject}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="message">Message</label>
                  <textarea
                    id="message"
                    rows={4}
                    className={formErrors.message ? 'input-invalid' : ''}
                    value={formData.message}
                    onChange={(e) => {
                      setFormData({ ...formData, message: e.target.value });
                      if (formErrors.message) setFormErrors({ ...formErrors, message: null });
                    }}
                    placeholder="Write your message..."
                  />
                  {formErrors.message && <span className="field-error">{formErrors.message}</span>}
                </div>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  <Send size={15} />
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                </button>
                {contactStatus && (
                  <div
                    className="form-status"
                    style={
                      contactStatus.type === 'error'
                        ? { borderColor: 'var(--red)', color: 'var(--red)', background: 'rgba(239, 68, 68, 0.1)' }
                        : undefined
                    }
                  >
                    {contactStatus.text}
                  </div>
                )}
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner" style={{ justifyContent: 'center', textAlign: 'center' }}>
          <div>© {new Date().getFullYear()} • Developed with ❤️ by {portfolioData.name}</div>
        </div>
      </footer>

      {previewImage && (
        <div className="lightbox-backdrop" onClick={() => setPreviewImage(null)}>
          <div className="lightbox-box" onClick={(e) => e.stopPropagation()}>
            <img src={previewImage.src} alt={previewImage.title} className="lightbox-img" />
            <div className="lightbox-bar">
              <span>{previewImage.title}</span>
              <button type="button" className="lightbox-close" onClick={() => setPreviewImage(null)}>
                Close (Esc)
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
