import { useEffect, useState } from 'react';
import api from '../utils/api';

const PlacementFeed = () => {
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/coordinator/placement-updates')
      .then(({ data }) => setUpdates(data.updates || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div style={PH}>
        <div style={LABEL}>Placement Connect</div>
        <h2 style={HEADING}>Placement Updates</h2>
        <p style={SUB}>Live placement activity — companies, packages, and selections from recent drives.</p>
      </div>

      {loading && <div style={EMPTY}>Loading…</div>}

      {!loading && updates.length === 0 && (
        <div style={{ ...EMPTY, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
            </svg>
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#334155' }}>No placement updates yet</div>
          <div style={{ fontSize: 13, color: '#94A3B8', maxWidth: 320, textAlign: 'center' }}>
            The placement coordinator will broadcast updates here after acknowledging drive reports.
          </div>
        </div>
      )}

      {!loading && updates.length > 0 && (
        <div style={FEED}>
          {updates.map(u => <UpdateCard key={u._id} u={u} />)}
        </div>
      )}
    </div>
  );
};

const UpdateCard = ({ u }) => {
  const date = u.driveDate ? new Date(u.driveDate).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' }) : null;
  const published = new Date(u.publishedAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });

  return (
    <div style={CARD}>
      {/* Company header */}
      <div style={CARD_HEAD}>
        {u.companyLogoUrl ? (
          <img src={u.companyLogoUrl} alt={u.companyName} style={LOGO} />
        ) : (
          <div style={LOGO_FALL}>{u.companyName?.[0]}</div>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={CO_NAME}>{u.companyName}</div>
          {date && <div style={CO_META}>{date}</div>}
        </div>
        <div style={HIRED_PILL}>{u.studentsHired || u.totalHired || 0} hired</div>
      </div>

      {/* Package grid */}
      <div style={PKG_GRID}>
        {u.highestPackage && <Pkg label="Highest CTC" value={`${u.highestPackage} LPA`} color="#16A34A" />}
        {u.averagePackage && <Pkg label="Average CTC" value={`${u.averagePackage} LPA`} color="#2563EB" />}
        {u.lowestPackage  && <Pkg label="Lowest CTC"  value={`${u.lowestPackage} LPA`}  color="#64748B" />}
        {/* legacy field names */}
        {!u.highestPackage && u.highestCtc && <Pkg label="Highest CTC" value={`${u.highestCtc} LPA`} color="#16A34A" />}
        {!u.averagePackage && u.averageCtc && <Pkg label="Average CTC" value={`${u.averageCtc} LPA`} color="#2563EB" />}
        {!u.lowestPackage  && u.lowestCtc  && <Pkg label="Lowest CTC"  value={`${u.lowestCtc} LPA`}  color="#64748B" />}
      </div>

      {/* Roles */}
      {u.rolesOffered?.length > 0 && (
        <div style={ROLES}>
          {u.rolesOffered.map(r => (
            <span key={r} style={ROLE_CHIP}>{r}</span>
          ))}
        </div>
      )}

      {/* Coordinator message */}
      {u.message && (
        <div style={MSG}>{u.message}</div>
      )}

      {/* Footer */}
      <div style={FOOTER}>
        <div style={{ fontSize: 11, color: '#CBD5E1' }}>
          Published {published} · Placement Connect, IIMT
        </div>
      </div>
    </div>
  );
};

const Pkg = ({ label, value, color }) => (
  <div style={{ background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderTop: `3px solid ${color}`, borderRadius: 8, padding: '10px 14px', textAlign: 'center' }}>
    <div style={{ fontFamily: 'Bodoni Moda,serif', fontSize: 18, fontWeight: 700, color, lineHeight: 1 }}>{value}</div>
    <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: '#94A3B8', marginTop: 4 }}>{label}</div>
  </div>
);

const PH      = { marginBottom: 28 };
const LABEL   = { fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: '#2563EB', marginBottom: 6 };
const HEADING = { fontFamily: 'Bodoni Moda,serif', fontStyle: 'italic', fontSize: 26, fontWeight: 700, color: '#0F172A', marginBottom: 4 };
const SUB     = { fontSize: 13, color: '#64748B' };
const EMPTY   = { textAlign: 'center', padding: '60px 24px', color: '#94A3B8', fontSize: 14 };
const FEED    = { display: 'flex', flexDirection: 'column', gap: 16 };
const CARD    = { background: '#fff', border: '1.5px solid #E2E8F0', borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 4px rgba(15,23,42,.05)' };
const CARD_HEAD = { display: 'flex', alignItems: 'center', gap: 14, padding: '18px 20px 14px', borderBottom: '1.5px solid #F1F5F9' };
const LOGO    = { width: 44, height: 44, borderRadius: 10, objectFit: 'contain', border: '1.5px solid #E2E8F0', flexShrink: 0 };
const LOGO_FALL = { width: 44, height: 44, borderRadius: 10, background: 'linear-gradient(135deg,#1E3A8A,#2563EB)', color: '#F5FF00', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bodoni Moda,serif', fontSize: 20, fontWeight: 700, flexShrink: 0 };
const CO_NAME = { fontFamily: 'Bodoni Moda,serif', fontStyle: 'italic', fontSize: 18, fontWeight: 700, color: '#0F172A' };
const CO_META = { fontSize: 12, color: '#94A3B8', marginTop: 3 };
const HIRED_PILL = { background: '#EFF6FF', border: '1px solid #BFDBFE', color: '#1D4ED8', borderRadius: 20, padding: '4px 14px', fontSize: 12, fontWeight: 700, flexShrink: 0 };
const PKG_GRID = { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, padding: '16px 20px' };
const ROLES   = { display: 'flex', flexWrap: 'wrap', gap: 6, padding: '0 20px 14px' };
const ROLE_CHIP = { padding: '3px 10px', background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: 4, fontSize: 12, fontWeight: 600, color: '#475569' };
const MSG     = { margin: '0 20px 14px', background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderLeft: '3px solid #2563EB', borderRadius: '0 8px 8px 0', padding: '10px 14px', fontSize: 13, color: '#334155', lineHeight: 1.6, fontStyle: 'italic' };
const FOOTER  = { padding: '10px 20px', borderTop: '1px solid #F1F5F9', background: '#F8FAFC' };

export default PlacementFeed;
