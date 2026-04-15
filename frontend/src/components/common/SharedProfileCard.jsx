/**
 * SharedProfileCard — renders a student OR company profile in a consistent layout.
 * Used by: coordinator company approval modal, HR student view, coordinator student report.
 *
 * Props:
 *   type: 'student' | 'company'
 *   data: { ...profile fields }
 *   user: { name, email }         (for student — the linked User doc)
 *   onClose: fn
 *   title: string (optional override for toolbar label)
 */

import { RiExternalLinkLine, RiFileTextLine, RiLinkedinBoxLine, RiGlobalLine, RiBuildingLine, RiUserLine } from 'react-icons/ri';

const BC = {
  Elite:  { g:'linear-gradient(135deg,#0F172A,#2563EB)', t:'#F5FF00', i:'◆' },
  Gold:   { g:'linear-gradient(135deg,#451A03,#D97706)', t:'#FEF3C7', i:'▲' },
  Silver: { g:'linear-gradient(135deg,#1E293B,#64748B)', t:'#F1F5F9', i:'●' },
  Bronze: { g:'linear-gradient(135deg,#3B1A0A,#9A3412)', t:'#FED7AA', i:'◇' },
};

const SharedProfileCard = ({ type, data, user, onClose, title, actions = [] }) => {
  if (!data) return null;
  return (
    <div style={P.overlay}>
      <div style={P.modal}>
        <Toolbar label={title || (type === 'student' ? 'Student Profile' : 'Company Profile')} onClose={onClose} actions={actions} />
        <div style={P.body}>
          {type === 'student'  && <StudentView data={data} user={user} />}
          {type === 'company'  && <CompanyView data={data} />}
        </div>
      </div>
    </div>
  );
};

/* ── Student profile view ── */
const StudentView = ({ data, user }) => {
  const {
    cgpa, dsScore, badge, badgeScore, tenthPercent, twelthPercent,
    activeBacklogs, department, batch, rollNumber, phone,
    skills, certifications, projects, resumeUrl, linkedinUrl,
    githubUrl, portfolioUrl, placementStatus, isSuspended,
  } = data;
  const name  = user?.name  || data.userId?.name  || '—';
  const email = user?.email || data.userId?.email || '—';

  return (
    <div style={P.twoCol}>
      {/* Left */}
      <div style={P.left}>
        <div style={P.avatar}>
          {name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2)}
        </div>
        <div style={P.name}>{name}</div>
        <div style={P.metaLine}>{rollNumber}</div>
        <div style={P.metaLine}>{department} · Batch {batch}</div>
        {badge && BC[badge] && (
          <div style={{ margin:'12px auto 0', textAlign:'center' }}>
            <span style={{ display:'inline-flex', alignItems:'center', gap:5, background:BC[badge].g, color:BC[badge].t, padding:'4px 12px', borderRadius:4, fontSize:12, fontWeight:700, fontStyle:'italic', fontFamily:'Bodoni Moda,serif' }}>
              {BC[badge].i} {badge}
            </span>
            <div style={{ fontSize:10, color:'#94A3B8', marginTop:3 }}>Score: {badgeScore}/100</div>
          </div>
        )}
        <div style={{ marginTop:16, display:'flex', flexDirection:'column', gap:7 }}>
          {resumeUrl   && <A href={resumeUrl}   icon={<RiFileTextLine size={13}/>}   color="#2563EB" label="View Resume" />}
          {linkedinUrl && <A href={linkedinUrl} icon={<RiLinkedinBoxLine size={13}/>} color="#0A66C2" label="LinkedIn" />}
          {githubUrl   && <A href={githubUrl}   icon={<RiGlobalLine size={13}/>}     color="#1E293B" label="GitHub" />}
          {portfolioUrl&& <A href={portfolioUrl}icon={<RiExternalLinkLine size={13}/>}color="#7C3AED" label="Portfolio" />}
        </div>
        <StatusPill label={placementStatus?.replace('_',' ')} ok={placementStatus==='placed'} />
        {isSuspended && <StatusPill label="Suspended" ok={false} />}
      </div>

      {/* Right */}
      <div style={P.right}>
        <Section title="Contact">
          <InfoGrid>
            <Info label="Email"    value={email} />
            <Info label="Phone"    value={phone||'Not provided'} missing={!phone} />
          </InfoGrid>
        </Section>

        <Section title="Academics">
          <InfoGrid>
            <Info label="CGPA"            value={cgpa?`${cgpa}/10`:'—'}          highlight={cgpa>=8} />
            <Info label="DS Score"        value={dsScore?`${dsScore}/100`:'—'} />
            <Info label="10th %"          value={tenthPercent?`${tenthPercent}%`:'—'}  missing={!tenthPercent} />
            <Info label="12th %"          value={twelthPercent?`${twelthPercent}%`:'—'} missing={!twelthPercent} />
            <Info label="Active backlogs" value={activeBacklogs??'—'} flag={activeBacklogs>0} />
          </InfoGrid>
        </Section>

        {skills?.length>0 && (
          <Section title={`Skills (${skills.length})`}>
            <ChipRow chips={skills} color="blue" />
          </Section>
        )}

        {certifications?.length>0 && (
          <Section title="Certifications">
            {certifications.map((c,i) => (
              <div key={i} style={{ fontSize:13, color:'#334155', padding:'5px 0', borderBottom:'1px solid #F1F5F9' }}>
                <strong>{c.name}</strong>{c.issuer&&` · ${c.issuer}`}{c.year&&` · ${c.year}`}
              </div>
            ))}
          </Section>
        )}

        {projects?.length>0 && (
          <Section title="Projects">
            {projects.map((p,i) => (
              <div key={i} style={{ background:'#F8FAFC', border:'1.5px solid #E2E8F0', borderRadius:8, padding:'11px 14px', marginBottom:8 }}>
                <div style={{ fontWeight:600, fontSize:14, marginBottom:4 }}>{p.title}</div>
                {p.description && <div style={{ fontSize:12, color:'#64748B', marginBottom:6, lineHeight:1.55 }}>{p.description}</div>}
                {p.techStack?.length>0 && <ChipRow chips={p.techStack} color="grey" />}
                {p.link && (
  <a
    href={p.link}
    target="_blank"
    rel="noreferrer"
    style={{
      fontSize: 12,
      color: '#2563EB',
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      marginTop: 4
    }}
  >
    <RiExternalLinkLine size={12} /> View
  </a>
)}
              </div>
            ))}
          </Section>
        )}
      </div>
    </div>
  );
};

/* ── Company profile view ── */
const CompanyView = ({ data }) => {
  const {
    companyName, industry, website, description, logoUrl,
    hrName, hrPhone, hrDesignation,
    headquartersCity, headquartersCountry, officeLocations,
    totalEmployees, foundedYear, linkedinUrl, glassdoorUrl,
    registrationStatus, isVerified, isSuspended, registrationNote,
    userId,
  } = data;

  return (
    <div style={P.twoCol}>
      {/* Left */}
      <div style={P.left}>
        {logoUrl
          ? <img src={logoUrl} alt="logo" style={{ width:80, height:80, borderRadius:12, objectFit:'contain', border:'1.5px solid #E2E8F0', marginBottom:12 }} />
          : <div style={{ ...P.avatar, width:80, height:80, fontSize:28 }}><RiBuildingLine /></div>}
        <div style={P.name}>{companyName}</div>
        <div style={P.metaLine}>{industry}</div>
        {headquartersCity && <div style={P.metaLine}>{headquartersCity}{headquartersCountry?`, ${headquartersCountry}`:''}</div>}
        <StatusPill label={registrationStatus}
          ok={registrationStatus==='approved'} warn={registrationStatus==='pending'} />
        {isVerified && <StatusPill label="Verified" ok={true} />}
        {isSuspended && <StatusPill label="Suspended" ok={false} />}
        <div style={{ marginTop:16, display:'flex', flexDirection:'column', gap:7 }}>
          {website    && <A href={website}    icon={<RiGlobalLine size={13}/>}     color="#2563EB" label="Website" />}
          {linkedinUrl&& <A href={linkedinUrl}icon={<RiLinkedinBoxLine size={13}/>} color="#0A66C2" label="LinkedIn" />}
          {glassdoorUrl&&<A href={glassdoorUrl}icon={<RiExternalLinkLine size={13}/>}color="#16A34A" label="Glassdoor" />}
        </div>
      </div>

      {/* Right */}
      <div style={P.right}>
        {description && (
          <Section title="About">
            <p style={{ fontSize:13, color:'#475569', lineHeight:1.7 }}>{description}</p>
          </Section>
        )}

        <Section title="HR Contact">
          <InfoGrid>
            <Info label="HR Name"        value={hrName||userId?.name||'—'} />
            <Info label="Designation"    value={hrDesignation||'—'} />
            <Info label="Phone"          value={hrPhone||'—'}         missing={!hrPhone} />
            <Info label="Email"          value={userId?.email||'—'} />
          </InfoGrid>
        </Section>

        <Section title="Company Details">
          <InfoGrid>
            <Info label="Founded"        value={foundedYear||'—'} />
            <Info label="Employees"      value={totalEmployees||'—'} />
            <Info label="HQ City"        value={headquartersCity||'—'} />
            <Info label="Country"        value={headquartersCountry||'India'} />
          </InfoGrid>
          {officeLocations?.length>0 && (
            <div style={{ marginTop:10 }}>
              <div style={SL}>Office locations</div>
              <ChipRow chips={officeLocations} color="grey" />
            </div>
          )}
        </Section>

        {registrationNote && (
          <Section title="Coordinator Note">
            <div style={{ fontSize:13, color:'#475569', background:'#F8FAFC', border:'1.5px solid #E2E8F0', borderRadius:6, padding:'10px 14px' }}>
              {registrationNote}
            </div>
          </Section>
        )}
      </div>
    </div>
  );
};

/* ── Small atoms ── */
const Toolbar = ({ label, onClose, actions = [] }) => {
  return (
    <div style={{
      background:'linear-gradient(135deg,#0F172A 0%,#1E3A8A 60%,#2563EB 100%)',
      padding:'14px 22px',
      display:'flex',
      alignItems:'center',
      justifyContent:'space-between',
      flexShrink:0
    }}>
      <div style={{
        fontFamily:'Bodoni Moda,serif',
        fontStyle:'italic',
        fontSize:17,
        fontWeight:700,
        color:'#F5FF00'
      }}>
        {label}
      </div>

      <div style={{ display:'flex', gap:8, alignItems:'center' }}>
        {actions.map((a, i) => (
          <button
            key={i}
            onClick={a.onClick}
            style={{
              padding:'6px 14px',
              borderRadius:5,
              border:'none',
              cursor:'pointer',
              fontSize:12,
              fontWeight:700,
              background: a.style==='success'
                ? '#16A34A'
                : a.style==='danger'
                ? '#DC2626'
                : '#2563EB',
              color:'#fff',
              fontFamily:'Inter,sans-serif'
            }}
          >
            {a.label}
          </button>
        ))}

        <button
          onClick={onClose}
          style={{
            background:'rgba(255,255,255,.1)',
            border:'none',
            borderRadius:6,
            width:30,
            height:30,
            cursor:'pointer',
            color:'#fff',
            display:'flex',
            alignItems:'center',
            justifyContent:'center'
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
    </div>
  );
};

const Section = ({ title, children }) => (
  <div style={{ marginBottom:22 }}>
    <div style={SL}>{title}</div>
    {children}
  </div>
);

const Info = ({ label, value, missing, highlight, flag }) => (
  <div style={{ padding:'8px 12px', background: missing?'#FEF2F2':flag?'#FEF2F2':highlight?'#F0FDF4':'#F8FAFC', border:`1px solid ${missing||flag?'#FECACA':highlight?'#BBF7D0':'#E2E8F0'}`, borderRadius:6 }}>
    <div style={{ fontSize:9, fontWeight:700, letterSpacing:'.07em', textTransform:'uppercase', color:'#94A3B8', marginBottom:3 }}>{label}</div>
    <div style={{ fontSize:13, fontWeight:600, color:missing?'#DC2626':flag?'#DC2626':highlight?'#15803D':'#0F172A' }}>{value}</div>
  </div>
);

const InfoGrid = ({ children }) => (
  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginTop:8 }}>{children}</div>
);

const ChipRow = ({ chips, color }) => (
  <div style={{ display:'flex', flexWrap:'wrap', gap:5, marginTop:6 }}>
    {chips.map(s => (
      <span key={s} style={{ padding:'3px 9px', background:color==='blue'?'#EFF6FF':'#F1F5F9', border:`1px solid ${color==='blue'?'#BFDBFE':'#E2E8F0'}`, borderRadius:4, fontSize:12, fontWeight:600, color:color==='blue'?'#1D4ED8':'#475569' }}>{s}</span>
    ))}
  </div>
);

const A = ({ href, icon, color, label }) => (
  <a href={href} target="_blank" rel="noreferrer" style={{ display:'flex', alignItems:'center', gap:7, background:color, color:'#fff', borderRadius:6, padding:'7px 12px', fontSize:12, fontWeight:600, textDecoration:'none', justifyContent:'center' }}>
    {icon} {label}
  </a>
);

const StatusPill = ({ label, ok, warn }) => (
  <div style={{ marginTop:8, textAlign:'center' }}>
    <span style={{ display:'inline-block', padding:'3px 12px', borderRadius:3, fontSize:11, fontWeight:700, letterSpacing:'.04em', textTransform:'capitalize', background:ok?'#F0FDF4':warn?'#FFFBEB':'#FEF2F2', color:ok?'#16A34A':warn?'#D97706':'#DC2626', border:`1px solid ${ok?'#BBF7D0':warn?'#FDE68A':'#FECACA'}` }}>{label}</span>
  </div>
);

const SL = { fontSize:10, fontWeight:700, letterSpacing:'.09em', textTransform:'uppercase', color:'#94A3B8', paddingBottom:8, borderBottom:'1.5px solid #E2E8F0', marginBottom:10 };

const P = {
  overlay: { position:'fixed', inset:0, background:'rgba(15,23,42,.6)', backdropFilter:'blur(6px)', zIndex:600, display:'flex', alignItems:'flex-start', justifyContent:'center', padding:'24px', paddingTop:'calc(var(--navbar-h,54px) + 16px)', overflowY:'auto' },
  modal:   { background:'#fff', borderRadius:14, overflow:'hidden', width:'100%', maxWidth:900, maxHeight:'calc(100vh - var(--navbar-h,54px) - 48px)', display:'flex', flexDirection:'column', boxShadow:'0 24px 64px rgba(15,23,42,.25)', flexShrink:0 },
  body:    { overflowY:'auto', flex:1 },
  twoCol:  { display:'flex', height:'100%' },
  left:    { width:190, background:'#F8FAFC', borderRight:'1.5px solid #E2E8F0', padding:'28px 18px', overflowY:'auto', flexShrink:0, display:'flex', flexDirection:'column', alignItems:'center' },
  right:   { flex:1, padding:'24px 28px', overflowY:'auto' },
  avatar:  { width:72, height:72, borderRadius:14, background:'linear-gradient(135deg,#1E3A8A,#2563EB)', color:'#F5FF00', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Bodoni Moda,serif', fontSize:24, fontWeight:700, marginBottom:12, boxShadow:'0 4px 16px rgba(37,99,235,.25)' },
  name:    { fontFamily:'Bodoni Moda,serif', fontStyle:'italic', fontSize:17, fontWeight:700, color:'#0F172A', textAlign:'center', marginBottom:4 },
  metaLine:{ fontSize:12, color:'#64748B', textAlign:'center', marginTop:2 },
};

export default SharedProfileCard;
