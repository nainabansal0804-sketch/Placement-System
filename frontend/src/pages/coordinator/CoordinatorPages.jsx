import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/common/DashboardLayout';
import SharedProfileCard from '../../components/common/SharedProfileCard';
import ReportDetailModal from './ReportDetailModal';
import { CompactBadge } from '../../components/student/BadgeDisplay';
import ActivityPanel from '../../components/common/ActivityPanel';
import DashboardPage from '../../components/common/DashboardPage';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import {
  RiDashboardLine, RiGroupLine, RiBuildingLine,
  RiFileChartLine, RiSearchLine, RiCheckLine, RiCloseLine,
  RiAlertLine, RiUser3Line, RiBarChartLine,
} from 'react-icons/ri';

const COORD_NAV = [
  { to: '/coordinator/dashboard',  label: 'Dashboard',      icon: RiDashboardLine },
  { to: '/coordinator/students',   label: 'Students',       icon: RiGroupLine },
  { to: '/coordinator/companies',  label: 'Companies',      icon: RiBuildingLine },
  { to: '/coordinator/reports',    label: 'Reports',        icon: RiFileChartLine },
  { to: '/coordinator/feed',       label: 'Placement Feed', icon: RiBarChartLine },
];

// ── Layout ────────────────────────────────────────────────────────────────────
export const CoordinatorLayout = () => (
  <DashboardLayout nav={COORD_NAV} role="coordinator" roleLabel="Placement Coordinator" />
);

// ── Stat card helper ──────────────────────────────────────────────────────────
const Stat = ({ label, value, color = '#2563EB', sub }) => (
  <div style={{ background: '#fff', border: '1.5px solid #E2E8F0', borderRadius: 10, padding: '16px 18px', borderTop: `3px solid ${color}`, boxShadow: '0 1px 3px rgba(15,23,42,.05)' }}>
    <div style={{ fontFamily: 'Bodoni Moda,serif', fontSize: 28, fontWeight: 700, color, lineHeight: 1 }}>{value}</div>
    <div style={{ fontSize: 12, color: '#64748B', marginTop: 5, fontWeight: 500 }}>{label}</div>
    {sub && <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 3 }}>{sub}</div>}
  </div>
);

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const CoordinatorDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/coordinator/overview').then(({ data }) => setData(data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-muted">Loading...</div>;
  const s = data.stats;

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 22, fontWeight: 600 }}>Coordinator Dashboard</h2>
        <p className="text-muted" style={{ marginTop: 4 }}>Platform-wide placement overview.</p>
      </div>

      {s.pendingCompanies > 0 && (
        <div style={alertBanner}>
          <RiAlertLine size={16} style={{ flexShrink: 0 }} />
          <span><strong>{s.pendingCompanies}</strong> company registration{s.pendingCompanies > 1 ? 's' : ''} awaiting approval.</span>
          <Link to="/coordinator/companies?status=pending" style={{ color: '#D97706', fontWeight: 500, fontSize: 13 }}>Review now</Link>
        </div>
      )}

      <div style={grid3}>
        <Stat label="Total students"       value={s.totalStudents}      color="#2563EB" />
        <Stat label="Placed students"      value={s.placedStudents}     color="#16A34A"  sub={`${s.placementRate}% placement rate`} />
        <Stat label="Suspended students"   value={s.suspendedStudents}  color="#DC2626" />
        <Stat label="Companies registered" value={s.totalCompanies}     color="#3B82F6" />
        <Stat label="Pending approvals"    value={s.pendingCompanies}   color="#D97706" />
        <Stat label="Total applications"   value={s.totalApplications}  color="#7c3aed" />
        <Stat label="Offers issued"        value={s.totalOffers}        color="#2563EB" />
        <Stat label="Offers accepted"      value={s.acceptedOffers}     color="#16A34A" />
      </div>

      {data.recentReports?.length > 0 && (
        <div style={{ marginTop: 32 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Placement reports awaiting acknowledgement</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {data.recentReports.map(r => (
              <div key={r._id} style={rptRow}>
                <div>
                  <div style={{ fontWeight: 500 }}>{r.companyId?.companyName}</div>
                  <div style={{ fontSize: 13, color: '#64748B' }}>
                    Hired: {r.totalHired} · Submitted {new Date(r.publishedAt).toLocaleDateString('en-IN')}
                  </div>
                </div>
                <Link to="/coordinator/reports" className="btn btn-sm btn-outline">View</Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ── Students Management ───────────────────────────────────────────────────────
export const CoordinatorStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const [filters,  setFilters]  = useState({ department: '', placementStatus: '', isSuspended: '' });
  const [selected, setSelected] = useState(null); // student for report modal
  const [report,   setReport]   = useState(null);
  const [suspendModal, setSuspendModal] = useState(null);
  const [suspendReason, setSuspendReason] = useState('');

  const fetch = async () => {
    setLoading(true);
    const params = new URLSearchParams({ search, ...filters });
    Object.keys(filters).forEach(k => !filters[k] && params.delete(k));
    const { data } = await api.get(`/coordinator/students?${params}`);
    setStudents(data.students);
    setLoading(false);
  };

  useEffect(() => { fetch(); }, [filters]);

  const openReport = async (student) => {
    setSelected(student);
    const { data } = await api.get(`/coordinator/students/${student._id}/report`);
    setReport(data);
  };

  const suspend = async () => {
    if (!suspendReason.trim()) { toast.error('Reason required.'); return; }
    await api.put(`/coordinator/students/${suspendModal._id}/suspend`, { reason: suspendReason });
    toast.success('Student suspended.'); setSuspendModal(null); setSuspendReason(''); fetch();
  };

  const unsuspend = async (id) => {
    await api.put(`/coordinator/students/${id}/unsuspend`);
    toast.success('Student unsuspended.'); fetch();
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 600 }}>Students</h2>
        <p className="text-muted" style={{ marginTop: 4 }}>Manage student accounts and view individual reports.</p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 180 }}>
          <RiSearchLine size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#64748B' }} />
          <input className="input" value={search} onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetch()}
            placeholder="Search name or email..." style={{ paddingLeft: 34 }} />
        </div>
        <select className="input" style={{ width: 160 }} value={filters.department}
          onChange={e => setFilters(p => ({ ...p, department: e.target.value }))}>
          <option value="">All departments</option>
          {['Shift 1','Shift 2'].map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select className="input" style={{ width: 150 }} value={filters.placementStatus}
          onChange={e => setFilters(p => ({ ...p, placementStatus: e.target.value }))}>
          <option value="">All statuses</option>
          <option value="not_placed">Not placed</option>
          <option value="placed">Placed</option>
          <option value="opted_out">Opted out</option>
        </select>
        <select className="input" style={{ width: 140 }} value={filters.isSuspended}
          onChange={e => setFilters(p => ({ ...p, isSuspended: e.target.value }))}>
          <option value="">All</option>
          <option value="true">Suspended</option>
          <option value="false">Active</option>
        </select>
        <button className="btn btn-primary btn-sm" onClick={fetch}>Search</button>
      </div>

      {loading ? <div className="text-muted">Loading...</div>
        : students.length === 0 ? <div style={empty}>No students found.</div>
        : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {students.map(s => (
              <div key={s._id} style={row}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600 }}>{s.userId?.name}</span>
                    <span style={{ fontSize: 12, color: '#64748B' }}>{s.rollNumber}</span>
                    <span className={`badge ${s.placementStatus === 'placed' ? 'badge-success' : 'badge-gray'}`}>{s.placementStatus?.replace('_',' ')}</span>
                    {s.isSuspended && <span className="badge badge-danger">Suspended</span>}
                  </div>
                  <div style={{ fontSize: 13, color: '#64748B', marginTop: 3 }}>
                    {s.userId?.email} · {s.department} · CGPA: {s.cgpa || '—'}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <button className="btn btn-sm btn-outline" onClick={() => openReport(s)}>
                    <RiUser3Line size={13} />Report
                  </button>
                  {s.isSuspended
                    ? <button className="btn btn-sm btn-outline" style={{ color: '#16A34A', borderColor: '#16A34A' }} onClick={() => unsuspend(s._id)}>Unsuspend</button>
                    : <button className="btn btn-sm btn-ghost" style={{ color: '#DC2626' }} onClick={() => setSuspendModal(s)}>Suspend</button>}
                </div>
              </div>
            ))}
          </div>
        )}

      {/* Suspend modal */}
      {suspendModal && (
        <div style={overlay}>
          <div style={modal}>
            <h3 style={{ fontWeight: 600, marginBottom: 4 }}>Suspend student</h3>
            <p style={{ fontSize: 13, color: '#64748B', marginBottom: 16 }}>{suspendModal.userId?.name} · {suspendModal.rollNumber}</p>
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label>Reason *</label>
              <textarea className="input" rows={3} value={suspendReason} onChange={e => setSuspendReason(e.target.value)} placeholder="Reason for suspension..." />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-danger" onClick={suspend}>Confirm suspend</button>
              <button className="btn btn-ghost" onClick={() => { setSuspendModal(null); setSuspendReason(''); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Report modal */}
      {selected && report && (
        <div style={overlay}>
          <div style={{ ...modal, maxWidth: 640, maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div>
                <h3 style={{ fontWeight: 600 }}>{report.student?.userId?.name}</h3>
                <div style={{ fontSize: 13, color: '#64748B' }}>{report.student?.rollNumber} · {report.student?.department}</div>
              </div>
              <button onClick={() => { setSelected(null); setReport(null); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: '#64748B' }}>✕</button>
            </div>

            <div style={statGrid}>
              {[
                ['Applications', report.stats.totalApplications, '#2563EB'],
                ['Shortlisted',  report.stats.shortlisted,  '#2563EB'],
                ['Rejected',     report.stats.rejected,     '#DC2626'],
                ['Selected',     report.stats.selected,     '#16A34A'],
              ].map(([l, v, c]) => (
                <div key={l} style={{ background: '#F8FAFC', borderRadius: 8, padding: '12px 16px', borderTop: `2px solid ${c}` }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: c }}>{v}</div>
                  <div style={{ fontSize: 12, color: '#64748B' }}>{l}</div>
                </div>
              ))}
            </div>

            <h4 style={{ fontWeight: 600, fontSize: 14, margin: '20px 0 10px' }}>Applications</h4>
            {report.applications.length === 0 ? <div className="text-muted text-sm">No applications.</div>
              : report.applications.map(a => (
                <div key={a._id} style={{ ...row, marginBottom: 8, padding: '12px 14px' }}>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: 14 }}>{a.jobId?.title}</div>
                    <div style={{ fontSize: 12, color: '#64748B' }}>{a.companyId?.companyName} · Applied {new Date(a.createdAt).toLocaleDateString('en-IN')}</div>
                  </div>
                  <span className={`badge ${a.status === 'rejected' ? 'badge-danger' : a.status === 'offered' ? 'badge-success' : 'badge-navy'}`}>{a.status}</span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ── Companies Management ──────────────────────────────────────────────────────
export const CoordinatorCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [filters,   setFilters]   = useState({ registrationStatus: '', isSuspended: '' });
  const [search,    setSearch]    = useState('');
  const [jobsModal, setJobsModal] = useState(null);
  const [jobs,      setJobs]      = useState([]);
  const [suspendModal, setSuspendModal] = useState(null);
  const [suspendReason, setSuspendReason] = useState('');
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectNote, setRejectNote] = useState('');
  const [viewingCompany, setViewingCompany] = useState(null);
  const [fullCompany,   setFullCompany]   = useState(null);

  const fetch = async () => {
    setLoading(true);
    const params = new URLSearchParams({ search, ...filters });
    Object.keys(filters).forEach(k => !filters[k] && params.delete(k));
    const { data } = await api.get(`/coordinator/companies?${params}`);
    setCompanies(data.companies);
    setLoading(false);
  };

  useEffect(() => { fetch(); }, [filters]);

  const approve = async (id) => {
    await api.put(`/coordinator/companies/${id}/approve`);
    toast.success('Company approved.'); fetch();
  };
  const reject = async () => {
    if (!rejectNote.trim()) { toast.error('Reason required.'); return; }
    await api.put(`/coordinator/companies/${rejectModal._id}/reject`, { note: rejectNote });
    toast.success('Company rejected.'); setRejectModal(null); setRejectNote(''); fetch();
  };
  const suspend = async () => {
    if (!suspendReason.trim()) { toast.error('Reason required.'); return; }
    await api.put(`/coordinator/companies/${suspendModal._id}/suspend`, { reason: suspendReason });
    toast.success('Company suspended.'); setSuspendModal(null); setSuspendReason(''); fetch();
  };
  const unsuspend = async (id) => {
    await api.put(`/coordinator/companies/${id}/unsuspend`);
    toast.success('Company unsuspended.'); fetch();
  };
  const viewJobs = async (c) => {
    const { data } = await api.get(`/coordinator/companies/${c._id}/jobs`);
    setJobs(data.jobs); setJobsModal(c);
  };

  const viewFullProfile = async (company) => {
    try {
      const { data } = await api.get(`/coordinator/companies/${company._id}/full`);
      setFullCompany(data.company);
      setViewingCompany(company);
    } catch {
      toast.error('Failed to load company profile.');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 600 }}>Companies</h2>
        <p className="text-muted" style={{ marginTop: 4 }}>Approve registrations, view JDs, and manage company accounts.</p>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 180 }}>
          <RiSearchLine size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#64748B' }} />
          <input className="input" value={search} onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetch()}
            placeholder="Search company name..." style={{ paddingLeft: 34 }} />
        </div>
        <select className="input" style={{ width: 160 }} value={filters.registrationStatus}
          onChange={e => setFilters(p => ({ ...p, registrationStatus: e.target.value }))}>
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <button className="btn btn-primary btn-sm" onClick={fetch}>Search</button>
      </div>

      {loading ? <div className="text-muted">Loading...</div>
        : companies.length === 0 ? <div style={empty}>No companies found.</div>
        : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {companies.map(c => (
              <div key={c._id} style={row}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600 }}>{c.companyName}</span>
                    <span className="badge badge-gray">{c.industry}</span>
                    <span className={`badge ${c.registrationStatus === 'approved' ? 'badge-success' : c.registrationStatus === 'rejected' ? 'badge-danger' : 'badge-warning'}`}>{c.registrationStatus}</span>
                    {c.isSuspended && <span className="badge badge-danger">Suspended</span>}
                  </div>
                  <div style={{ fontSize: 13, color: '#64748B', marginTop: 3 }}>
                    {c.userId?.email} · HR: {c.hrName || c.userId?.name} · Registered {new Date(c.createdAt).toLocaleDateString('en-IN')}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0, flexWrap: 'wrap' }}>
                  <button className="btn btn-sm btn-ghost" onClick={() => viewFullProfile(c)}>Full Profile</button>
                  <button className="btn btn-sm btn-ghost" onClick={() => viewJobs(c)}>View JDs</button>
                  {c.registrationStatus === 'pending' && (
                    <>
                      <button className="btn btn-sm btn-outline" style={{ color: '#16A34A', borderColor: '#16A34A' }} onClick={() => approve(c._id)}>
                        <RiCheckLine size={13} />Approve
                      </button>
                      <button className="btn btn-sm btn-ghost" style={{ color: '#DC2626' }} onClick={() => setRejectModal(c)}>
                        <RiCloseLine size={13} />Reject
                      </button>
                    </>
                  )}
                  {c.registrationStatus === 'approved' && !c.isSuspended && (
                    <button className="btn btn-sm btn-ghost" style={{ color: '#DC2626' }} onClick={() => setSuspendModal(c)}>Suspend</button>
                  )}
                  {c.isSuspended && (
                    <button className="btn btn-sm btn-outline" style={{ color: '#16A34A', borderColor: '#16A34A' }} onClick={() => unsuspend(c._id)}>Unsuspend</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

      {/* Jobs modal */}
      {jobsModal && (
        <div style={overlay}>
          <div style={{ ...modal, maxWidth: 600, maxHeight: '80vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ fontWeight: 600 }}>JDs — {jobsModal.companyName}</h3>
              <button onClick={() => setJobsModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: '#64748B' }}>✕</button>
            </div>
            {jobs.length === 0 ? <div className="text-muted">No job listings posted.</div>
              : jobs.map(j => (
                <div key={j._id} style={{ ...row, marginBottom: 8, padding: '12px 14px' }}>
                  <div>
                    <div style={{ fontWeight: 500 }}>{j.title}</div>
                    <div style={{ fontSize: 12, color: '#64748B' }}>{j.jobType} · {j.location || 'Remote'} · CGPA ≥ {j.cgpaCutoff || 0}</div>
                  </div>
                  <span className={`badge ${j.status === 'published' ? 'badge-success' : j.status === 'closed' ? 'badge-danger' : 'badge-gray'}`}>{j.status}</span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Suspend modal */}
      {suspendModal && (
        <div style={overlay}>
          <div style={modal}>
            <h3 style={{ fontWeight: 600, marginBottom: 4 }}>Suspend company</h3>
            <p style={{ fontSize: 13, color: '#64748B', marginBottom: 16 }}>{suspendModal.companyName}</p>
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label>Reason *</label>
              <textarea className="input" rows={3} value={suspendReason} onChange={e => setSuspendReason(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-danger" onClick={suspend}>Confirm suspend</button>
              <button className="btn btn-ghost" onClick={() => { setSuspendModal(null); setSuspendReason(''); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Full Company Profile */}
      {viewingCompany && fullCompany && (
        <SharedProfileCard
          type="company"
          data={fullCompany}
          title={`Company Profile — ${fullCompany.companyName}`}
          onClose={() => { setViewingCompany(null); setFullCompany(null); }}
          actions={
            viewingCompany.registrationStatus === 'pending' ? [
              {
                label: 'Approve',
                style: 'success',
                onClick: async () => {
                  await api.put(`/coordinator/companies/${viewingCompany._id}/approve`);
                  toast.success('Company approved. Approval email sent to HR.');
                  setViewingCompany(null); setFullCompany(null); fetch();
                }
              }
            ] : []
          }
        />
      )}

      {/* Reject modal */}
      {rejectModal && (
        <div style={overlay}>
          <div style={modal}>
            <h3 style={{ fontWeight: 600, marginBottom: 4 }}>Reject registration</h3>
            <p style={{ fontSize: 13, color: '#64748B', marginBottom: 16 }}>{rejectModal.companyName}</p>
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label>Reason *</label>
              <textarea className="input" rows={3} value={rejectNote} onChange={e => setRejectNote(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-danger" onClick={reject}>Confirm reject</button>
              <button className="btn btn-ghost" onClick={() => { setRejectModal(null); setRejectNote(''); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Reports ───────────────────────────────────────────────────────────────────
export const CoordinatorReports = () => {
  const [reports,   setReports]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [detailId,  setDetailId]  = useState(null);

  const fetch = () => {
    api.get('/coordinator/reports')
      .then(({ data }) => setReports(data.reports))
      .finally(() => setLoading(false));
  };
  useEffect(fetch, []);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: '#2563EB', marginBottom: 6 }}>Coordinator</div>
        <h2 style={{ fontFamily: 'Bodoni Moda,serif', fontStyle: 'italic', fontSize: 26, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>Placement Reports</h2>
        <p style={{ fontSize: 13, color: '#64748B' }}>Review, acknowledge, and broadcast drive summaries from companies.</p>
      </div>

      {loading ? <div className="text-muted">Loading...</div>
        : reports.length === 0 ? <div style={empty}>No reports submitted yet.</div>
        : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {reports.map(r => (
              <div key={r._id} style={row}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, fontSize: 15 }}>{r.companyId?.companyName}</span>
                    <span className={`badge ${r.status === 'acknowledged' ? 'badge-success' : r.status === 'submitted' ? 'badge-info' : 'badge-gray'}`}>{r.status}</span>
                  </div>
                  <div style={{ fontSize: 13, color: '#64748B' }}>
                    {r.jobId?.title || 'Campus drive'} · Hired: {r.totalHired} · Avg CTC: {r.averageCtc || '—'} LPA
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  <button className="btn btn-sm btn-primary" onClick={() => setDetailId(r._id)}>
                    View Report
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      {detailId && (
        <ReportDetailModal
          reportId={detailId}
          onClose={() => setDetailId(null)}
          onAcknowledged={() => { fetch(); }}
        />
      )}
    </div>
  );
};

// Badge config for coordinator view
const BADGE_CFG_COORD = {
  Elite:  { gradient: 'linear-gradient(135deg,#0F172A,#2563EB)', glow: '', text: '#F5FF00', sub: '', icon: '◆' },
  Gold:   { gradient: 'linear-gradient(135deg,#451A03,#D97706)', glow: '', text: '#FEF3C7', sub: '', icon: '▲' },
  Silver: { gradient: 'linear-gradient(135deg,#1E293B,#64748B)', glow: '', text: '#F1F5F9', sub: '', icon: '●' },
  Bronze: { gradient: 'linear-gradient(135deg,#3B1A0A,#9A3412)', glow: '', text: '#FED7AA', sub: '', icon: '◇' },
};

// ── Shared styles ─────────────────────────────────────────────────────────────
const grid3     = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16, marginTop: 8 };
const statGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px,1fr))', gap: 10, marginBottom: 16 };
const alertBanner = { display: 'flex', alignItems: 'center', gap: 10, background: '#FFFBEB', border: '1.5px solid #FDE68A', borderRadius: 6, padding: '10px 16px', fontSize: 13, color: '#92400E', fontWeight: 500, marginBottom: 20 };
const row = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, background: '#fff', border: '1.5px solid #E2E8F0', borderRadius: 10, padding: '13px 18px', boxShadow: '0 1px 3px rgba(15,23,42,.04)' };
const rptRow = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 8, padding: '12px 16px' };
const empty = { textAlign: 'center', padding: '56px 24px', color: '#94A3B8', fontSize: 14, fontWeight: 500 };
const overlay = { position: 'fixed', inset: 0, background: 'rgba(15,23,42,.35)', backdropFilter: 'blur(4px)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 };
const modal = { background: '#F5FAFF', border: '1.5px solid #CBD5E1', borderRadius: 12, padding: '28px', width: '100%', maxWidth: 480, boxShadow: '0 20px 48px rgba(15,23,42,.15)' };
