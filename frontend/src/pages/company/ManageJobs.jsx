import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { RiAddLine, RiEditLine, RiDeleteBinLine, RiEyeLine } from 'react-icons/ri';

const STATUS_BADGE = {
  draft:     'badge-gray',
  published: 'badge-success',
  paused:    'badge-warning',
  closed:    'badge-danger',
};

// ─── Job List ─────────────────────────────────────────────────────────────────
export const ManageJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = () => {
    api.get('/jobs/hr/my').then(({ data }) => setJobs(data.jobs)).finally(() => setLoading(false));
  };
  useEffect(fetch, []);

  const publish = async (id) => {
    await api.put(`/jobs/hr/${id}/publish`);
    toast.success('Job published.'); fetch();
  };
  const close = async (id) => {
    if (!confirm('Close this job? No new applications will be accepted.')) return;
    await api.put(`/jobs/hr/${id}/close`);
    toast.success('Job closed.'); fetch();
  };
  const reactivate = async (id) => {
    await api.put(`/jobs/hr/${id}/reactivate`);
    toast.success('Job reactivated.'); fetch();
  };
  const del = async (id) => {
    if (!confirm('Delete this draft?')) return;
    await api.delete(`/jobs/hr/${id}`);
    toast.success('Draft deleted.'); fetch();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 600 }}>Job Listings</h2>
          <p className="text-muted" style={{ marginTop: 4 }}>Create and manage job descriptions.</p>
        </div>
        <Link to="/company/jobs/new" className="btn btn-primary"><RiAddLine size={16} />Post new job</Link>
      </div>

      {loading ? <div className="text-muted">Loading...</div>
        : jobs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
            <div style={{ fontWeight: 500, marginBottom: 8 }}>No jobs yet</div>
            <Link to="/company/jobs/new" className="btn btn-primary" style={{ display: 'inline-flex', marginTop: 12 }}>
              <RiAddLine size={16} />Post your first job
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {jobs.map(job => (
              <div key={job._id} style={jobRow}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, fontSize: 15 }}>{job.title}</span>
                    <span className={`badge ${STATUS_BADGE[job.status]}`}>{job.status}</span>
                    <span className="badge badge-gray">{job.jobType}</span>
                  </div>
                  <div style={{ fontSize: 13, color: '#64748B', marginTop: 4 }}>
                    {job.numberOfOpenings} opening{job.numberOfOpenings !== 1 ? 's' : ''} ·
                    {job.cgpaCutoff > 0 ? ` Min CGPA ${job.cgpaCutoff} ·` : ''}
                    {job.applicationDeadline ? ` Deadline ${new Date(job.applicationDeadline).toLocaleDateString('en-IN')}` : ' No deadline'}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  {job.status === 'draft' && (
                    <button className="btn btn-sm btn-primary" onClick={() => publish(job._id)}>Publish</button>
                  )}
                  {job.status === 'published' && (
                    <button className="btn btn-sm btn-outline" onClick={() => close(job._id)}>Close</button>
                  )}
                  {['closed','paused'].includes(job.status) && (
                    <button className="btn btn-sm btn-outline" style={{color:'#16A34A',borderColor:'#16A34A'}} onClick={() => reactivate(job._id)}>Reactivate</button>
                  )}
                  <Link to={`/company/applications?jobId=${job._id}`} className="btn btn-sm btn-ghost" title="View applications">
                    <RiEyeLine size={15} />
                  </Link>
                  {['draft', 'published'].includes(job.status) && (
                    <Link to={`/company/jobs/${job._id}/edit`} className="btn btn-sm btn-ghost" title="Edit">
                      <RiEditLine size={15} />
                    </Link>
                  )}
                  {job.status === 'draft' && (
                    <button className="btn btn-sm btn-ghost" style={{ color: '#DC2626' }} onClick={() => del(job._id)} title="Delete">
                      <RiDeleteBinLine size={15} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
    </div>
  );
};

// ─── JD Form (create + edit) ──────────────────────────────────────────────────
const DEPTS = ['All','Shift 1','Shift 2'];
const MODES = ['On-site','Remote','Hybrid'];
const TYPES = ['Full-Time','Internship','Part-Time','Contract'];

const emptyForm = {
  title: '', description: '', jobType: 'Full-Time', workMode: 'On-site',
  location: '', ctcMin: '', ctcMax: '', stipend: '', cgpaCutoff: '',
  activeBacklogsAllowed: 0, eligibleDepartments: ['All'], numberOfOpenings: 1,
  applicationDeadline: '', driveDate: '', bond: '',
  skillsRequired: '', preferredSkills: '',
  selectionProcess: [{ round: 1, name: '', description: '' }],
};

export const JobForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm]   = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/jobs/${id}`).then(({ data }) => {
      const j = data.job;
      setForm({
        title: j.title, description: j.description, jobType: j.jobType,
        workMode: j.workMode, location: j.location || '', ctcMin: j.ctcMin || '',
        ctcMax: j.ctcMax || '', stipend: j.stipend || '', cgpaCutoff: j.cgpaCutoff || '',
        activeBacklogsAllowed: j.activeBacklogsAllowed ?? 0,
        eligibleDepartments: j.eligibleDepartments || ['All'],
        numberOfOpenings: j.numberOfOpenings || 1,
        applicationDeadline: j.applicationDeadline ? j.applicationDeadline.split('T')[0] : '',
        driveDate: j.driveDate ? j.driveDate.split('T')[0] : '',
        bond: j.bond || '',
        skillsRequired: j.skillsRequired?.join(', ') || '',
        preferredSkills: j.preferredSkills?.join(', ') || '',
        selectionProcess: j.selectionProcess?.length ? j.selectionProcess : [{ round: 1, name: '', description: '' }],
      });
    });
  }, [id]);

  const set = (field, val) => setForm(prev => ({ ...prev, [field]: val }));

  const toggleDept = (d) => {
    let arr = [...form.eligibleDepartments];
    if (d === 'All') { arr = ['All']; }
    else {
      arr = arr.filter(x => x !== 'All');
      arr.includes(d) ? arr = arr.filter(x => x !== d) : arr.push(d);
    }
    set('eligibleDepartments', arr);
  };

  const setRound = (i, field, val) => {
    const rounds = [...form.selectionProcess];
    rounds[i] = { ...rounds[i], [field]: val };
    set('selectionProcess', rounds);
  };
  const addRound = () => set('selectionProcess', [...form.selectionProcess, { round: form.selectionProcess.length + 1, name: '', description: '' }]);
  const removeRound = (i) => set('selectionProcess', form.selectionProcess.filter((_, idx) => idx !== i));

  const handleSubmit = async (save_and_publish = false) => {
    setSaving(true);
    const payload = {
      ...form,
      skillsRequired:  form.skillsRequired.split(',').map(s => s.trim()).filter(Boolean),
      preferredSkills: form.preferredSkills.split(',').map(s => s.trim()).filter(Boolean),
      ctcMin: form.ctcMin || undefined, ctcMax: form.ctcMax || undefined,
      stipend: form.stipend || undefined, cgpaCutoff: form.cgpaCutoff || 0,
    };
    try {
      let jobId = id;
      if (isEdit) {
        await api.put(`/jobs/hr/${id}`, payload);
      } else {
        const { data } = await api.post('/jobs/hr', payload);
        jobId = data.job._id;
      }
      if (save_and_publish) {
        await api.put(`/jobs/hr/${jobId}/publish`);
        toast.success('Job published!');
      } else {
        toast.success(isEdit ? 'Job updated.' : 'Draft saved.');
      }
      navigate('/company/jobs');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save.');
    } finally { setSaving(false); }
  };

  return (
    <div style={{ maxWidth: 720 }}>
      <button onClick={() => navigate('/company/jobs')} style={backBtn}>← Back to listings</button>
      <h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 24 }}>{isEdit ? 'Edit job' : 'Post a new job'}</h2>

      <Sec title="Basic information">
        <F label="Job title *"><input className="input" value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Software Engineer" /></F>
        <div style={g2}>
          <F label="Job type">
            <select className="input" value={form.jobType} onChange={e => set('jobType', e.target.value)}>
              {TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </F>
          <F label="Work mode">
            <select className="input" value={form.workMode} onChange={e => set('workMode', e.target.value)}>
              {MODES.map(m => <option key={m}>{m}</option>)}
            </select>
          </F>
          <F label="Location">
            <input className="input" value={form.location} onChange={e => set('location', e.target.value)} placeholder="e.g. Bengaluru" />
          </F>
          <F label="Openings">
            <input className="input" type="number" min="1" value={form.numberOfOpenings} onChange={e => set('numberOfOpenings', e.target.value)} />
          </F>
        </div>
        <F label="Job description *">
          <textarea className="input" rows={6} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Describe the role, responsibilities, and expectations..." />
        </F>
      </Sec>

      <Sec title="Package">
        <div style={g2}>
          {form.jobType === 'Internship' ? (
            <F label="Monthly stipend (₹)" style={{ gridColumn: '1/-1' }}>
              <input className="input" type="number" value={form.stipend} onChange={e => set('stipend', e.target.value)} placeholder="e.g. 25000" />
            </F>
          ) : (
            <>
              <F label="CTC min (LPA)"><input className="input" type="number" step="0.1" value={form.ctcMin} onChange={e => set('ctcMin', e.target.value)} placeholder="e.g. 6" /></F>
              <F label="CTC max (LPA)"><input className="input" type="number" step="0.1" value={form.ctcMax} onChange={e => set('ctcMax', e.target.value)} placeholder="e.g. 10" /></F>
            </>
          )}
          <F label="Service bond">
            <input className="input" value={form.bond} onChange={e => set('bond', e.target.value)} placeholder='e.g. "2 years" or "None"' />
          </F>
        </div>
      </Sec>

      <Sec title="Eligibility">
        <div style={g2}>
          <F label="Min CGPA"><input className="input" type="number" step="0.1" min="0" max="10" value={form.cgpaCutoff} onChange={e => set('cgpaCutoff', e.target.value)} placeholder="0 = no cutoff" /></F>
          <F label="Active backlogs allowed"><input className="input" type="number" min="0" value={form.activeBacklogsAllowed} onChange={e => set('activeBacklogsAllowed', e.target.value)} /></F>
        </div>
        <F label="Eligible departments">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
            {DEPTS.map(d => (
              <button key={d} type="button"
                style={{ ...deptChip, ...(form.eligibleDepartments.includes(d) ? deptChipActive : {}) }}
                onClick={() => toggleDept(d)}>{d}</button>
            ))}
          </div>
        </F>
      </Sec>

      <Sec title="Skills">
        <F label="Required skills (comma-separated)">
          <input className="input" value={form.skillsRequired} onChange={e => set('skillsRequired', e.target.value)} placeholder="e.g. React, Node.js, MongoDB" />
        </F>
        <F label="Preferred skills (comma-separated)">
          <input className="input" value={form.preferredSkills} onChange={e => set('preferredSkills', e.target.value)} placeholder="e.g. Docker, AWS" />
        </F>
      </Sec>

      <Sec title="Dates">
        <div style={g2}>
          <F label="Application deadline"><input className="input" type="date" value={form.applicationDeadline} onChange={e => set('applicationDeadline', e.target.value)} /></F>
          <F label="Drive date"><input className="input" type="date" value={form.driveDate} onChange={e => set('driveDate', e.target.value)} /></F>
        </div>
      </Sec>

      <Sec title="Selection process">
        {form.selectionProcess.map((r, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 12 }}>
            <div style={roundBadge}>R{r.round}</div>
            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8 }}>
              <input className="input" placeholder="Round name" value={r.name} onChange={e => setRound(i, 'name', e.target.value)} />
              <input className="input" placeholder="Brief description" value={r.description} onChange={e => setRound(i, 'description', e.target.value)} />
            </div>
            {form.selectionProcess.length > 1 && (
              <button type="button" onClick={() => removeRound(i)} style={removeBtn}>✕</button>
            )}
          </div>
        ))}
        <button type="button" className="btn btn-outline btn-sm" onClick={addRound}>
          <RiAddLine size={14} />Add round
        </button>
      </Sec>

      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn btn-outline" onClick={() => handleSubmit(false)} disabled={saving}>
          {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Save as draft'}
        </button>
        <button className="btn btn-primary" onClick={() => handleSubmit(true)} disabled={saving}>
          {saving ? 'Publishing...' : isEdit ? 'Save & publish' : 'Publish now'}
        </button>
      </div>
    </div>
  );
};

const Sec = ({ title, children }) => (
  <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: 12, padding: 24, marginBottom: 20 }}>
    <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 18 }}>{title}</h3>
    {children}
  </div>
);
const F = ({ label, children, style }) => (
  <div className="form-group" style={{ marginBottom: 14, ...style }}>
    <label>{label}</label>{children}
  </div>
);

const g2 = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 };
const backBtn   = { background: 'none', border: 'none', cursor: 'pointer', color: '#2563EB', fontSize: 14, marginBottom: 20, padding: 0 };
const jobRow    = { display: 'flex', alignItems: 'center', gap: 16, background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: 12, padding: '16px 20px' };
const deptChip  = { padding: '4px 12px', borderRadius: 999, border: '1px solid #E2E8F0', fontSize: 12, cursor: 'pointer', background: '#ffffff', color: '#334155' };
const deptChipActive = { background: '#EFF6FF', borderColor: '#DBEAFE', color: '#1D4ED8', fontWeight: 500 };
const roundBadge = { background: '#EFF6FF', color: '#3B82F6', borderRadius: 6, padding: '6px 10px', fontSize: 12, fontWeight: 700, flexShrink: 0 };
const removeBtn  = { background: 'none', border: 'none', cursor: 'pointer', color: '#DC2626', fontSize: 16, padding: '6px 8px' };
