import { useState, useEffect, useRef } from 'react';
import api from '../../utils/api';

/* ── Badge config ── */
const BC = {
  Elite:  { g: 'linear-gradient(135deg,#0F172A,#2563EB)', t: '#F5FF00', i: '◆' },
  Gold:   { g: 'linear-gradient(135deg,#451A03,#D97706)', t: '#FEF3C7', i: '▲' },
  Silver: { g: 'linear-gradient(135deg,#1E293B,#64748B)', t: '#F1F5F9', i: '●' },
  Bronze: { g: 'linear-gradient(135deg,#3B1A0A,#9A3412)', t: '#FED7AA', i: '◇' },
};

const BadgePill = ({ badge }) => {
  if (!badge || !BC[badge]) return null;
  const b = BC[badge];
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: b.g, color: b.t, padding: '2px 9px', borderRadius: 4, fontSize: 11, fontWeight: 700, fontStyle: 'italic', fontFamily: 'Bodoni Moda,serif', letterSpacing: '.02em' }}>
      {b.i} {badge}
    </span>
  );
};

/* ── Main component ── */
const DoppelgangerPopper = () => {
  const [data,      setData]      = useState(null);          // doppelganger data
  const [open,      setOpen]      = useState(false);         // card open
  const [tab,       setTab]       = useState('profile');     // profile | alternates
  const [loading,   setLoading]   = useState(false);
  const [unlocked,  setUnlocked]  = useState(false);         // has selection
  const [reason,    setReason]    = useState('');
  const [linkedin,  setLinkedin]  = useState('');
  const cardRef = useRef();

  useEffect(() => {
    // Fetch on mount — lightweight, cached server-side
    setLoading(true);
    api.get('/students/doppelganger')
      .then(({ data: d }) => {
        if (d.doppelganger) { setData(d.doppelganger); setUnlocked(true); }
        else { setReason(d.reason || ''); setUnlocked(false); }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Close on outside click
  useEffect(() => {
    const h = e => { if (cardRef.current && !cardRef.current.contains(e.target)) setOpen(false); };
    if (open) document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);

  if (loading) return null;

  return (
    <>
      {/* ── Floating trigger button ── */}
      <button
        onClick={() => setOpen(p => !p)}
        title={unlocked ? 'View your Digital Doppelgänger' : 'Doppelgänger — keep applying to unlock'}
        style={{
          ...FAB,
          background: unlocked
            ? 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 60%, #2563EB 100%)'
            : '#334155',
          boxShadow: unlocked
            ? '0 4px 20px rgba(37,99,235,.45), 0 0 0 2px rgba(245,255,0,.25)'
            : '0 4px 12px rgba(15,23,42,.25)',
          animation: unlocked && !open ? 'doppler-pulse 3s ease-in-out infinite' : 'none',
        }}>
        <DoppelIcon />
        {unlocked && <div style={NOTIF_DOT} />}
      </button>

      {/* ── Profile card ── */}
      {open && (
        <div ref={cardRef} style={CARD}>
          {unlocked && data ? (
            <ProfileCard
              data={data} tab={tab} setTab={setTab}
              linkedin={linkedin} setLinkedin={setLinkedin}
            />
          ) : (
            <LockedCard reason={reason} />
          )}
        </div>
      )}

      <style>{`
        @keyframes doppler-pulse {
          0%,100% { box-shadow: 0 4px 20px rgba(37,99,235,.45), 0 0 0 2px rgba(245,255,0,.25); }
          50%      { box-shadow: 0 4px 28px rgba(37,99,235,.65), 0 0 0 5px rgba(245,255,0,.12); }
        }
      `}</style>
    </>
  );
};

/* ── LinkedIn-style profile card ── */
const ProfileCard = ({ data, tab, setTab, linkedin, setLinkedin }) => {
  const { initials, cgpa, dsScore, badge, skills, sharedSkills, linkedinUrl, department, batch, matchScore, skillSim, alternates } = data;

  const saveLinkedin = async () => {
    if (!linkedin.trim()) return;
    await api.put('/students/profile', { linkedinUrl: linkedin });
    setLinkedin('');
    alert('LinkedIn URL saved to your profile.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

      {/* Card header — LinkedIn cover photo style */}
      <div style={COVER}>
        <div style={COVER_PATTERN} />
        <div style={{ position: 'absolute', bottom: -24, left: 20 }}>
          <div style={AVATAR}>{initials}</div>
        </div>
        <div style={{ position: 'absolute', top: 12, right: 14, display: 'flex', gap: 8, alignItems: 'center' }}>
          <div style={MATCH_PILL}>{matchScore}% match</div>
          <div style={ML_PILL}>ML</div>
        </div>
      </div>

      {/* Identity block */}
      <div style={{ padding: '32px 20px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
          <div>
            <div style={{ fontFamily: 'Bodoni Moda,serif', fontStyle: 'italic', fontSize: 19, fontWeight: 700, color: '#0F172A' }}>
              Anonymous Mentor
            </div>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
              {department} &nbsp;·&nbsp; Batch {batch}
            </div>
          </div>
          {badge && <BadgePill badge={badge} />}
        </div>

        {/* ML match scores */}
        <div style={SCORE_ROW}>
          <Score label="Overall" value={matchScore + '%'} color="#2563EB" />
          <Score label="Skills" value={skillSim + '%'} color="#16A34A" />
          <Score label="CGPA" value={cgpa} color="#D97706" />
          {dsScore > 0 && <Score label="DS Score" value={dsScore} color="#7C3AED" />}
        </div>

        {/* Tabs */}
        <div style={TABS}>
          {['profile', 'alternates'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ ...TAB, color: tab === t ? '#2563EB' : '#94A3B8', borderBottom: tab === t ? '2px solid #2563EB' : '2px solid transparent', background: 'none', border: 'none', borderBottom: tab === t ? '2px solid #2563EB' : '2px solid transparent' }}>
              {t === 'profile' ? 'Profile' : `Alternates (${alternates?.length || 0})`}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 20px 20px' }}>
        {tab === 'profile' ? (
          <>
            {/* Shared skills */}
            {sharedSkills?.length > 0 && (
              <div style={SECTION}>
                <div style={SECTION_LABEL}>Skills you share</div>
                <div style={CHIP_ROW}>
                  {sharedSkills.map(s => (
                    <span key={s} style={{ ...CHIP, background: '#EFF6FF', border: '1px solid #BFDBFE', color: '#1D4ED8', fontWeight: 600 }}>{s}</span>
                  ))}
                </div>
              </div>
            )}

            {/* All skills */}
            {skills?.length > 0 && (
              <div style={SECTION}>
                <div style={SECTION_LABEL}>Full skill set</div>
                <div style={CHIP_ROW}>
                  {skills.map(s => (
                    <span key={s} style={CHIP}>{s}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Connect */}
            <div style={SECTION}>
              <div style={SECTION_LABEL}>Connect &amp; get guidance</div>
              {linkedinUrl ? (
                <a href={linkedinUrl} target="_blank" rel="noreferrer" style={LI_BTN}>
                  <LinkedInIcon /> Connect on LinkedIn
                </a>
              ) : (
                <div>
                  <p style={{ fontSize: 12, color: '#94A3B8', marginBottom: 8, lineHeight: 1.5 }}>
                    This mentor hasn't added their LinkedIn yet. Add yours so future students can find you.
                  </p>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input className="input" value={linkedin} onChange={e => setLinkedin(e.target.value)} placeholder="linkedin.com/in/yourname" style={{ flex: 1, fontSize: 12, padding: '7px 10px' }} />
                    <button className="btn btn-primary btn-sm" onClick={saveLinkedin}>Save</button>
                  </div>
                </div>
              )}
            </div>

            <div style={{ fontSize: 11, color: '#CBD5E1', textAlign: 'center', marginTop: 12 }}>
              Identity protected — only initials shown. Matched by ML.
            </div>
          </>
        ) : (
          /* Alternates */
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(!alternates || alternates.length === 0) ? (
              <div style={{ fontSize: 13, color: '#94A3B8', textAlign: 'center', padding: '20px 0' }}>No alternates available yet.</div>
            ) : alternates.map((a, i) => (
              <div key={i} style={ALT_CARD}>
                <div style={{ ...ALT_AVATAR }}>{a.initials}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>Mentor #{i + 2}</span>
                    {a.badge && <BadgePill badge={a.badge} />}
                    <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 700, color: '#2563EB' }}>{a.matchScore}%</span>
                  </div>
                  <div style={{ fontSize: 11, color: '#64748B' }}>CGPA {a.cgpa} · {a.sharedSkills?.length || 0} shared skills</div>
                  <div style={CHIP_ROW}>
                    {(a.skills || []).slice(0, 3).map(s => <span key={s} style={{ ...CHIP, fontSize: 10 }}>{s}</span>)}
                  </div>
                </div>
                {a.linkedinUrl && (
                  <a href={a.linkedinUrl} target="_blank" rel="noreferrer" style={{ color: '#0A66C2', display: 'flex', alignItems: 'center' }} title="Connect on LinkedIn">
                    <LinkedInIcon />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const LockedCard = ({ reason }) => (
  <div style={{ padding: '32px 24px', textAlign: 'center' }}>
    <div style={{ fontSize: 48, marginBottom: 16, opacity: .3 }}>🔮</div>
    <div style={{ fontFamily: 'Bodoni Moda,serif', fontStyle: 'italic', fontSize: 18, fontWeight: 700, color: '#0F172A', marginBottom: 10 }}>
      Digital Doppelgänger
    </div>
    <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.65, marginBottom: 16 }}>
      {reason || 'Apply to jobs to unlock your ML-matched career mentor.'}
    </p>
    <div style={{ background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 10, padding: '14px 16px', fontSize: 12, color: '#94A3B8', textAlign: 'left', lineHeight: 1.8 }}>
      <div style={{ fontWeight: 700, color: '#475569', marginBottom: 4, fontSize: 11, textTransform: 'uppercase', letterSpacing: '.06em' }}>How it works</div>
      Unlocks when you get shortlisted. Our ML engine uses <strong>cosine similarity</strong> on skill vectors + weighted CGPA and DS score proximity to find your closest match among placed alumni.
    </div>
  </div>
);

/* ── Small helpers ── */
const Score = ({ label, value, color }) => (
  <div style={{ textAlign: 'center', flex: 1 }}>
    <div style={{ fontFamily: 'Bodoni Moda,serif', fontSize: 16, fontWeight: 700, color }}>{value}</div>
    <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: '#CBD5E1', marginTop: 2 }}>{label}</div>
  </div>
);

const LinkedInIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

const DoppelIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="7" r="4"/>
    <path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    <path d="M21 21v-2a4 4 0 0 0-3-3.87"/>
  </svg>
);

/* ── Styles ── */
const FAB = {
  position: 'fixed', bottom: 28, right: 28, zIndex: 400, width: 52, height: 52,
  width: 52, height: 52, borderRadius: '50%',
  border: 'none', cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  color: '#fff', transition: 'transform .2s, box-shadow .2s',
};

const NOTIF_DOT = {
  position: 'absolute', top: 2, right: 2,
  width: 12, height: 12, borderRadius: '50%',
  background: '#F5FF00', border: '2px solid #1E3A8A',
};

const CARD = {
  position: 'fixed', bottom: 90, right: 28, zIndex: 400,
  width: 440, maxHeight: '72vh',
  background: '#fff', borderRadius: 16, overflow: 'hidden',
  boxShadow: '0 20px 60px rgba(15,23,42,.22), 0 4px 16px rgba(15,23,42,.12)',
  border: '1.5px solid #E2E8F0',
  display: 'flex', flexDirection: 'column',
};

const COVER = {
  height: 80, position: 'relative', flexShrink: 0,
  background: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 55%, #2563EB 100%)',
  overflow: 'hidden',
};

const COVER_PATTERN = {
  position: 'absolute', inset: 0,
  backgroundImage: 'radial-gradient(rgba(255,255,255,.06) 1px, transparent 1px)',
  backgroundSize: '18px 18px',
};

const AVATAR = {
  width: 52, height: 52, borderRadius: 12,
  background: 'linear-gradient(135deg, #1E3A8A, #3B82F6)',
  color: '#F5FF00', display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontFamily: 'Bodoni Moda,serif', fontSize: 20, fontWeight: 700,
  border: '3px solid #fff', boxShadow: '0 2px 8px rgba(15,23,42,.2)',
};

const MATCH_PILL = { background: 'rgba(245,255,0,.9)', color: '#0F172A', borderRadius: 4, padding: '2px 8px', fontSize: 11, fontWeight: 800 };
const ML_PILL    = { background: 'rgba(37,99,235,.85)', color: '#fff', borderRadius: 4, padding: '2px 7px', fontSize: 10, fontWeight: 800, letterSpacing: '.06em' };

const SCORE_ROW = { display: 'flex', gap: 0, background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 8, padding: '10px 6px', marginTop: 14, marginBottom: 0 };

const TABS = { display: 'flex', gap: 0, marginTop: 14, borderBottom: '1.5px solid #E2E8F0' };
const TAB  = { flex: 1, padding: '8px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer', textAlign: 'center', transition: 'color .13s', letterSpacing: '.01em' };

const SECTION       = { marginBottom: 16 };
const SECTION_LABEL = { fontSize: 10, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#94A3B8', marginBottom: 8 };
const CHIP_ROW      = { display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 4 };
const CHIP          = { padding: '3px 9px', background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: 4, fontSize: 12, color: '#475569', fontWeight: 500 };

const LI_BTN = {
  display: 'inline-flex', alignItems: 'center', gap: 8,
  background: '#0A66C2', color: '#fff', borderRadius: 8,
  padding: '9px 16px', fontSize: 13, fontWeight: 700, textDecoration: 'none',
  boxShadow: '0 2px 8px rgba(10,102,194,.3)',
};

const ALT_CARD  = { display: 'flex', alignItems: 'center', gap: 12, background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 10, padding: '12px 14px' };
const ALT_AVATAR = { width: 38, height: 38, borderRadius: 8, background: 'linear-gradient(135deg,#1E293B,#475569)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bodoni Moda,serif', fontSize: 14, fontWeight: 700, flexShrink: 0 };

export default DoppelgangerPopper;
