import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { RiMapPinLine, RiBriefcaseLine, RiTimeLine, RiSendPlaneLine, RiQuestionLine, RiCheckLine } from 'react-icons/ri';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job,        setJob]        = useState(null);
  const [isEligible, setIsEligible] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [queries,    setQueries]    = useState([]);
  const [question,   setQuestion]   = useState('');
  const [coverNote,  setCoverNote]  = useState('');
  const [applying,         setApplying]         = useState(false);
  const [loading,          setLoading]          = useState(true);
  const [showApply,        setShowApply]        = useState(false);
  const [customResumeUrl,  setCustomResumeUrl]  = useState('');
  const [uploadingResume,  setUploadingResume]  = useState(false);
  const [useCustomResume,  setUseCustomResume]  = useState(false);
  const resumeFileRef = useRef();

  useEffect(() => {
    Promise.all([
      api.get(`/jobs/${id}`),
      api.get(`/queries/job/${id}`),
    ]).then(([jobRes, qRes]) => {
      setJob(jobRes.data.job);
      setIsEligible(jobRes.data.isEligible);
      setHasApplied(jobRes.data.hasApplied);
      setQueries(qRes.data.queries);
    }).finally(() => setLoading(false));
  }, [id]);

  const handleCustomResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') { alert('Please upload a PDF file.'); return; }
    const fd = new FormData();
    fd.append('resume', file);
    setUploadingResume(true);
    try {
      const { data } = await api.post('/students/resume', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setCustomResumeUrl(data.resumeUrl);
    } catch {
      alert('Resume upload failed. Please try again.');
    } finally { setUploadingResume(false); }
  };

  const handleApply = async () => {
    setApplying(true);
    try {
      await api.post('/applications', { jobId: id, coverNote, customResumeUrl: useCustomResume ? customResumeUrl : undefined });
      setHasApplied(true);
      setShowApply(false);
      toast.success('Application submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply.');
    } finally { setApplying(false); }
  };

  const handleQuery = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    try {
      await api.post('/queries', { jobId: id, question });
      setQuestion('');
      toast.success('Query submitted. HR will respond soon.');
      const { data } = await api.get(`/queries/job/${id}`);
      setQueries(data.queries);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit query.');
    }
  };

  if (loading) return <div className="text-muted">Loading job details...</div>;
  if (!job)    return <div className="text-muted">Job not found.</div>;

  const pkg = job.jobType === 'Internship'
    ? job.stipend ? `₹${job.stipend?.toLocaleString()}/mo` : 'Stipend TBD'
    : job.ctcMin && job.ctcMax ? `${job.ctcMin}–${job.ctcMax} LPA` : 'CTC TBD';

  const deadline = job.applicationDeadline ? new Date(job.applicationDeadline) : null;

  return (
    <div style={{ maxWidth: 780 }}>
      <button onClick={() => navigate(-1)} style={backBtn}>← Back to jobs</button>

      {/* Header */}
      <div style={headerCard}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          {job.companyId?.logoUrl
            ? <img src={job.companyId.logoUrl} alt="" style={logoStyle} />
            : <div style={logoFallback}>{job.companyId?.companyName?.[0]}</div>}
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '20px', fontWeight: 700 }}>{job.title}</h2>
            <div style={{ fontSize: '15px', color: '#2563EB', fontWeight: 500 }}>{job.companyId?.companyName}</div>
            <div style={{ display: 'flex', gap: 12, marginTop: 10, flexWrap: 'wrap' }}>
              <Meta icon={RiBriefcaseLine}>{pkg}</Meta>
              {job.location && <Meta icon={RiMapPinLine}>{job.location} · {job.workMode}</Meta>}
              {deadline && <Meta icon={RiTimeLine}>Apply by {deadline.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</Meta>}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="badge badge-navy">{job.jobType}</span>
          {job.bond && job.bond !== 'None' && <span className="badge badge-warning">Bond: {job.bond}</span>}
          {job.numberOfOpenings && <span className="badge badge-gray">{job.numberOfOpenings} opening{job.numberOfOpenings > 1 ? 's' : ''}</span>}
          {hasApplied && <span className="badge badge-success"><RiCheckLine size={12} /> Applied</span>}
        </div>

        {/* Apply button area */}
        <div style={{ marginTop: 20 }}>
          {hasApplied ? (
            <div style={appliedBanner}>✅ You have applied for this role. Track it in your Applications.</div>
          ) : isEligible === false ? (
            <div style={notEligibleBanner}>⚠️ You do not meet the eligibility criteria for this role.</div>
          ) : (
            <>
              {!showApply ? (
                <button className="btn btn-primary" onClick={() => setShowApply(true)}>Apply now</button>
              ) : (
                <div style={applyBox}>
                  {/* Cover note */}
                  <div className="form-group" style={{ marginBottom: 16 }}>
                    <label>Cover note <span style={{ fontWeight: 400, color: '#94A3B8' }}>(optional)</span></label>
                    <textarea className="input" rows={3} value={coverNote}
                      onChange={e => setCoverNote(e.target.value)}
                      placeholder="A brief note to the recruiter about why you're a great fit..." />
                  </div>

                  {/* Custom resume option */}
                  <div style={{ background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 8, padding: '14px 16px', marginBottom: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: useCustomResume ? 12 : 0 }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>Upload a job-specific resume</div>
                        <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>Tailored resume for this role instead of your default one</div>
                      </div>
                      <label style={{ position: 'relative', display: 'inline-block', width: 40, height: 22, flexShrink: 0, marginLeft: 16 }}>
                        <input type="checkbox" checked={useCustomResume}
                          onChange={e => { setUseCustomResume(e.target.checked); if (!e.target.checked) setCustomResumeUrl(''); }}
                          style={{ opacity: 0, width: 0, height: 0 }} />
                        <span style={{ position: 'absolute', cursor: 'pointer', inset: 0, background: useCustomResume ? '#2563EB' : '#CBD5E1', borderRadius: 22, transition: 'background .2s' }}>
                          <span style={{ position: 'absolute', height: 16, width: 16, left: useCustomResume ? 21 : 3, bottom: 3, background: '#fff', borderRadius: '50%', transition: 'left .2s' }} />
                        </span>
                      </label>
                    </div>

                    {useCustomResume && (
                      <div>
                        {customResumeUrl ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 6, padding: '8px 12px' }}>
                            <div style={{ background: '#DC2626', color: '#fff', borderRadius: 4, padding: '2px 6px', fontSize: 10, fontWeight: 700 }}>PDF</div>
                            <span style={{ fontSize: 13, color: '#1D4ED8', fontWeight: 500, flex: 1 }}>Custom resume uploaded</span>
                            <a href={customResumeUrl} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: '#2563EB', fontWeight: 600 }}>View</a>
                            <button onClick={() => { setCustomResumeUrl(''); resumeFileRef.current.value = ''; }}
                              style={{ fontSize: 11, color: '#DC2626', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>Remove</button>
                          </div>
                        ) : (
                          <div>
                            <button
                              className="btn btn-outline btn-sm"
                              onClick={() => resumeFileRef.current?.click()}
                              disabled={uploadingResume}
                              style={{ width: '100%', justifyContent: 'center' }}>
                              {uploadingResume ? 'Uploading…' : 'Select PDF resume for this role'}
                            </button>
                            <div style={{ fontSize: 11, color: '#94A3B8', textAlign: 'center', marginTop: 6 }}>PDF only · Max 5 MB</div>
                          </div>
                        )}
                        <input ref={resumeFileRef} type="file" accept="application/pdf" style={{ display: 'none' }} onChange={handleCustomResumeUpload} />
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-primary" onClick={handleApply}
                      disabled={applying || (useCustomResume && !customResumeUrl)}>
                      {applying ? 'Submitting…' : 'Submit application'}
                    </button>
                    <button className="btn btn-ghost" onClick={() => { setShowApply(false); setUseCustomResume(false); setCustomResumeUrl(''); }}>Cancel</button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Eligibility */}
      <Section title="Eligibility criteria">
        <div style={eligGrid}>
          <EligRow label="Min CGPA">{job.cgpaCutoff > 0 ? job.cgpaCutoff : 'No cutoff'}</EligRow>
          <EligRow label="Active backlogs allowed">{job.activeBacklogsAllowed ?? 0}</EligRow>
          <EligRow label="Eligible departments">{job.eligibleDepartments?.includes('All') ? 'All departments' : job.eligibleDepartments?.join(', ') || 'All'}</EligRow>
          {job.eligibleBatches?.length > 0 && <EligRow label="Eligible batches">{job.eligibleBatches.join(', ')}</EligRow>}
        </div>
      </Section>

      {/* Description */}
      <Section title="Job description">
        <p style={{ fontSize: '14px', lineHeight: 1.8, whiteSpace: 'pre-wrap', color: '#334155' }}>{job.description}</p>
      </Section>

      {/* Skills */}
      {job.skillsRequired?.length > 0 && (
        <Section title="Skills required">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {job.skillsRequired.map(s => <span key={s} className="badge badge-navy">{s}</span>)}
          </div>
          {job.preferredSkills?.length > 0 && (
            <>
              <div style={{ fontSize: '13px', color: '#64748B', marginTop: 12, marginBottom: 8 }}>Preferred (good to have)</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {job.preferredSkills.map(s => <span key={s} className="badge badge-gray">{s}</span>)}
              </div>
            </>
          )}
        </Section>
      )}

      {/* Selection process */}
      {job.selectionProcess?.length > 0 && (
        <Section title="Selection process">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {job.selectionProcess.map((r) => (
              <div key={r.round} style={roundCard}>
                <div style={roundNum}>Round {r.round}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>{r.name}</div>
                  {r.description && <div style={{ fontSize: '13px', color: '#334155', marginTop: 4 }}>{r.description}</div>}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Q&A */}
      <Section title="Questions & answers">
        <form onSubmit={handleQuery} style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          <input className="input" value={question} onChange={e => setQuestion(e.target.value)}
            placeholder="Ask a question about this role..." style={{ flex: 1 }} />
          <button type="submit" className="btn btn-outline btn-sm">
            <RiSendPlaneLine size={14} /> Ask
          </button>
        </form>

        {queries.length === 0 ? (
          <div style={{ fontSize: '13px', color: '#64748B' }}>No questions yet. Be the first to ask!</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {queries.map(q => (
              <div key={q._id} style={qCard}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <RiQuestionLine size={16} style={{ color: '#2563EB', marginTop: 2, flexShrink: 0 }} />
                  <div style={{ fontSize: '14px', fontWeight: 500 }}>{q.question}</div>
                </div>
                {q.isAnswered ? (
                  <div style={answerBox}>
                    <span style={{ fontSize: '12px', color: '#64748B', marginBottom: 4, display: 'block' }}>HR response</span>
                    <div style={{ fontSize: '14px' }}>{q.answer}</div>
                  </div>
                ) : (
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: 6, marginLeft: 24 }}>Awaiting response from HR...</div>
                )}
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
};

const Section = ({ title, children }) => (
  <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px', marginBottom: 20 }}>
    <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: 16 }}>{title}</h3>
    {children}
  </div>
);

const Meta = ({ icon: Icon, children }) => (
  <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '13px', color: '#334155' }}>
    <Icon size={14} />{children}
  </span>
);

const EligRow = ({ label, children }) => (
  <div style={{ background: '#F8FAFC', borderRadius: 8, padding: '10px 14px' }}>
    <div style={{ fontSize: '11px', color: '#64748B', marginBottom: 4 }}>{label}</div>
    <div style={{ fontSize: '14px', fontWeight: 500 }}>{children}</div>
  </div>
);

const backBtn = { background: 'none', border: 'none', cursor: 'pointer', color: '#2563EB', fontSize: '14px', marginBottom: 20, padding: 0 };
const headerCard = { background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '14px', padding: '24px', marginBottom: 20 };
const logoStyle  = { width: 56, height: 56, borderRadius: 10, objectFit: 'contain', border: '1px solid #E2E8F0' };
const logoFallback = { width: 56, height: 56, borderRadius: 10, background: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 24 };
const eligGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 };
const roundCard = { display: 'flex', gap: 14, alignItems: 'flex-start', padding: '12px 16px', background: '#F8FAFC', borderRadius: 8, border: '1px solid #E2E8F0' };
const roundNum  = { background: '#EFF6FF', color: '#1D4ED8', borderRadius: 6, padding: '4px 10px', fontSize: '12px', fontWeight: 600, whiteSpace: 'nowrap' };
const qCard     = { background: '#F8FAFC', borderRadius: 10, padding: '14px 16px', border: '1px solid #E2E8F0' };
const answerBox = { marginTop: 10, marginLeft: 24, background: '#EFF6FF', borderLeft: '3px solid #2563EB', borderRadius: '0 8px 8px 0', padding: '10px 14px' };
const applyBox  = { background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 10, padding: 16, marginTop: 4 };
const appliedBanner   = { background: '#F0FDF4', border: '1px solid #6ee7b7', borderRadius: 8, padding: '10px 16px', fontSize: '13px', color: '#16A34A' };
const notEligibleBanner = { background: '#FFFBEB', border: '1px solid #fcd34d', borderRadius: 8, padding: '10px 16px', fontSize: '13px', color: '#D97706' };

export default JobDetail;
