import ContactCoordinatorForm from '../../components/company/ContactCoordinatorForm';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import ActivityPanel from '../../components/common/ActivityPanel';
import DashboardPage from '../../components/common/DashboardPage';

export default function CompanyDashboard() {
  const [stats,   setStats]   = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/companies/dashboard-stats')
      .then(({ data }) => { setStats(data.stats); setCompany(data.company); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ color: '#94A3B8', padding: 24 }}>Loading…</div>;

  const activityItems = [
    { label: 'Job Listings',     value: stats?.totalJobs   ?? 0, color: 'blue'   },
    { label: 'Active Listings',  value: stats?.activeJobs  ?? 0, color: 'green'  },
    { label: 'Total Applications',value: stats?.totalApps  ?? 0, color: 'violet' },
    { label: 'Awaiting Review',  value: stats?.pendingApps ?? 0, color: 'amber'  },
    { label: 'Shortlisted',      value: stats?.shortlisted ?? 0, color: 'blue'   },
    { label: 'Selected / Offered',value: stats?.selected   ?? 0, color: 'green'  },
  ];

  const isPending  = company?.registrationStatus === 'pending';
  const isRejected = company?.registrationStatus === 'rejected';

  return (
    <DashboardPage panel={<ActivityPanel items={activityItems} title="Recruitment Activity" />}>

      <div className="page-header">
        <div className="section-label">Company HR Dashboard</div>
        <h2 style={{ fontStyle: 'italic' }}>{company?.companyName || 'Welcome'}</h2>
        <p>Manage your recruitment drive from here.</p>
      </div>

      {isPending && (
        <div className="alert alert-warn">
          Your company registration is <strong>pending approval</strong> from the placement coordinator. Job posting is disabled until approved.
        </div>
      )}
      {isRejected && (
        <div className="alert alert-danger">
          Registration rejected. Reason: {company?.registrationNote || 'Contact the placement coordinator.'}
        </div>
      )}
      {company?.isSuspended && (
        <div className="alert alert-danger">
          Account suspended. Reason: {company?.suspensionReason}
        </div>
      )}

      {/* Quick actions */}
      <section style={{ marginBottom: 32 }}>
        <div style={SH}>Quick Actions</div>
        <div style={GRID}>
          {[
            { to: '/company/jobs/new',    label: 'Post a new job'        },
            { to: '/company/applications',label: 'Review applications'   },
            { to: '/company/interviews',  label: 'Manage interviews'     },
            { to: '/company/queries',     label: 'Answer queries'        },
            { to: '/company/offers',      label: 'View issued offers'    },
            { to: '/company/reports/new', label: 'Submit drive report'   },
          ].map(({ to, label }) => (
            <Link key={to} to={to} style={QUICK}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#2563EB'; e.currentTarget.style.color = '#1D4ED8'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.color = '#334155'; }}>
              {label}
            </Link>
          ))}
        </div>
      </section>

      <section style={{ marginTop: 8 }}>
        <ContactCoordinatorForm />
      </section>

    </DashboardPage>
  );
}

const SH   = { fontFamily: 'Bodoni Moda,serif', fontStyle: 'italic', fontSize: 18, fontWeight: 700, color: '#0F172A', marginBottom: 14 };
const GRID = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px,1fr))', gap: 10 };
const QUICK = { display: 'block', background: '#fff', border: '1.5px solid #E2E8F0', borderRadius: 8, padding: '13px 16px', textDecoration: 'none', fontSize: 13, fontWeight: 600, color: '#334155', transition: 'border-color .13s, color .13s' };
