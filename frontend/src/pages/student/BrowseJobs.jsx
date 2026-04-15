import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { RiSearchLine, RiMapPinLine, RiBriefcaseLine, RiTimeLine } from 'react-icons/ri';

const JOB_TYPES = ['Full-Time', 'Internship', 'Part-Time', 'Contract'];

const BrowseJobs = () => {
  const [jobs,    setJobs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');
  const [jobType, setJobType] = useState('');
  const [page,    setPage]    = useState(1);
  const [total,   setTotal]   = useState(0);
  const [pages,   setPages]   = useState(1);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 12 });
      if (search)  params.append('search',  search);
      if (jobType) params.append('jobType', jobType);
      const { data } = await api.get(`/jobs?${params}`);
      setJobs(data.jobs); setTotal(data.total);
      setPages(data.pages);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchJobs(); }, [page, jobType]);

  const handleSearch = (e) => { e.preventDefault(); setPage(1); fetchJobs(); };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: '22px', fontWeight: 600 }}>Browse Jobs</h2>
        <p className="text-muted" style={{ marginTop: 4 }}>Explore open opportunities. Eligible roles are highlighted.</p>
      </div>

      {/* Filters */}
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <RiSearchLine size={16} style={searchIcon} />
          <input className="input" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by role or skill..." style={{ paddingLeft: 36 }} />
        </div>
        <select className="input" value={jobType} onChange={e => { setJobType(e.target.value); setPage(1); }}
          style={{ width: 160 }}>
          <option value="">All types</option>
          {JOB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      <div style={{ fontSize: '13px', color: '#64748B', marginBottom: 16 }}>
        {total} job{total !== 1 ? 's' : ''} found
      </div>

      {loading ? (
        <div className="text-muted">Loading jobs...</div>
      ) : jobs.length === 0 ? (
        <div style={emptyState}>No jobs match your search.</div>
      ) : (
        <div style={jobGrid}>
          {jobs.map(job => <JobCard key={job._id} job={job} />)}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div style={{ display: 'flex', gap: 8, marginTop: 28, justifyContent: 'center' }}>
          {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className={`btn btn-sm ${p === page ? 'btn-primary' : 'btn-outline'}`}>
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const JobCard = ({ job }) => {
  const pkg = job.jobType === 'Internship'
    ? job.stipend ? `₹${job.stipend?.toLocaleString()}/mo` : 'Stipend TBD'
    : job.ctcMin && job.ctcMax ? `${job.ctcMin}–${job.ctcMax} LPA` : job.ctcMin ? `${job.ctcMin}+ LPA` : 'CTC TBD';

  const deadline = job.applicationDeadline ? new Date(job.applicationDeadline) : null;
  const isExpired = deadline && deadline < new Date();
  const suspended = job.companySuspended;

  return (
    <Link to={`/student/jobs/${job._id}`} style={{ ...cardLink, opacity: suspended ? 0.45 : 1, filter: suspended ? 'grayscale(60%)' : 'none', pointerEvents: suspended ? 'none' : 'auto' }}>
      {suspended && (
        <div style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', borderRadius: 4, padding: '3px 8px', fontSize: 10, fontWeight: 700, color: '#64748B', letterSpacing: '.05em', textTransform: 'uppercase', marginBottom: 8 }}>
          Company account suspended — listing unavailable
        </div>
      )}
      <div style={cardTop}>
        {job.companyId?.logoUrl
          ? <img src={job.companyId.logoUrl} alt="" style={logoStyle} />
          : <div style={logoFallback}>{job.companyId?.companyName?.[0]}</div>}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: '15px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {job.title}
          </div>
          <div style={{ fontSize: '13px', color: '#334155', marginTop: 2 }}>
            {job.companyId?.companyName}
          </div>
        </div>
      </div>

      <div style={tagRow}>
        <span className="badge badge-navy">{job.jobType}</span>
        {job.workMode && <span className="badge badge-gray">{job.workMode}</span>}
        {job.hasApplied && <span className="badge badge-info">Applied</span>}
        {!job.hasApplied && job.isEligible === false && <span className="badge badge-danger">Not eligible</span>}
        {!job.hasApplied && job.isEligible === true  && <span className="badge badge-success">Eligible</span>}
      </div>

      <div style={metaRow}>
        <span style={metaItem}><RiBriefcaseLine size={13} />{pkg}</span>
        {job.location && <span style={metaItem}><RiMapPinLine size={13} />{job.location}</span>}
        {deadline && (
          <span style={{ ...metaItem, color: isExpired ? '#DC2626' : '#64748B' }}>
            <RiTimeLine size={13} />
            {isExpired ? 'Deadline passed' : `Apply by ${deadline.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}
          </span>
        )}
      </div>

      {job.cgpaCutoff > 0 && (
        <div style={{ fontSize: '12px', color: '#64748B', marginTop: 8 }}>
          Min CGPA: {job.cgpaCutoff}
        </div>
      )}
    </Link>
  );
};

const searchIcon = { position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#64748B' };
const jobGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' };
const emptyState = { textAlign: 'center', padding: '60px 20px', color: '#64748B', fontSize: '14px' };

const cardLink = {
  display: 'block', textDecoration: 'none', color: '#0F172A',
  background: '#ffffff', border: '1px solid #E2E8F0',
  borderRadius: '12px', padding: '18px', transition: 'box-shadow .15s, border-color .15s',
};
const cardTop = { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 };
const logoStyle = { width: 40, height: 40, borderRadius: 8, objectFit: 'contain', border: '1px solid #E2E8F0', flexShrink: 0 };
const logoFallback = {
  width: 40, height: 40, borderRadius: 8, background: '#EFF6FF',
  color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontWeight: 700, fontSize: 18, flexShrink: 0,
};
const tagRow = { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 };
const metaRow = { display: 'flex', gap: 12, flexWrap: 'wrap' };
const metaItem = { display: 'flex', alignItems: 'center', gap: 4, fontSize: '12px', color: '#64748B' };

export default BrowseJobs;
