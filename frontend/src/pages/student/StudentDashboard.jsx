import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import ActivityPanel from '../../components/common/ActivityPanel';
import DashboardPage from '../../components/common/DashboardPage';
import BadgeDisplay from '../../components/student/BadgeDisplay';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [stats,    setStats]    = useState(null);
  const [student,  setStudent]  = useState(null);
  const [offers,   setOffers]   = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/students/dashboard-stats'),
      api.get('/offers/my'),
    ]).then(([s, o]) => {
      setStats(s.data.stats);
      setStudent(s.data.student);
      setOffers(o.data.offers || []);
    }).then(([s, o]) => {
      // Also trigger doppelganger if placed or has selected application
    }).catch(() => {
      api.get('/students/dashboard-stats').then(({ data }) => {
        setStats(data.stats); setStudent(data.student);
      });
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ color: '#94A3B8', padding: 24 }}>Loading…</div>;

  const pending = offers.filter(o => o.status === 'pending');
  const profileOk = student?.cgpa && student?.phone && student?.resumeUrl;

  const activityItems = [
    { label: 'Applications',   value: stats?.totalApplied      ?? 0, color: 'blue'  },
    { label: 'Shortlisted',    value: stats?.shortlisted        ?? 0, color: 'yellow'},
    { label: 'Selected',       value: stats?.selected           ?? 0, color: 'green' },
    { label: 'Rejected',       value: stats?.rejected           ?? 0, color: 'red'   },
    { label: 'Interviews',     value: stats?.upcomingInterviews ?? 0, color: 'violet'},
    { label: 'Pending Offers', value: stats?.pendingOffers      ?? 0, color: 'amber' },
  ];

  return (
    <DashboardPage panel={<ActivityPanel items={activityItems} title="Your Activity" />}>

      {/* Page header */}
      <div className="page-header">
        <div className="section-label">Student Dashboard</div>
        <h2 style={{ fontStyle: 'italic' }}>
          Welcome back, {user?.name?.split(' ')[0]}.
        </h2>
        <p>Your placement activity at a glance.</p>
      </div>

      {/* Alerts */}
      {!profileOk && (
        <div className="alert alert-warn">
          Profile incomplete — <Link to="/student/profile" style={{ fontWeight: 700, color: '#92400E' }}>complete your profile</Link> to become eligible for applications.
        </div>
      )}
      {!student?.resumeUrl && (
        <div className="alert alert-info">
          No resume on file. A resume is required before applying. <Link to="/student/profile" style={{ fontWeight: 700, color: '#1E3A8A' }}>Upload now</Link>
        </div>
      )}
      {student?.placementStatus === 'placed' && (
        <div className="alert alert-success">
          Congratulations — you are placed. <Link to="/student/offers" style={{ fontWeight: 700, color: '#14532D' }}>View your offer</Link>
        </div>
      )}

      {/* Pending offers */}
      {pending.length > 0 && (
        <section style={{ marginBottom: 32 }}>
          <div style={SH.row}>
            <div style={SH.title}>Pending Offers</div>
            <div style={SH.badge}>Action required</div>
            <Link to="/student/offers" style={SH.link}>View all</Link>
          </div>
          <div style={LIST}>
            {pending.map(o => (
              <div key={o._id} style={OFFER_ROW}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, color: '#0F172A', marginBottom: 3 }}>
                    {o.companyId?.companyName || '—'}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748B' }}>
                    {o.role} &nbsp;·&nbsp; {o.ctc} LPA
                    {o.joiningLocation ? ` · ${o.joiningLocation}` : ''}
                  </div>
                  {o.expiresAt && (
                    <div style={{ fontSize: 11, color: '#D97706', fontWeight: 600, marginTop: 4 }}>
                      Expires {new Date(o.expiresAt).toLocaleDateString('en-IN')}
                    </div>
                  )}
                </div>
                <Link to="/student/offers" className="btn btn-primary btn-sm">Respond</Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Badge */}
      <section style={{ marginBottom: 32 }}>
        <div style={SH.row}>
          <div style={SH.title}>Your Badge</div>
          {student?.badge && <div style={SH.link}><a href="/student/profile" style={{ fontSize: 12, fontWeight: 600, color: '#2563EB' }}>Update profile to improve</a></div>}
        </div>
        <BadgeDisplay
          badge={student?.badge}
          badgeScore={student?.badgeScore || 0}
          cgpa={student?.cgpa || 0}
          dsScore={student?.dsScore || 0}
          skills={student?.skills || []}
        />
      </section>

      {/* Quick access */}
      <section>
        <div style={SH.row}>
          <div style={SH.title}>Quick Access</div>
        </div>
        <div style={GRID}>
          {[
            { to: '/student/jobs',         label: 'Browse Jobs'        },
            { to: '/student/applications', label: 'Track Applications' },
            { to: '/student/interviews',   label: 'Interview Schedule' },
            { to: '/student/offers',       label: 'Manage Offers'      },
            { to: '/student/profile',      label: 'Edit Profile'       },
            { to: '/student/queries',      label: 'My Queries'         },
          ].map(({ to, label }) => (
            <Link key={to} to={to} style={QUICK_LINK}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#2563EB'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(37,99,235,.12)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.boxShadow = 'none'; }}>
              {label}
            </Link>
          ))}
        </div>
      </section>

    </DashboardPage>

  );
}

/* Sub-styles */
const SH = {
  row:   { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 },
  title: { fontFamily: 'Bodoni Moda, serif', fontStyle: 'italic', fontSize: 18, fontWeight: 700, color: '#0F172A' },
  badge: { fontSize: 10, fontWeight: 700, letterSpacing: '.07em', textTransform: 'uppercase', color: '#D97706', background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 3, padding: '2px 8px' },
  link:  { fontSize: 12, fontWeight: 600, color: '#2563EB', marginLeft: 'auto' },
};

const LIST      = { display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 32 };
const OFFER_ROW = { display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: '1.5px solid #E2E8F0', borderLeft: '3px solid #F5FF00', borderRadius: 8, padding: '13px 16px', boxShadow: '0 1px 3px rgba(15,23,42,.05)' };
const GRID      = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 10 };
const QUICK_LINK = { display: 'block', background: '#fff', border: '1.5px solid #E2E8F0', borderRadius: 8, padding: '12px 16px', textDecoration: 'none', fontSize: 13, fontWeight: 600, color: '#334155', transition: 'border-color .13s, box-shadow .13s' };
