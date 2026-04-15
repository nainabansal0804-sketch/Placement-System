import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';

const STATUS_LABELS = {
  applied:      { label: 'Applied',       cls: 'badge-navy'    },
  shortlisted:  { label: 'Shortlisted',   cls: 'badge-info'    },
  in_interview: { label: 'In Interview',  cls: 'badge-warning' },
  selected:     { label: 'Selected',      cls: 'badge-success' },
  offered:      { label: 'Offer Received',cls: 'badge-success' },
  rejected:     { label: 'Rejected',      cls: 'badge-danger'  },
  withdrawn:    { label: 'Withdrawn',     cls: 'badge-gray'    },
};

const MyApplications = () => {
  const [apps,    setApps]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState('');
  const [expanded, setExpanded] = useState(null);
  const [detail,   setDetail]  = useState({});

  useEffect(() => {
    const params = filter ? `?status=${filter}` : '';
    api.get(`/applications/my${params}`)
      .then(({ data }) => setApps(data.applications))
      .finally(() => setLoading(false));
  }, [filter]);

  const toggleExpand = async (id) => {
    if (expanded === id) { setExpanded(null); return; }
    setExpanded(id);
    if (!detail[id]) {
      const { data } = await api.get(`/applications/my/${id}`);
      setDetail(prev => ({ ...prev, [id]: data }));
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: '22px', fontWeight: 600 }}>My Applications</h2>
        <p className="text-muted" style={{ marginTop: 4 }}>Track every application and its current status.</p>
      </div>

      {/* Status filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {[['', 'All'], ...Object.entries(STATUS_LABELS).map(([k, v]) => [k, v.label])].map(([val, lbl]) => (
          <button key={val} onClick={() => { setFilter(val); setLoading(true); }}
            className={`btn btn-sm ${filter === val ? 'btn-primary' : 'btn-outline'}`}>
            {lbl}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-muted">Loading applications...</div>
      ) : apps.length === 0 ? (
        <div style={emptyState}>
          <div style={{ fontSize: '40px', marginBottom: 12 }}>📋</div>
          <div style={{ fontWeight: 500, marginBottom: 8 }}>No applications yet</div>
          <p className="text-muted" style={{ fontSize: '13px' }}>Browse open jobs and start applying!</p>
          <Link to="/student/jobs" className="btn btn-primary" style={{ marginTop: 16, display: 'inline-flex' }}>Browse jobs</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {apps.map(app => {
            const s = STATUS_LABELS[app.status] || { label: app.status, cls: 'badge-gray' };
            const isOpen = expanded === app._id;
            const d = detail[app._id];

            return (
              <div key={app._id} style={appCard}>
                {/* Summary row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer' }}
                  onClick={() => toggleExpand(app._id)}>
                  {app.companyId?.logoUrl
                    ? <img src={app.companyId.logoUrl} alt="" style={logoSm} />
                    : <div style={logoFallback}>{app.companyId?.companyName?.[0]}</div>}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {app.jobId?.title}
                    </div>
                    <div style={{ fontSize: '13px', color: '#334155' }}>
                      {app.companyId?.companyName} · {app.jobId?.jobType}
                    </div>
                  </div>
                  <span className={`badge ${s.cls}`}>{s.label}</span>
                  <span style={{ color: '#64748B', fontSize: 18 }}>{isOpen ? '▲' : '▼'}</span>
                </div>

                {/* Expanded detail */}
                {isOpen && (
                  <div style={{ marginTop: 20, borderTop: '1px solid #E2E8F0', paddingTop: 20 }}>
                    {/* Timeline */}
                    <div style={{ marginBottom: 20 }}>
                      <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: 12, color: '#334155' }}>APPLICATION TIMELINE</div>
                      <div style={{ position: 'relative', paddingLeft: 24 }}>
                        {app.timeline?.map((t, i) => (
                          <div key={i} style={timelineItem}>
                            <div style={timelineDot} />
                            <div>
                              <span style={{ fontWeight: 500, fontSize: '13px' }}>{STATUS_LABELS[t.status]?.label || t.status}</span>
                              {t.note && <span style={{ fontSize: '12px', color: '#64748B', marginLeft: 8 }}>{t.note}</span>}
                              <div style={{ fontSize: '11px', color: '#64748B', marginTop: 2 }}>
                                {new Date(t.changedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Rejection feedback */}
                    {app.status === 'rejected' && app.rejectedAt?.feedback && (
                      <div style={feedbackBox}>
                        <div style={{ fontSize: '12px', fontWeight: 600, color: '#DC2626', marginBottom: 4 }}>FEEDBACK FROM HR</div>
                        <div style={{ fontSize: '13px' }}>{app.rejectedAt.feedback}</div>
                      </div>
                    )}

                    {/* Upcoming interviews */}
                    {d?.interviews?.filter(i => i.result === 'pending').length > 0 && (
                      <div style={{ marginBottom: 16 }}>
                        <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: 10, color: '#334155' }}>UPCOMING INTERVIEWS</div>
                        {d.interviews.filter(i => i.result === 'pending').map(iv => (
                          <div key={iv._id} style={interviewCard}>
                            <div style={{ fontWeight: 500, fontSize: '14px' }}>Round {iv.roundNumber}: {iv.roundName}</div>
                            <div style={{ fontSize: '13px', color: '#334155', marginTop: 4 }}>
                              {new Date(iv.scheduledAt).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                              {iv.venue && ` · ${iv.venue}`}
                              {iv.meetLink && <> · <a href={iv.meetLink} target="_blank" rel="noreferrer" style={{ color: '#2563EB' }}>Join meeting</a></>}
                            </div>
                            {iv.instructions && <div style={{ fontSize: '12px', color: '#64748B', marginTop: 6 }}>{iv.instructions}</div>}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Withdraw */}
                    {['applied', 'shortlisted'].includes(app.status) && (
                      <button className="btn btn-sm btn-danger" onClick={async () => {
                        if (!confirm('Withdraw this application?')) return;
                        await api.put(`/applications/my/${app._id}/withdraw`);
                        setApps(prev => prev.map(a => a._id === app._id ? { ...a, status: 'withdrawn' } : a));
                      }}>
                        Withdraw application
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const emptyState  = { textAlign: 'center', padding: '60px 20px' };
const appCard     = { background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px' };
const logoSm      = { width: 36, height: 36, borderRadius: 8, objectFit: 'contain', border: '1px solid #E2E8F0', flexShrink: 0 };
const logoFallback = { width: 36, height: 36, borderRadius: 8, background: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 };
const timelineItem = { display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 14, position: 'relative' };
const timelineDot  = { position: 'absolute', left: -24, top: 4, width: 10, height: 10, borderRadius: '50%', background: '#2563EB', border: '2px solid #DBEAFE' };
const feedbackBox  = { background: '#FEF2F2', border: '1px solid #fca5a5', borderRadius: 8, padding: '12px 14px', marginBottom: 16 };
const interviewCard = { background: '#EFF6FF', border: '1px solid #DBEAFE', borderRadius: 8, padding: '12px 14px', marginBottom: 8 };

export default MyApplications;
