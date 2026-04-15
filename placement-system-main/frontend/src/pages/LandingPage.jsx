import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

const SLIDES = [
  { tag: 'For Students', headline: 'Your next opportunity is one application away.', sub: 'Browse curated job listings, apply directly, track your interviews, and manage offers — all from one dashboard built for MCA students at JIMS.' },
  { tag: 'For Companies', headline: 'Recruit from JIMS\'s brightest MCA talent.', sub: 'Post detailed job descriptions, shortlist candidates, schedule rounds, and complete placement drives with structured reporting.' },
  { tag: 'For Coordinators', headline: 'Placement season, finally under control.', sub: 'No more spreadsheets. Approve companies, monitor statistics, manage student accounts, and get real-time reports — all in one platform.' },
];

const FEATURES = [
  { title: 'Smart Job Listings',    desc: 'Companies post JDs with eligibility criteria. Students see only roles they qualify for.',                       color: '#1D4ED8' },
  { title: 'Interview Scheduling',  desc: 'HR schedules rounds on the platform. Students receive instant notifications with all details.',                 color: '#2563EB' },
  { title: 'Offer Management',      desc: 'Accept, decline, or raise queries on offers directly within the portal. Full history maintained.',              color: '#3B82F6' },
  { title: 'Live Analytics',        desc: 'Coordinators see real-time stats — placements, applications, rejection rates, and company performance.',        color: '#2563EB' },
  { title: 'Role-Based Access',     desc: 'Students, HR, coordinators, and admin each see exactly what they need — nothing more.',                         color: '#1D4ED8' },
  { title: 'Application Timeline',  desc: 'Students track every stage with timestamps. No more chasing HR for status updates.',                            color: '#2563EB' },
];

const STEPS = [
  { n: '01', title: 'Company registers',     desc: 'HR creates a company profile. Placement coordinator reviews and approves within 1–2 days.' },
  { n: '02', title: 'JD published',          desc: 'HR posts job descriptions with eligibility, packages, and round-by-round selection process.' },
  { n: '03', title: 'Students apply',        desc: 'Eligible students apply with their profile. System flags if they don\'t meet criteria.' },
  { n: '04', title: 'Rounds and interviews', desc: 'HR shortlists, schedules interview rounds, and marks results with feedback after each round.' },
  { n: '05', title: 'Offer issued',          desc: 'Selected students receive formal offers. They accept, decline, or raise questions on the portal.' },
  { n: '06', title: 'Report and close',      desc: 'HR submits a structured placement report. Coordinator acknowledges to formally close the drive.' },
];

export default function LandingPage() {
  const [slide,    setSlide]    = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const timer = useRef();

  useEffect(() => {
    timer.current = setInterval(() => setSlide(p => (p + 1) % SLIDES.length), 5500);
    return () => clearInterval(timer.current);
  }, []);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', h);
    return () => window.removeEventListener('scroll', h);
  }, []);
  const go = (d) => { clearInterval(timer.current); setSlide(p => (p + d + SLIDES.length) % SLIDES.length); };
  const s = SLIDES[slide];

  return (
    <div style={{ fontFamily: 'Inter, system-ui, sans-serif', background: '#fff', color: '#1C2B3A', overflowX: 'hidden' }}>

      {/* Navbar */}
      <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, background: scrolled ? '#1D4ED8' : 'transparent', borderBottom: scrolled ? '1px solid rgba(255,255,255,.1)' : 'none', transition: 'background .3s' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 28px', height: 58, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontFamily: 'Bodoni Moda, serif', fontSize: 20, fontWeight: 700, color: '#F5FF00', fontStyle: 'italic', letterSpacing: '.01em' }}>
            Placement Connect
          </div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <Link to="/login" style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,.8)', textDecoration: 'none' }}>Sign in</Link>
            <Link to="/register/student" style={{ background: '#F5FF00', color: '#0A0E14', padding: '8px 18px', borderRadius: 4, fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>
              Get started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ background: '#1D4ED8', minHeight: '100vh', display: 'flex', alignItems: 'center', paddingTop: 58, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px)', backgroundSize: '40px 40px', pointerEvents: 'none' }} />
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '64px 28px 100px', position: 'relative', zIndex: 1, width: '100%' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, border: '1px solid rgba(251,249,0,.3)', borderRadius: 2, padding: '4px 14px', marginBottom: 28 }}>
            <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#F5FF00' }} />
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.09em', textTransform: 'uppercase', color: '#F5FF00' }}>{s.tag}</span>
          </div>
          <h1 style={{ fontFamily: 'Bodoni Moda, serif', fontSize: 'clamp(30px,5vw,58px)', fontWeight: 700, color: '#fff', lineHeight: 1.15, marginBottom: 20, maxWidth: 680, fontStyle: 'italic' }}>
            {s.headline}
          </h1>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,.6)', maxWidth: 520, lineHeight: 1.8, marginBottom: 40 }}>{s.sub}</p>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <Link to="/register/student" style={{ background: '#F5FF00', color: '#0A0E14', padding: '13px 28px', borderRadius: 4, fontSize: 15, fontWeight: 700, textDecoration: 'none' }}>
              Student Portal
            </Link>
            <Link to="/register/company" style={{ background: 'transparent', color: '#fff', padding: '13px 28px', borderRadius: 4, fontSize: 15, fontWeight: 600, textDecoration: 'none', border: '1px solid rgba(255,255,255,.3)' }}>
              Company Portal
            </Link>
            <Link to="/login" style={{ color: 'rgba(255,255,255,.5)', padding: '13px 12px', fontSize: 14, textDecoration: 'none' }}>Sign in</Link>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 52 }}>
            <button onClick={() => go(-1)} style={{ width: 32, height: 32, borderRadius: 2, border: '1px solid rgba(255,255,255,.2)', background: 'transparent', color: 'rgba(255,255,255,.6)', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>‹</button>
            {SLIDES.map((_, i) => <div key={i} onClick={() => { clearInterval(timer.current); setSlide(i); }} style={{ width: i === slide ? 24 : 6, height: 6, borderRadius: 3, background: i === slide ? '#F5FF00' : 'rgba(255,255,255,.2)', cursor: 'pointer', transition: 'all .3s' }} />)}
            <button onClick={() => go(1)} style={{ width: 32, height: 32, borderRadius: 2, border: '1px solid rgba(255,255,255,.2)', background: 'transparent', color: 'rgba(255,255,255,.6)', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>›</button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ background: '#1E3A8A', padding: '0' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 28px', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)' }}>
          {[['2000+','Students Placed'],['150+','Partner Companies'],['95%','Placement Rate'],['8 LPA','Average Package']].map(([v,l],i) => (
            <div key={l} style={{ padding: '28px 20px', textAlign: 'center', borderRight: i < 3 ? '1px solid rgba(255,255,255,.07)' : 'none' }}>
              <div style={{ fontFamily: 'Bodoni Moda, serif', fontSize: 32, fontWeight: 700, color: '#F5FF00' }}>{v}</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,.45)', marginTop: 4, textTransform: 'uppercase', letterSpacing: '.06em' }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Problem */}
      <div style={{ background: '#F8FAFC', padding: '80px 28px', borderTop: '1px solid #E4E8ED' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={sLabel}>The Problem</div>
          <h2 style={{ fontFamily: 'Bodoni Moda, serif', fontSize: 36, fontWeight: 700, color: '#0A0E14', marginBottom: 40, fontStyle: 'italic' }}>Placement season was broken</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 18 }}>
            {[
              ['WhatsApp applications', 'Students applied via WhatsApp and email. No tracking, no confirmation, no audit trail.'],
              ['Spreadsheet chaos',     'Coordinators maintained placement data in spreadsheets that were always out of date.'],
              ['Manual follow-ups',     'HR teams called each student individually for every interview round and status update.'],
              ['No consolidated data',  'No structured report on total placements, packages, feedback, or company performance.'],
            ].map(([t,d]) => (
              <div key={t} style={{ background: '#fff', border: '1px solid #E4E8ED', borderLeft: '3px solid #BD6E6D', borderRadius: 8, padding: '20px 18px' }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#0A0E14', marginBottom: 8 }}>{t}</div>
                <div style={{ fontSize: 13, color: '#5A6A7A', lineHeight: 1.7 }}>{d}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 32, background: '#1D4ED8', color: '#F5FF00', borderRadius: 6, padding: '14px 24px', display: 'inline-block', fontSize: 14, fontWeight: 700, letterSpacing: '.01em' }}>
            Placement Connect resolves all of this.
          </div>
        </div>
      </div>

      {/* Features */}
      <div style={{ background: '#fff', padding: '80px 28px', borderTop: '1px solid #E4E8ED' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={sLabel}>Platform Features</div>
          <h2 style={{ fontFamily: 'Bodoni Moda, serif', fontSize: 36, fontWeight: 700, color: '#0A0E14', marginBottom: 40, fontStyle: 'italic' }}>Everything in one place</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 16 }}>
            {FEATURES.map(({ title, desc, color }) => (
              <div key={title} style={{ background: '#EFF6FF', border: '1px solid #E4E8ED', borderTop: `3px solid ${color}`, borderRadius: 8, padding: '22px 20px' }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#0A0E14', marginBottom: 8 }}>{title}</div>
                <div style={{ fontSize: 13, color: '#5A6A7A', lineHeight: 1.7 }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Process */}
      <div style={{ background: '#F8FAFC', padding: '80px 28px', borderTop: '1px solid #E4E8ED' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={sLabel}>How It Works</div>
          <h2 style={{ fontFamily: 'Bodoni Moda, serif', fontSize: 36, fontWeight: 700, color: '#0A0E14', marginBottom: 44, fontStyle: 'italic' }}>The placement process</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 28 }}>
            {STEPS.map(({ n, title, desc }) => (
              <div key={n} style={{ display: 'flex', gap: 18 }}>
                <div style={{ fontFamily: 'Bodoni Moda, serif', fontSize: 40, fontWeight: 700, color: '#E4E8ED', lineHeight: 1, flexShrink: 0 }}>{n}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: '#0A0E14', marginBottom: 6 }}>{title}</div>
                  <div style={{ fontSize: 13, color: '#5A6A7A', lineHeight: 1.7 }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* About */}
      <div style={{ background: '#fff', padding: '80px 28px', borderTop: '1px solid #E4E8ED' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>
          <div>
            <div style={sLabel}>About JIMS</div>
            <h2 style={{ fontFamily: 'Bodoni Moda, serif', fontSize: 29, fontWeight: 700, color: '#0A0E14', marginBottom: 20, fontStyle: 'italic' }}>Jagan Institute of Management Studies</h2>
            <p style={{ fontSize: 14, color: '#5A6A7A', lineHeight: 1.85, marginBottom: 14 }}>
              A premier technical institution in Delhi, affiliated with Guru Gobind Singh Indraprastha University. The MCA programme trains students in software development, databases, and emerging technologies.
            </p>
            <p style={{ fontSize: 14, color: '#5A6A7A', lineHeight: 1.85, marginBottom: 24 }}>
              The Training & Placement cell partners with companies across IT, finance, and consulting — ensuring every graduating student has structured access to the best available opportunities.
            </p>
            {['Affiliated with GGSIPU, Delhi','NAAC A+ accredited institution','Strong alumni network','Dedicated T&P cell with 2 coordinators'].map(p => (
              <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#1C2B3A', marginBottom: 10 }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#1D4ED8', flexShrink: 0 }} />
                {p}
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {[['Est.','2000'],['Campus','25 Acres'],['MCA Students','200+'],['Avg. Salary','8 LPA'],['Recruiters','150+'],['Placement','95%']].map(([l,v]) => (
              <div key={l} style={{ background: '#EFF6FF', border: '1px solid #E4E8ED', borderRadius: 10, padding: '20px 16px', textAlign: 'center' }}>
                <div style={{ fontFamily: 'Bodoni Moda, serif', fontSize: 26, fontWeight: 700, color: '#1D4ED8' }}>{v}</div>
                <div style={{ fontSize: 11, color: '#92A0AE', marginTop: 4, textTransform: 'uppercase', letterSpacing: '.05em' }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Who uses */}
      <div style={{ background: '#1D4ED8', padding: '80px 28px', borderTop: '1px solid rgba(255,255,255,.08)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ ...sLabel, color: '#F5FF00', borderColor: 'rgba(251,249,0,.3)' }}>Roles</div>
          <h2 style={{ fontFamily: 'Bodoni Moda, serif', fontSize: 36, fontWeight: 700, color: '#fff', marginBottom: 40, fontStyle: 'italic' }}>Built for every stakeholder</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: 18 }}>
            {[
              { role: 'Students',     desc: 'Apply to jobs, attend interviews, and manage offers from one dashboard.', accent: '#F5FF00' },
              { role: 'Company HR',   desc: 'Post JDs, review applications, schedule rounds, and submit drive reports.',  accent: '#BD6E6D' },
              { role: 'Coordinators', desc: 'Approve companies, manage student accounts, and oversee placement data.',   accent: '#9DC4DF' },
              { role: 'Admin',        desc: 'Manage roles, create coordinator accounts, and maintain the platform.',     accent: '#B8C4CE' },
            ].map(({ role, desc, accent }) => (
              <div key={role} style={{ background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)', borderTop: `3px solid ${accent}`, borderRadius: 8, padding: '22px 18px' }}>
                <div style={{ fontWeight: 700, fontSize: 15, color: '#fff', marginBottom: 10 }}>{role}</div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,.55)', lineHeight: 1.7 }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div style={{ background: '#1E3A8A', padding: '80px 28px', textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'Bodoni Moda, serif', fontSize: 40, fontWeight: 700, color: '#fff', marginBottom: 14, fontStyle: 'italic' }}>Ready to get placed?</h2>
        <p style={{ fontSize: 15, color: 'rgba(255,255,255,.55)', marginBottom: 36, maxWidth: 440, margin: '0 auto 36px', lineHeight: 1.7 }}>
          Join the MCA students who have already started their placement journey on Placement Connect.
        </p>
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register/student" style={{ background: '#F5FF00', color: '#0A0E14', padding: '14px 32px', borderRadius: 4, fontSize: 15, fontWeight: 700, textDecoration: 'none' }}>
            Register as Student
          </Link>
          <Link to="/login" style={{ background: 'transparent', color: '#fff', padding: '14px 28px', borderRadius: 4, fontSize: 15, fontWeight: 600, textDecoration: 'none', border: '1px solid rgba(255,255,255,.25)' }}>
            Sign in to portal
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer style={{ background: '#0A0E14', padding: '28px', textAlign: 'center' }}>
        <div style={{ fontFamily: 'Bodoni Moda, serif', fontSize: 16, fontWeight: 700, color: '#F5FF00', fontStyle: 'italic', marginBottom: 8 }}>Placement Connect</div>
        <div style={{ fontSize: 12, color: 'rgba(255,255,255,.3)' }}>JIMS · Rohini Sector - 5, Delhi 110085</div>
        <div style={{ fontSize: 11, color: 'rgba(255,255,255,.18)', marginTop: 6 }}>© {new Date().getFullYear()} · Built for the MCA Programme</div>
      </footer>
    </div>
  );
}

const sLabel = { fontSize: 11, fontWeight: 700, letterSpacing: '.09em', textTransform: 'uppercase', color: '#3B82F6', display: 'block', marginBottom: 10 };
