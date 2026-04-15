import { RiExternalLinkLine, RiFileTextLine, RiLinkedinBoxLine } from 'react-icons/ri';

const BC = {
  Elite:  { g: 'linear-gradient(135deg,#0F172A,#2563EB)', t: '#F5FF00', i: '◆' },
  Gold:   { g: 'linear-gradient(135deg,#451A03,#D97706)', t: '#FEF3C7', i: '▲' },
  Silver: { g: 'linear-gradient(135deg,#1E293B,#64748B)', t: '#F1F5F9', i: '●' },
  Bronze: { g: 'linear-gradient(135deg,#3B1A0A,#9A3412)', t: '#FED7AA', i: '◇' },
};

/**
 * RecruiterView
 * Shows a modal that mimics what a company HR sees when they open a student's application.
 * Opens as an overlay from the Profile page.
 */
const RecruiterView = ({ student, user, onClose }) => {
  if (!student) return null;

  const {
    cgpa, dsScore, badge, badgeScore,
    tenthPercent, twelthPercent, activeBacklogs,
    department, batch, rollNumber, phone,
    skills, certifications, projects,
    resumeUrl, linkedinUrl, githubUrl, portfolioUrl,
    placementStatus,
  } = student;

  const name  = user?.name  || '—';
  const email = user?.email || '—';

  const profileScore = Math.min(100, Math.round(
    (cgpa    ? 25 : 0) +
    (resumeUrl  ? 25 : 0) +
    (skills?.length ? Math.min(skills.length / 10, 1) * 20 : 0) +
    (linkedinUrl    ? 15 : 0) +
    (dsScore        ? 15 : 0)
  ));

  return (
    <div style={R.overlay}>
      <div style={R.modal}>

        {/* Toolbar */}
        <div style={R.toolbar}>
          <div style={R.toolbarLeft}>
            <div style={R.toolbarDot('rgba(245,255,0,.9)')}>Recruiter Preview</div>
            <div style={R.toolbarSub}>This is exactly what company HR sees when reviewing your application.</div>
          </div>
          <button onClick={onClose} style={R.closeBtn}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        {/* Profile card — ATS / recruiter portal aesthetic */}
        <div style={R.body}>

          {/* Left column */}
          <div style={R.left}>

            {/* Avatar & name */}
            <div style={R.avatar}>
              {name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
            </div>
            <div style={R.name}>{name}</div>
            <div style={R.meta}>{rollNumber} &nbsp;·&nbsp; {department}</div>
            <div style={R.meta}>Batch {batch}</div>

            {/* Badge */}
            {badge && BC[badge] && (
              <div style={{ marginTop: 14, textAlign: 'center' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: BC[badge].g, color: BC[badge].t, padding: '4px 12px', borderRadius: 5, fontSize: 13, fontWeight: 700, fontStyle: 'italic', fontFamily: 'Bodoni Moda,serif' }}>
                  {BC[badge].i} {badge}
                </span>
                <div style={{ fontSize: 10, color: '#94A3B8', marginTop: 4 }}>Score: {badgeScore}/100</div>
              </div>
            )}

            {/* Profile completeness */}
            <div style={R.completeness}>
              <div style={R.completenessLabel}>Profile strength</div>
              <div style={R.completenessBar}>
                <div style={{ ...R.completenessFill, width: profileScore + '%', background: profileScore >= 75 ? '#16A34A' : profileScore >= 50 ? '#D97706' : '#DC2626' }} />
              </div>
              <div style={{ fontSize: 11, color: profileScore >= 75 ? '#16A34A' : '#D97706', fontWeight: 700, marginTop: 4 }}>
                {profileScore}% complete
              </div>
            </div>

            {/* Links */}
            <div style={R.links}>
              {resumeUrl && (
                <a href={resumeUrl} target="_blank" rel="noreferrer" style={R.linkBtn('#2563EB')}>
                  <RiFileTextLine size={14} /> View Resume
                </a>
              )}
              {linkedinUrl && (
                <a href={linkedinUrl} target="_blank" rel="noreferrer" style={R.linkBtn('#0A66C2')}>
                  <RiLinkedinBoxLine size={14} /> LinkedIn
                </a>
              )}
              {githubUrl && (
                <a href={githubUrl} target="_blank" rel="noreferrer" style={R.linkBtn('#1E293B')}>
                  <RiExternalLinkLine size={14} /> GitHub
                </a>
              )}
              {portfolioUrl && (
                <a href={portfolioUrl} target="_blank" rel="noreferrer" style={R.linkBtn('#7C3AED')}>
                  <RiExternalLinkLine size={14} /> Portfolio
                </a>
              )}
            </div>
          </div>

          {/* Right column */}
          <div style={R.right}>

            {/* Contact row */}
            <div style={R.section}>
              <div style={R.sectionLabel}>Contact</div>
              <div style={R.infoGrid}>
                <InfoItem label="Email" value={email} />
                <InfoItem label="Phone" value={phone || 'Not provided'} missing={!phone} />
              </div>
            </div>

            {/* Academic */}
            <div style={R.section}>
              <div style={R.sectionLabel}>Academic Record</div>
              <div style={R.infoGrid}>
                <InfoItem label="CGPA" value={cgpa ? `${cgpa} / 10` : 'Not added'} missing={!cgpa} highlight={cgpa >= 8} />
                <InfoItem label="DS Score" value={dsScore ? `${dsScore} / 100` : 'Not added'} missing={!dsScore} />
                <InfoItem label="10th %" value={tenthPercent ? `${tenthPercent}%` : 'Not added'} missing={!tenthPercent} />
                <InfoItem label="12th %" value={twelthPercent ? `${twelthPercent}%` : 'Not added'} missing={!twelthPercent} />
                <InfoItem label="Active backlogs" value={activeBacklogs ?? 'Not added'} flag={activeBacklogs > 0} />
              </div>
            </div>

            {/* Skills */}
            <div style={R.section}>
              <div style={R.sectionLabel}>Skills ({skills?.length || 0})</div>
              {skills?.length ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {skills.map(s => (
                    <span key={s} style={{ padding: '3px 10px', background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 4, fontSize: 12, fontWeight: 600, color: '#1D4ED8' }}>{s}</span>
                  ))}
                </div>
              ) : (
                <div style={R.missing}>No skills added — this significantly reduces selection chances.</div>
              )}
            </div>

            {/* Certifications */}
            {certifications?.length > 0 && (
              <div style={R.section}>
                <div style={R.sectionLabel}>Certifications</div>
                {certifications.map((cert, i) => (
                  <div key={i} style={R.certRow}>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{cert.name}</span>
                    {cert.issuer && <span style={{ fontSize: 12, color: '#64748B' }}>&nbsp;· {cert.issuer}</span>}
                    {cert.year   && <span style={{ fontSize: 12, color: '#94A3B8' }}>&nbsp;· {cert.year}</span>}
                  </div>
                ))}
              </div>
            )}

            {/* Projects */}
            {projects?.length > 0 && (
              <div style={R.section}>
                <div style={R.sectionLabel}>Projects</div>
                {projects.map((p, i) => (
                  <div key={i} style={R.projectCard}>
                    <div style={{ fontWeight: 600, fontSize: 14, color: '#0F172A', marginBottom: 4 }}>{p.title}</div>
                    {p.description && <div style={{ fontSize: 13, color: '#64748B', marginBottom: 6, lineHeight: 1.5 }}>{p.description}</div>}
                    {p.techStack?.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                        {p.techStack.map(t => (
                          <span key={t} style={{ padding: '2px 8px', background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: 4, fontSize: 11, color: '#475569' }}>{t}</span>
                        ))}
                      </div>
                    )}
                    {p.link && <a href={p.link} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: '#2563EB', marginTop: 6, display: 'inline-flex', alignItems: 'center', gap: 4 }}><RiExternalLinkLine size={12} /> View project</a>}
                  </div>
                ))}
              </div>
            )}

            {/* What's missing */}
            <div style={R.section}>
              <div style={R.sectionLabel}>Recruiter flags</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                {!resumeUrl    && <Flag type="danger">No resume uploaded</Flag>}
                {!linkedinUrl  && <Flag type="warn">No LinkedIn profile</Flag>}
                {!phone        && <Flag type="warn">No phone number</Flag>}
                {!dsScore      && <Flag type="info">DS Score not added</Flag>}
                {!skills?.length && <Flag type="danger">No skills listed</Flag>}
                {activeBacklogs > 0 && <Flag type="danger">{activeBacklogs} active backlog(s)</Flag>}
                {resumeUrl && linkedinUrl && skills?.length > 0 && <Flag type="success">Profile looks strong</Flag>}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

const InfoItem = ({ label, value, missing, highlight, flag }) => (
  <div style={{ padding: '8px 12px', background: missing ? '#FEF2F2' : flag ? '#FEF2F2' : highlight ? '#F0FDF4' : '#F8FAFC', border: `1px solid ${missing || flag ? '#FECACA' : highlight ? '#BBF7D0' : '#E2E8F0'}`, borderRadius: 6 }}>
    <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.07em', textTransform: 'uppercase', color: '#94A3B8', marginBottom: 3 }}>{label}</div>
    <div style={{ fontSize: 13, fontWeight: 600, color: missing ? '#DC2626' : flag ? '#DC2626' : highlight ? '#15803D' : '#0F172A' }}>{value}</div>
  </div>
);

const Flag = ({ type, children }) => {
  const styles = {
    danger:  { bg: '#FEF2F2', border: '#FECACA', color: '#DC2626', dot: '#DC2626' },
    warn:    { bg: '#FFFBEB', border: '#FDE68A', color: '#D97706', dot: '#D97706' },
    info:    { bg: '#EFF6FF', border: '#BFDBFE', color: '#2563EB', dot: '#2563EB' },
    success: { bg: '#F0FDF4', border: '#BBF7D0', color: '#16A34A', dot: '#16A34A' },
  };
  const s = styles[type] || styles.info;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: s.bg, border: `1px solid ${s.border}`, borderRadius: 6, padding: '7px 12px', fontSize: 12, fontWeight: 600, color: s.color }}>
      <div style={{ width: 6, height: 6, borderRadius: '50%', background: s.dot, flexShrink: 0 }} />
      {children}
    </div>
  );
};

const R = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(15,23,42,.6)', backdropFilter: 'blur(6px)', zIndex: 600, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '24px 24px 24px', paddingTop: 'calc(var(--navbar-h, 54px) + 16px)', overflowY: 'auto' },
  modal:   { background: '#fff', borderRadius: 14, overflow: 'hidden', width: '100%', maxWidth: 860, maxHeight: 'calc(100vh - var(--navbar-h, 54px) - 48px)', display: 'flex', flexDirection: 'column', boxShadow: '0 24px 64px rgba(15,23,42,.25)', flexShrink: 0 },

  toolbar:    { background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 },
  toolbarLeft:{ display: 'flex', alignItems: 'center', gap: 14 },
  toolbarDot: (color) => ({ background: color, color: '#0F172A', padding: '3px 12px', borderRadius: 4, fontSize: 11, fontWeight: 800, letterSpacing: '.04em' }),
  toolbarSub: { fontSize: 12, color: 'rgba(255,255,255,.55)' },
  closeBtn:   { background: 'rgba(255,255,255,.1)', border: 'none', borderRadius: 6, width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' },

  body:  { display: 'flex', flex: 1, overflow: 'hidden' },
  left:  { width: 200, background: '#F8FAFC', borderRight: '1.5px solid #E2E8F0', padding: '28px 20px', overflowY: 'auto', flexShrink: 0 },
  right: { flex: 1, padding: '24px 28px', overflowY: 'auto' },

  avatar: { width: 72, height: 72, borderRadius: 16, background: 'linear-gradient(135deg,#1E3A8A,#2563EB)', color: '#F5FF00', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bodoni Moda,serif', fontSize: 26, fontWeight: 700, margin: '0 auto 14px', boxShadow: '0 4px 16px rgba(37,99,235,.3)' },
  name:  { fontFamily: 'Bodoni Moda,serif', fontSize: 18, fontWeight: 700, color: '#0F172A', textAlign: 'center', fontStyle: 'italic' },
  meta:  { fontSize: 12, color: '#64748B', textAlign: 'center', marginTop: 3 },

  completeness:      { marginTop: 18, background: '#fff', border: '1.5px solid #E2E8F0', borderRadius: 8, padding: '10px 12px' },
  completenessLabel: { fontSize: 10, fontWeight: 700, letterSpacing: '.07em', textTransform: 'uppercase', color: '#94A3B8', marginBottom: 6 },
  completenessBar:   { height: 6, background: '#E2E8F0', borderRadius: 4, overflow: 'hidden' },
  completenessFill:  { height: '100%', borderRadius: 4, transition: 'width .5s' },

  links:   { marginTop: 16, display: 'flex', flexDirection: 'column', gap: 7 },
  linkBtn: (color) => ({ display: 'flex', alignItems: 'center', gap: 7, background: color, color: '#fff', borderRadius: 6, padding: '8px 12px', fontSize: 12, fontWeight: 600, textDecoration: 'none', justifyContent: 'center' }),

  section:      { marginBottom: 24 },
  sectionLabel: { fontSize: 10, fontWeight: 700, letterSpacing: '.09em', textTransform: 'uppercase', color: '#94A3B8', paddingBottom: 8, borderBottom: '1.5px solid #E2E8F0', marginBottom: 10 },
  infoGrid:     { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 },
  missing:      { fontSize: 13, color: '#DC2626', background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 6, padding: '8px 12px', marginTop: 8 },
  certRow:      { padding: '6px 0', borderBottom: '1px solid #F1F5F9', fontSize: 13 },
  projectCard:  { background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 8, padding: '12px 14px', marginBottom: 10 },
};

export default RecruiterView;
