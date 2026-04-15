import { useEffect, useState, useRef } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import SharedProfileCard from '../../components/common/SharedProfileCard';

const ReportDetailModal = ({ reportId, onClose, onAcknowledged }) => {
  const [report,   setReport]   = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [acking,   setAcking]   = useState(false);
  const [showUpdate, setShowUpdate] = useState(false);
  const [updateMsg,  setUpdateMsg]  = useState('');
  const [publishing, setPublishing] = useState(false);
  const [showCompany,setShowCompany]= useState(false);
  const printRef = useRef();

  useEffect(() => {
    api.get(`/coordinator/reports/${reportId}/full`)
      .then(({ data }) => setReport(data.report))
      .catch(() => toast.error('Failed to load report.'))
      .finally(() => setLoading(false));
  }, [reportId]);

  const acknowledge = async () => {
    setAcking(true);
    try {
      await api.put(`/coordinator/reports/${reportId}/acknowledge`);
      toast.success('Report acknowledged.');
      setReport(p => ({ ...p, status: 'acknowledged' }));
      onAcknowledged?.();
    } catch { toast.error('Failed to acknowledge.'); }
    finally { setAcking(false); }
  };

  const publishUpdate = async () => {
    setPublishing(true);
    try {
      await api.post('/coordinator/placement-updates', { reportId, message: updateMsg });
      toast.success('Placement update published to all users.');
      setShowUpdate(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to publish.'); }
    finally { setPublishing(false); }
  };

  const handlePrint = () => {
    const content = printRef.current?.innerHTML;
    if (!content) return;
    const win = window.open('', '_blank');
    win.document.write(`<!DOCTYPE html><html><head>
      <title>Placement Report — ${report?.companyId?.companyName}</title>
      <style>
        body { font-family: 'Inter', Arial, sans-serif; color: #0F172A; padding: 32px; }
        h1 { font-family: Georgia, serif; font-size: 24px; margin-bottom: 4px; }
        h2 { font-size: 16px; font-weight: 600; margin: 24px 0 10px; border-bottom: 1px solid #E2E8F0; padding-bottom: 6px; }
        .grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 14px; margin-bottom: 20px; }
        .cell { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 6px; padding: 10px 14px; }
        .cell .label { font-size: 10px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: #94A3B8; margin-bottom: 4px; }
        .cell .val   { font-size: 18px; font-weight: 700; color: #0F172A; }
        .chip { display: inline-block; padding: 2px 8px; border-radius: 3px; font-size: 11px; font-weight: 600; background: #EFF6FF; color: #1D4ED8; border: 1px solid #BFDBFE; margin: 3px; }
        p { font-size: 13px; color: #475569; line-height: 1.7; }
        @media print { body { padding: 0; } }
      </style>
    </head><body>${content}</body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 400);
  };

  if (loading) return (
    <div style={M.overlay}><div style={{ color: '#fff', fontSize: 14 }}>Loading report…</div></div>
  );
  if (!report) return null;

  const co = report.companyId;
  const r  = report;
  const acknowledged = r.status === 'acknowledged';

  return (
    <div style={M.overlay}>
      <div style={M.modal}>
        {/* Toolbar */}
        <div style={M.toolbar}>
          <div style={M.toolTitle}>Placement Drive Report</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={handlePrint} style={M.iconBtn} title="Print report">
              <PrintIcon />
            </button>
            <button onClick={onClose} style={M.iconBtn} title="Close">
              <CloseIcon />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div style={{ overflowY: 'auto', flex: 1, padding: '28px 32px' }}>
          <div ref={printRef}>
            {/* Company header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 28, paddingBottom: 20, borderBottom: '1.5px solid #E2E8F0' }}>
              {co?.logoUrl
                ? <img src={co.logoUrl} alt="logo" style={{ width: 60, height: 60, borderRadius: 10, objectFit: 'contain', border: '1.5px solid #E2E8F0' }} />
                : <div style={{ width: 60, height: 60, borderRadius: 10, background: 'linear-gradient(135deg,#1E3A8A,#2563EB)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F5FF00', fontFamily: 'Bodoni Moda,serif', fontSize: 24, fontWeight: 700 }}>{co?.companyName?.[0]}</div>}
              <div>
                <h1 style={M.h1}>{co?.companyName}</h1>
                <div style={{ fontSize: 13, color: '#64748B' }}>{co?.industry} · {r.driveDate ? new Date(r.driveDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Drive date not recorded'}</div>
                <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 3 }}>Submitted by {r.submittedBy?.name || 'HR'}</div>
              </div>
              <div style={{ marginLeft: 'auto' }}>
                <span className={`badge ${r.status === 'acknowledged' ? 'badge-success' : r.status === 'submitted' ? 'badge-info' : 'badge-gray'}`}>{r.status}</span>
              </div>
            </div>

            {/* Key numbers */}
            <h2 style={M.h2}>Drive Summary</h2>
            <div style={M.numGrid}>
              {[
                ['Students Invited',  r.totalStudentsInvited  || 0],
                ['Students Appeared', r.totalStudentsAppeared || 0],
                ['Total Hired',       r.totalHired            || 0, '#16A34A'],
                ['Highest CTC',       r.highestCtc ? `${r.highestCtc} LPA` : '—', '#2563EB'],
                ['Average CTC',       r.averageCtc ? `${r.averageCtc} LPA` : '—', '#2563EB'],
                ['Lowest CTC',        r.lowestCtc  ? `${r.lowestCtc} LPA`  : '—'],
              ].map(([label, val, color]) => (
                <div key={label} style={M.numCell}>
                  <div style={M.numLabel}>{label}</div>
                  <div style={{ ...M.numVal, color: color || '#0F172A' }}>{val}</div>
                </div>
              ))}
            </div>

            {/* Roles offered */}
            {r.rolesAndPackages?.length > 0 && (
              <>
                <h2 style={M.h2}>Roles & Packages</h2>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, marginBottom: 24 }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC' }}>
                      {['Role', 'Openings', 'CTC (LPA)', 'Joining Location'].map(h => (
                        <th key={h} style={{ padding: '9px 14px', textAlign: 'left', fontWeight: 700, fontSize: 11, letterSpacing: '.06em', textTransform: 'uppercase', color: '#94A3B8', borderBottom: '1.5px solid #E2E8F0' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {r.rolesAndPackages.map((row, i) => (
                      <tr key={i}>
                        <td style={M.td}>{row.role}</td>
                        <td style={M.td}>{row.numberOfOpenings}</td>
                        <td style={M.td}>{row.ctcOffered}</td>
                        <td style={M.td}>{row.joiningLocation || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            {/* Qualitative */}
            {r.futureScope && <QBlock title="Future Scope for Joiners" text={r.futureScope} />}
            {r.additionalPerks && <QBlock title="Additional Perks & Benefits" text={r.additionalPerks} />}
            {r.companyFeedback && <QBlock title="Company Feedback" text={r.companyFeedback} />}

            {/* Company profile summary */}
            <h2 style={M.h2}>Company Profile</h2>
            <div style={M.numGrid}>
              <Info2 label="HR Name"       value={co?.hrName || '—'} />
              <Info2 label="HR Phone"      value={co?.hrPhone || '—'} />
              <Info2 label="HR Email"      value={co?.userId?.email || '—'} />
              <Info2 label="Founded"       value={co?.foundedYear || '—'} />
              <Info2 label="Employees"     value={co?.totalEmployees || '—'} />
              <Info2 label="HQ"            value={co?.headquartersCity || '—'} />
            </div>
            {co?.description && <QBlock title="About the Company" text={co.description} />}
          </div>

          {/* Actions (not printed) */}
          <div style={{ borderTop: '1.5px solid #E2E8F0', paddingTop: 24, marginTop: 24, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-start' }}>
            {r.status === 'submitted' && (
              <button className="btn btn-success" onClick={acknowledge} disabled={acking}>
                {acking ? 'Acknowledging…' : 'Acknowledge Report'}
              </button>
            )}
            {acknowledged && !showUpdate && (
              <button className="btn btn-primary" onClick={() => setShowUpdate(true)}>
                Publish Placement Update
              </button>
            )}
            <button className="btn btn-outline" onClick={() => setShowCompany(true)}>
              View Full Company Profile
            </button>
            <button className="btn btn-ghost btn-sm" onClick={handlePrint}>
              <PrintIcon /> Print
            </button>
          </div>

          {/* Publish update panel */}
          {showUpdate && (
            <div style={{ marginTop: 20, background: '#F5FAFF', border: '1.5px solid #BFDBFE', borderRadius: 10, padding: '20px 22px' }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#0F172A', marginBottom: 8 }}>Publish Placement Update</div>
              <p style={{ fontSize: 13, color: '#64748B', marginBottom: 14 }}>
                This will publish a summary card visible to all students, companies, and coordinators on their dashboards.
                It includes: company name, logo, drive date, total hired, and CTC figures.
              </p>
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label>Coordinator note (optional)</label>
                <textarea className="input" rows={2} value={updateMsg} onChange={e => setUpdateMsg(e.target.value)}
                  placeholder="e.g. Congratulations to all selected students!" />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" onClick={publishUpdate} disabled={publishing}>
                  {publishing ? 'Publishing…' : 'Publish now'}
                </button>
                <button className="btn btn-ghost" onClick={() => setShowUpdate(false)}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Company full profile overlay */}
      {showCompany && co && (
        <SharedProfileCard
          type="company"
          data={{ ...co, userId: co.userId }}
          title={`Company Profile — ${co.companyName}`}
          onClose={() => setShowCompany(false)}
        />
      )}
    </div>
  );
};

const QBlock = ({ title, text }) => (
  <div style={{ marginBottom: 24 }}>
    <h2 style={M.h2}>{title}</h2>
    <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.75, background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 8, padding: '13px 16px' }}>{text}</p>
  </div>
);

const Info2 = ({ label, value }) => (
  <div style={{ background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 6, padding: '9px 13px' }}>
    <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '.07em', textTransform: 'uppercase', color: '#94A3B8', marginBottom: 3 }}>{label}</div>
    <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{value}</div>
  </div>
);

const PrintIcon  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>;
const CloseIcon  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;

const M = {
  overlay:  { position: 'fixed', inset: 0, background: 'rgba(15,23,42,.6)', backdropFilter: 'blur(6px)', zIndex: 550, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '24px', paddingTop: 'calc(var(--navbar-h,54px) + 16px)', overflowY: 'auto' },
  modal:    { background: '#fff', borderRadius: 14, overflow: 'hidden', width: '100%', maxWidth: 840, maxHeight: 'calc(100vh - var(--navbar-h,54px) - 48px)', display: 'flex', flexDirection: 'column', boxShadow: '0 24px 64px rgba(15,23,42,.22)', flexShrink: 0 },
  toolbar:  { background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', padding: '14px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 },
  toolTitle:{ fontFamily: 'Bodoni Moda,serif', fontStyle: 'italic', fontSize: 17, fontWeight: 700, color: '#F5FF00' },
  iconBtn:  { background: 'rgba(255,255,255,.1)', border: 'none', borderRadius: 6, width: 30, height: 30, cursor: 'pointer', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  h1:       { fontFamily: 'Bodoni Moda,serif', fontStyle: 'italic', fontSize: 24, fontWeight: 700, color: '#0F172A', marginBottom: 4 },
  h2:       { fontSize: 13, fontWeight: 700, letterSpacing: '.05em', textTransform: 'uppercase', color: '#94A3B8', borderBottom: '1.5px solid #E2E8F0', paddingBottom: 8, marginBottom: 14, marginTop: 0 },
  numGrid:  { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px,1fr))', gap: 10, marginBottom: 24 },
  numCell:  { background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 8, padding: '12px 14px' },
  numLabel: { fontSize: 10, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: '#94A3B8', marginBottom: 5 },
  numVal:   { fontFamily: 'Bodoni Moda,serif', fontSize: 22, fontWeight: 700 },
  td:       { padding: '9px 14px', borderBottom: '1px solid #F1F5F9', fontSize: 13, color: '#334155' },
};

export default ReportDetailModal;
