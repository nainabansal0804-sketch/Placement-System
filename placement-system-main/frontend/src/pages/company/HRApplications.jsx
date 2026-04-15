import SharedProfileCard from '../../components/common/SharedProfileCard';
import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { RiCheckLine, RiCloseLine, RiCalendarLine, RiGiftLine } from 'react-icons/ri';

const STATUS_BADGE = {
  applied:      'badge-navy',
  shortlisted:  'badge-info',
  in_interview: 'badge-warning',
  selected:     'badge-success',
  offered:      'badge-success',
  rejected:     'badge-danger',
  withdrawn:    'badge-gray',
};

// ─── Applications List ────────────────────────────────────────────────────────
const HRApplications = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const jobId = searchParams.get('jobId') || '';

  const [apps,    setApps]    = useState([]);
  const [jobs,    setJobs]    = useState([]);
  const [filter,  setFilter]  = useState({ jobId, status: '' });
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get('/jobs/hr/my').then(({ data }) => setJobs(data.jobs));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filter.jobId)  params.set('jobId',  filter.jobId);
    if (filter.status) params.set('status', filter.status);
    api.get(`/applications/hr?${params}`)
      .then(({ data }) => setApps(data.applications))
      .finally(() => setLoading(false));
  }, [filter]);

  const shortlist = async (id) => {
    await api.put(`/applications/hr/${id}/shortlist`);
    toast.success('Shortlisted.'); refreshApp(id, 'shortlisted');
  };
  const select = async (id) => {
    await api.put(`/applications/hr/${id}/select`);
    toast.success('Marked as selected.'); refreshApp(id, 'selected');
  };
  const refreshApp = (id, status) => setApps(prev => prev.map(a => a._id === id ? { ...a, status } : a));

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 600 }}>Applications</h2>
        <p className="text-muted" style={{ marginTop: 4 }}>Review, shortlist, and manage candidates.</p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
        <select className="input" value={filter.jobId} onChange={e => setFilter(p => ({ ...p, jobId: e.target.value }))} style={{ width: 220 }}>
          <option value="">All jobs</option>
          {jobs.map(j => <option key={j._id} value={j._id}>{j.title}</option>)}
        </select>
        <select className="input" value={filter.status} onChange={e => setFilter(p => ({ ...p, status: e.target.value }))} style={{ width: 160 }}>
          <option value="">All statuses</option>
          {Object.keys(STATUS_BADGE).map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? <div className="text-muted">Loading...</div>
        : apps.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748B' }}>No applications found.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {apps.map(app => (
              <div key={app._id} style={appRow}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, fontSize: 15 }}>{app.studentId?.userId?.name}</span>
                    <span style={{ fontSize: 12, color: '#64748B' }}>{app.studentId?.userId?.email}</span>
                    <span className={`badge ${STATUS_BADGE[app.status] || 'badge-gray'}`}>{app.status}</span>
                  </div>
                  <div style={{ fontSize: 13, color: '#64748B', marginTop: 4 }}>
                    {app.jobId?.title} · Roll: {app.studentId?.rollNumber} · CGPA: {app.studentId?.cgpa} · Dept: {app.studentId?.department}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                    Applied {new Date(app.createdAt).toLocaleDateString('en-IN')}
                    {app.studentId?.resumeUrl && <> · <a href={app.studentId.resumeUrl} target="_blank" rel="noreferrer" style={{ color: '#2563EB' }}>View resume</a></>}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0, flexWrap: 'wrap' }}>
                  {app.status === 'applied' && (
                    <button className="btn btn-sm btn-outline" onClick={() => shortlist(app._id)}>
                      <RiCheckLine size={14} />Shortlist
                    </button>
                  )}
                  {app.status === 'in_interview' && (
                    <button className="btn btn-sm btn-primary" onClick={() => select(app._id)}>
                      <RiCheckLine size={14} />Mark selected
                    </button>
                  )}
                  {['shortlisted', 'in_interview'].includes(app.status) && (
                    <button className="btn btn-sm btn-ghost" style={{ color: '#3B82F6' }}
                      onClick={() => navigate(`/company/interviews?applicationId=${app._id}`)}>
                      <RiCalendarLine size={14} />Schedule
                    </button>
                  )}
                  {app.status === 'selected' && (
                    <button className="btn btn-sm btn-ghost" style={{ color: '#16A34A' }}
                      onClick={() => setSelected(app)}>
                      <RiGiftLine size={14} />Issue offer
                    </button>
                  )}
                  <button className="btn btn-sm btn-ghost" style={{ color: '#2563EB' }}
                    onClick={() => setViewingStudent({
                      profile: app.studentId,
                      user: app.studentId?.userId,
                    })}>
                    View Profile
                  </button>
                  {!['rejected','withdrawn','offered'].includes(app.status) && (
                    <RejectBtn appId={app._id} onDone={() => refreshApp(app._id, 'rejected')} />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

      {/* Student Profile View */}
      {viewingStudent && (
        <SharedProfileCard
          type="student"
          data={viewingStudent.profile}
          user={viewingStudent.user}
          title="Applicant Profile"
          onClose={() => setViewingStudent(null)}
        />
      )}

      {/* Issue Offer Modal */}
      {selected && <IssueOfferModal app={selected} onClose={() => setSelected(null)} onDone={() => { refreshApp(selected._id, 'offered'); setSelected(null); }} />}
    </div>
  );
};

// ─── Inline Reject ────────────────────────────────────────────────────────────
const RejectBtn = ({ appId, onDone }) => {
  const [open, setOpen]   = useState(false);
  const [feedback, setFb] = useState('');

  const reject = async () => {
    await api.put(`/applications/hr/${appId}/reject`, { feedback });
    toast.success('Application rejected.'); onDone(); setOpen(false);
  };

  if (!open) return (
    <button className="btn btn-sm btn-ghost" style={{ color: '#DC2626' }} onClick={() => setOpen(true)}>
      <RiCloseLine size={14} />Reject
    </button>
  );

  return (
    <div style={rejectInline}>
      <textarea className="input" rows={2} value={feedback} onChange={e => setFb(e.target.value)}
        placeholder="Rejection feedback (optional)" style={{ marginBottom: 8 }} />
      <div style={{ display: 'flex', gap: 6 }}>
        <button className="btn btn-sm btn-danger" onClick={reject}>Confirm reject</button>
        <button className="btn btn-sm btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </div>
  );
};

// ─── Issue Offer Modal ────────────────────────────────────────────────────────
const IssueOfferModal = ({ app, onClose, onDone }) => {
  const [form, setForm] = useState({ role: '', ctc: '', joiningLocation: '', joiningDate: '', expiresAt: '' });
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!form.role || !form.ctc) { toast.error('Role and CTC are required.'); return; }
    setSaving(true);
    try {
      await api.post('/offers/hr', { applicationId: app._id, ...form });
      toast.success('Offer issued!'); onDone();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to issue offer.'); }
    finally { setSaving(false); }
  };

  const s = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  return (
    <div style={modalOverlay}>
      <div style={modalBox}>
        <h3 style={{ fontWeight: 600, marginBottom: 4 }}>Issue offer</h3>
        <p style={{ fontSize: 13, color: '#64748B', marginBottom: 20 }}>
          Offering to: <strong>{app.studentId?.userId?.name}</strong> for <strong>{app.jobId?.title}</strong>
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div className="form-group" style={{ gridColumn: '1/-1' }}>
            <label>Role / designation *</label>
            <input name="role" className="input" value={form.role} onChange={s} placeholder="e.g. Software Engineer" />
          </div>
          <div className="form-group">
            <label>CTC (LPA) *</label>
            <input name="ctc" type="number" step="0.1" className="input" value={form.ctc} onChange={s} />
          </div>
          <div className="form-group">
            <label>Joining location</label>
            <input name="joiningLocation" className="input" value={form.joiningLocation} onChange={s} placeholder="e.g. Bengaluru" />
          </div>
          <div className="form-group">
            <label>Joining date</label>
            <input name="joiningDate" type="date" className="input" value={form.joiningDate} onChange={s} />
          </div>
          <div className="form-group">
            <label>Offer expires on</label>
            <input name="expiresAt" type="date" className="input" value={form.expiresAt} onChange={s} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button className="btn btn-primary" onClick={submit} disabled={saving}>{saving ? 'Issuing...' : 'Issue offer'}</button>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

const appRow = { display: 'flex', alignItems: 'flex-start', gap: 16, background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: 12, padding: '16px 20px' };
const rejectInline = { marginTop: 10, padding: 12, background: '#F8FAFC', borderRadius: 8, border: '1px solid #E2E8F0' };
const modalOverlay = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,.4)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 };
const modalBox = { background: '#ffffff', borderRadius: 14, padding: 32, width: '100%', maxWidth: 480, boxShadow: '0 10px 32px rgba(15,23,42,.10)' };

export default HRApplications;
