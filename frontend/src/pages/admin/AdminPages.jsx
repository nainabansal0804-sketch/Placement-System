import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { RiBarChartLine } from 'react-icons/ri';
import ActivityPanel from '../../components/common/ActivityPanel';
import DashboardPage from '../../components/common/DashboardPage';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { RiDashboardLine, RiGroupLine, RiAddLine, RiToggleLine, RiDeleteBinLine, RiSearchLine, RiKeyLine } from 'react-icons/ri';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Dashboard',      icon: RiDashboardLine },
  { to: '/admin/users',     label: 'User Management', icon: RiGroupLine },
  { to: '/admin/feed',      label: 'Placement Feed',  icon: RiBarChartLine },
];

const ROLE_BADGE = {
  admin:       'badge-danger',
  coordinator: 'badge-info',
  student:     'badge-navy',
  company_hr:  'badge-warning',
};

// ── Layout ────────────────────────────────────────────────────────────────────
export const AdminLayout = () => (
  <DashboardLayout nav={ADMIN_NAV} role="admin" roleLabel="System Admin" />
);

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const AdminDashboard = () => {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/system-stats').then(({ data }) => setStats(data.stats)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-muted">Loading...</div>;

  const activityItems = [
    { label: 'Total Users',     value: stats.totalUsers,        color: 'blue'   },
    { label: 'Students',        value: stats.students,          color: 'blue'   },
    { label: 'Company HRs',     value: stats.companies,         color: 'violet' },
    { label: 'Coordinators',    value: stats.coordinators,      color: 'grey'   },
    { label: 'Published Jobs',  value: stats.publishedJobs,     color: 'green'  },
    { label: 'Applications',    value: stats.totalApplications, color: 'amber'  },
  ];

  return (
    <DashboardPage panel={<ActivityPanel items={activityItems} title="System Activity" />}>
      <div className="page-header">
        <div className="section-label">Admin Dashboard</div>
        <h2 style={{ fontStyle: 'italic' }}>System Overview</h2>
        <p>Platform-wide user and activity management.</p>
      </div>

      <div style={{ background: '#fff', border: '1.5px solid #E2E8F0', borderRadius: 12, padding: '22px 24px', marginBottom: 24, boxShadow: '0 1px 3px rgba(15,23,42,.05)' }}>
        <h4 style={{ marginBottom: 14, color: '#0F172A' }}>Admin responsibilities</h4>
        <ul style={{ fontSize: 14, color: '#475569', lineHeight: 2.2, paddingLeft: 20, listStyleType: 'disc' }}>
          <li>Create and manage <strong>coordinator</strong> accounts from User Management.</li>
          <li>Activate or deactivate any user account on the platform.</li>
          <li>Reset passwords for any user.</li>
          <li>Delete student and company HR accounts (with cascade).</li>
          <li>Monitor overall platform activity through system stats.</li>
        </ul>
      </div>
    </DashboardPage>
  );
};

// ── User Management ───────────────────────────────────────────────────────────
export const AdminUsers = () => {
  const [users,       setUsers]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [filters,     setFilters]     = useState({ role: '', search: '' });
  const [createModal, setCreateModal] = useState(false);
  const [resetModal,  setResetModal]  = useState(null);
  const [newUser,     setNewUser]     = useState({ name: '', email: '', password: '', role: 'coordinator' });
  const [newPassword, setNewPassword] = useState('');
  const [saving,      setSaving]      = useState(false);

  const fetch = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.role)   params.set('role',   filters.role);
    if (filters.search) params.set('search', filters.search);
    const { data } = await api.get(`/admin/users?${params}`);
    setUsers(data.users);
    setLoading(false);
  };

  useEffect(() => { fetch(); }, [filters.role]);

  const toggleActive = async (id) => {
    await api.put(`/admin/users/${id}/toggle-active`);
    toast.success('Account status updated.'); fetch();
  };

  const deleteUser = async (id, name) => {
    if (!confirm(`Delete account for ${name}? This cannot be undone.`)) return;
    await api.delete(`/admin/users/${id}`);
    toast.success('User deleted.'); fetch();
  };

  const handleCreate = async () => {
    if (!newUser.name || !newUser.email || !newUser.password) { toast.error('All fields required.'); return; }
    setSaving(true);
    try {
      await api.post('/admin/users', newUser);
      toast.success(`${newUser.role} account created.`);
      setCreateModal(false); setNewUser({ name: '', email: '', password: '', role: 'coordinator' }); fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed.'); }
    finally { setSaving(false); }
  };

  const handleReset = async () => {
    if (!newPassword || newPassword.length < 6) { toast.error('Min 6 characters.'); return; }
    await api.put(`/admin/users/${resetModal._id}/reset-password`, { newPassword });
    toast.success('Password reset.'); setResetModal(null); setNewPassword('');
  };

  const nu = (f, v) => setNewUser(p => ({ ...p, [f]: v }));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 600 }}>User Management</h2>
          <p className="text-muted" style={{ marginTop: 4 }}>Create coordinator accounts and manage all platform users.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setCreateModal(true)}>
          <RiAddLine size={16} />Create coordinator
        </button>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <RiSearchLine size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#64748B' }} />
          <input className="input" value={filters.search}
            onChange={e => setFilters(p => ({ ...p, search: e.target.value }))}
            onKeyDown={e => e.key === 'Enter' && fetch()}
            placeholder="Search name or email..." style={{ paddingLeft: 34 }} />
        </div>
        <select className="input" style={{ width: 160 }} value={filters.role}
          onChange={e => setFilters(p => ({ ...p, role: e.target.value }))}>
          <option value="">All roles</option>
          <option value="admin">Admin</option>
          <option value="coordinator">Coordinator</option>
          <option value="student">Student</option>
          <option value="company_hr">Company HR</option>
        </select>
        <button className="btn btn-primary btn-sm" onClick={fetch}>Search</button>
      </div>

      {loading ? <div className="text-muted">Loading...</div>
        : users.length === 0 ? <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748B' }}>No users found.</div>
        : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {users.map(u => (
              <div key={u._id} style={userRow}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600 }}>{u.name}</span>
                    <span className={`badge ${ROLE_BADGE[u.role] || 'badge-gray'}`}>{u.role.replace('_', ' ')}</span>
                    {!u.isActive && <span className="badge badge-danger">Inactive</span>}
                  </div>
                  <div style={{ fontSize: 13, color: '#64748B', marginTop: 3 }}>
                    {u.email} · Joined {new Date(u.createdAt).toLocaleDateString('en-IN')}
                    {u.lastLogin && ` · Last login ${new Date(u.lastLogin).toLocaleDateString('en-IN')}`}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  {u.role !== 'admin' && (
                    <>
                      <button className="btn btn-sm btn-ghost" title="Reset password" onClick={() => setResetModal(u)}>
                        <RiKeyLine size={14} />
                      </button>
                      <button className="btn btn-sm btn-ghost"
                        style={{ color: u.isActive ? '#D97706' : '#16A34A' }}
                        title={u.isActive ? 'Deactivate' : 'Activate'}
                        onClick={() => toggleActive(u._id)}>
                        <RiToggleLine size={16} />
                      </button>
                      {['student', 'company_hr'].includes(u.role) && (
                        <button className="btn btn-sm btn-ghost" style={{ color: '#DC2626' }}
                          title="Delete user" onClick={() => deleteUser(u._id, u.name)}>
                          <RiDeleteBinLine size={14} />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

      {/* Create coordinator modal */}
      {createModal && (
        <div style={overlayStyle}>
          <div style={modalStyle}>
            <h3 style={{ fontWeight: 600, marginBottom: 20 }}>Create coordinator account</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group"><label>Full name</label><input className="input" value={newUser.name} onChange={e => nu('name', e.target.value)} /></div>
              <div className="form-group"><label>Email</label><input type="email" className="input" value={newUser.email} onChange={e => nu('email', e.target.value)} /></div>
              <div className="form-group"><label>Password (min 6 chars)</label><input type="password" className="input" value={newUser.password} onChange={e => nu('password', e.target.value)} /></div>
              <div className="form-group">
                <label>Role</label>
                <select className="input" value={newUser.role} onChange={e => nu('role', e.target.value)}>
                  <option value="coordinator">Coordinator</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button className="btn btn-primary" onClick={handleCreate} disabled={saving}>{saving ? 'Creating...' : 'Create account'}</button>
              <button className="btn btn-ghost" onClick={() => setCreateModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Reset password modal */}
      {resetModal && (
        <div style={overlayStyle}>
          <div style={modalStyle}>
            <h3 style={{ fontWeight: 600, marginBottom: 4 }}>Reset password</h3>
            <p style={{ fontSize: 13, color: '#64748B', marginBottom: 16 }}>{resetModal.name}</p>
            <div className="form-group" style={{ marginBottom: 20 }}>
              <label>New password</label>
              <input type="password" className="input" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Min 6 characters" />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" onClick={handleReset}>Reset</button>
              <button className="btn btn-ghost" onClick={() => { setResetModal(null); setNewPassword(''); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 14, marginBottom: 28 };
const userRow = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, background: '#fff', border: '1.5px solid #E2E8F0', borderRadius: 10, padding: '13px 18px', boxShadow: '0 1px 3px rgba(15,23,42,.04)' };
const overlayStyle = { position: 'fixed', inset: 0, background: 'rgba(15,23,42,.35)', backdropFilter: 'blur(4px)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 };
const modalStyle = { background: '#F5FAFF', border: '1.5px solid #CBD5E1', borderRadius: 12, padding: '28px', width: '100%', maxWidth: 440, boxShadow: '0 20px 48px rgba(15,23,42,.15)' };
