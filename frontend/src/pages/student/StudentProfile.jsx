import RecruiterView from '../../components/student/RecruiterView';
import BadgeDisplay from '../../components/student/BadgeDisplay';
import { useEffect, useState, useRef } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { RiUploadLine, RiDeleteBinLine, RiExternalLinkLine, RiAddLine, RiCloseLine } from 'react-icons/ri';



const StudentProfile = () => {
  const [profile,   setProfile]   = useState(null);
  const [form,      setForm]      = useState({});
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [uploading,      setUploading]      = useState(false);
  const [skillInput,     setSkillInput]     = useState('');
  const [recruiterOpen,  setRecruiterOpen]  = useState(false);
  const { user } = useAuth();
  const fileRef = useRef();

  useEffect(() => {
    api.get('/students/profile').then(({ data }) => {
      setProfile(data.student);
      setForm({
        phone: data.student.phone || '',
        gender: data.student.gender || '',
        address: data.student.address || '',
        cgpa: data.student.cgpa || '',
        tenthPercent: data.student.tenthPercent || '',
        twelthPercent: data.student.twelthPercent || '',
        activeBacklogs: data.student.activeBacklogs ?? 0,
        linkedinUrl: data.student.linkedinUrl || '',
        githubUrl: data.student.githubUrl || '',
        portfolioUrl: data.student.portfolioUrl || '',
        skills: data.student.skills || [],
        dsScore: data.student.dsScore ?? 0,
        isMentorOptIn: data.student.isMentorOptIn || false,
      });
    }).finally(() => setLoading(false));
  }, []);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/students/profile', form);
      setProfile(data.student);
      toast.success('Profile saved.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save.');
    } finally { setSaving(false); }
  };

  const addSkill = () => {
    const s = skillInput.trim();
    if (!s || form.skills.includes(s)) return;
    setForm(prev => ({ ...prev, skills: [...prev.skills, s] }));
    setSkillInput('');
  };

  const removeSkill = (s) => setForm(prev => ({ ...prev, skills: prev.skills.filter(x => x !== s) }));

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('resume', file);
    setUploading(true);
    try {
      const { data } = await api.post('/students/resume', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setProfile(prev => ({ ...prev, resumeUrl: data.resumeUrl }));
      toast.success('Resume uploaded.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed.');
    } finally { setUploading(false); }
  };

  const handleResumeDelete = async () => {
    if (!confirm('Delete your resume?')) return;
    try {
      await api.delete('/students/resume');
      setProfile(prev => ({ ...prev, resumeUrl: null }));
      toast.success('Resume deleted.');
    } catch { toast.error('Failed to delete.'); }
  };

  if (loading) return <div className="text-muted">Loading profile...</div>;

  return (
    <div style={{ maxWidth: 720 }}>
      <div style={{ marginBottom: 28, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: '#2563EB', marginBottom: 6 }}>Student Profile</div>
          <h2 style={{ fontFamily: 'Bodoni Moda,serif', fontStyle: 'italic', fontSize: 26, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>My Profile</h2>
          <p style={{ fontSize: 13, color: '#64748B' }}>Keep your profile updated to stay eligible for opportunities.</p>
        </div>
        <button
          onClick={() => setRecruiterOpen(true)}
          style={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: 7, padding: '9px 16px', background: '#fff', border: '1.5px solid #2563EB', borderRadius: 6, color: '#2563EB', fontSize: 13, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', marginTop: 2 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          What Recruiters See
        </button>
      </div>

      {/* Read-only academic info */}
      <Section title="Academic information">
        <Row label="Roll number">{profile?.rollNumber}</Row>
        <Row label="Department">{profile?.department}</Row>
        <Row label="Batch">{profile?.batch}</Row>
        <Row label="Placement status">
          <span className={`badge ${profile?.placementStatus === 'placed' ? 'badge-success' : 'badge-gray'}`}>
            {profile?.placementStatus?.replace('_', ' ')}
          </span>
        </Row>
        <Row label="Badge">
          <BadgeDisplay
            badge={profile?.badge}
            badgeScore={profile?.badgeScore || 0}
            cgpa={profile?.cgpa || 0}
            dsScore={profile?.dsScore || 0}
            skills={profile?.skills || []}
            compact={true}
          />
        </Row>
        <Row label="Account suspended">
          {profile?.isSuspended
            ? <span className="badge badge-danger">Suspended — {profile.suspensionReason}</span>
            : <span className="badge badge-success">Active</span>}
        </Row>
      </Section>

      {/* Editable fields */}
      <Section title="Personal details">
        <div style={grid2}>
          <Field label="Phone number">
            <input name="phone" className="input" value={form.phone} onChange={handleChange} placeholder="+91 99999 99999" />
          </Field>
          <Field label="Gender">
            <select name="gender" className="input" value={form.gender} onChange={handleChange}>
              <option value="">Select</option>
              {['Male','Female','Other','Prefer not to say'].map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </Field>
          <Field label="Address" style={{ gridColumn: '1/-1' }}>
            <textarea name="address" className="input" value={form.address} onChange={handleChange} rows={2} />
          </Field>
        </div>
      </Section>

      <Section title="Academic scores">
        <div style={grid3}>
          <Field label="CGPA (out of 10)">
            <input name="cgpa" type="number" step="0.01" min="0" max="10" className="input" value={form.cgpa} onChange={handleChange} />
          </Field>
          <Field label="10th %">
            <input name="tenthPercent" type="number" min="0" max="100" className="input" value={form.tenthPercent} onChange={handleChange} />
          </Field>
          <Field label="12th %">
            <input name="twelthPercent" type="number" min="0" max="100" className="input" value={form.twelthPercent} onChange={handleChange} />
          </Field>
          <Field label="Active backlogs">
            <input name="activeBacklogs" type="number" min="0" className="input" value={form.activeBacklogs} onChange={handleChange} />
          </Field>
          <Field label="DS Score (out of 100)" style={{ gridColumn: '1/-1' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <input name="dsScore" type="number" min="0" max="100" className="input"
                value={form.dsScore} onChange={handleChange}
                placeholder="Enter your aptitude / DS test score"
                style={{ flex: 1 }} />
              <div style={dsScoreBar(form.dsScore)}>
                <div style={dsScoreFill(form.dsScore)} />
                <span style={{ position: 'absolute', right: 10, fontSize: 11, fontWeight: 700, color: dsScoreColor(form.dsScore) }}>
                  {form.dsScore}/100
                </span>
              </div>
            </div>
            <span style={{ fontSize: 11, color: '#64748B', marginTop: 3 }}>
              This score is used for badge computation (Elite / Gold / Silver / Bronze).
            </span>
          </Field>
        </div>
      </Section>

      <Section title="Links">
        <div style={grid2}>
          <Field label="LinkedIn URL">
            <input name="linkedinUrl" className="input" value={form.linkedinUrl} onChange={handleChange} placeholder="https://linkedin.com/in/..." />
          </Field>
          <Field label="GitHub URL">
            <input name="githubUrl" className="input" value={form.githubUrl} onChange={handleChange} placeholder="https://github.com/..." />
          </Field>
          <Field label="Portfolio URL" style={{ gridColumn: '1/-1' }}>
            <input name="portfolioUrl" className="input" value={form.portfolioUrl} onChange={handleChange} placeholder="https://..." />
          </Field>
        </div>
      </Section>

      <Section title="Skills">
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <input className="input" value={skillInput} onChange={e => setSkillInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())}
            placeholder="Type a skill and press Enter" style={{ flex: 1 }} />
          <button className="btn btn-outline btn-sm" onClick={addSkill}>
            <RiAddLine size={15} /> Add
          </button>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {form.skills.map(s => (
            <span key={s} style={skillChip}>
              {s}
              <button onClick={() => removeSkill(s)} style={chipRemove}><RiCloseLine size={12} /></button>
            </span>
          ))}
          {form.skills.length === 0 && <span className="text-muted text-sm">No skills added yet.</span>}
        </div>
      </Section>

      {/* Resume */}
      <Section title="Resume">
        {profile?.resumeUrl ? (
          <div style={resumeBox}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={pdfIcon}>PDF</div>
              <div>
                <div style={{ fontWeight: 500, fontSize: '14px' }}>Resume uploaded</div>
                <div className="text-muted" style={{ fontSize: '12px' }}>Click view to open in new tab</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <a href={profile.resumeUrl} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                <RiExternalLinkLine size={14} /> View
              </a>
              <button className="btn btn-sm" style={{ border: '1px solid #DC2626', color: '#DC2626', background: 'transparent', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: 4 }} onClick={handleResumeDelete}>
                <RiDeleteBinLine size={14} /> Delete
              </button>
            </div>
          </div>
        ) : (
          <div style={uploadZone} onClick={() => fileRef.current?.click()}>
            <RiUploadLine size={28} style={{ color: '#2563EB', marginBottom: 8 }} />
            <div style={{ fontWeight: 500, fontSize: '14px' }}>Click to upload your resume</div>
            <div className="text-muted" style={{ fontSize: '12px', marginTop: 4 }}>PDF only · Max 5 MB</div>
            {uploading && <div className="text-muted" style={{ marginTop: 8 }}>Uploading...</div>}
          </div>
        )}
        <input ref={fileRef} type="file" accept="application/pdf" style={{ display: 'none' }} onChange={handleResumeUpload} />
        {!profile?.resumeUrl && (
          <button className="btn btn-outline btn-sm" style={{ marginTop: 10 }} onClick={() => fileRef.current?.click()} disabled={uploading}>
            <RiUploadLine size={14} /> {uploading ? 'Uploading...' : 'Upload resume'}
          </button>
        )}
      </Section>

      <Section title="Mentor preferences">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0' }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14, color: '#0F172A' }}>Be a Digital Doppelgänger mentor</div>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 3 }}>
              If enabled, your anonymised profile (CGPA, skills, LinkedIn) may be shown to newly selected students
              as guidance. Your name is never shown — only your initials and LinkedIn URL.
            </div>
          </div>
          <label style={{ position: 'relative', display: 'inline-block', width: 44, height: 24, flexShrink: 0, marginLeft: 20 }}>
            <input type="checkbox" checked={form.isMentorOptIn}
              onChange={e => setForm(prev => ({ ...prev, isMentorOptIn: e.target.checked }))}
              style={{ opacity: 0, width: 0, height: 0 }} />
            <span style={{
              position: 'absolute', cursor: 'pointer', inset: 0,
              background: form.isMentorOptIn ? '#2563EB' : '#CBD5E1',
              borderRadius: 24, transition: 'background .2s',
            }}>
              <span style={{
                position: 'absolute', height: 18, width: 18, left: form.isMentorOptIn ? 23 : 3, bottom: 3,
                background: '#fff', borderRadius: '50%', transition: 'left .2s',
              }} />
            </span>
          </label>
        </div>
      </Section>

      <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ marginTop: 8 }}>
        {saving ? 'Saving...' : 'Save changes'}
      </button>

      {recruiterOpen && (
        <RecruiterView
          student={{ ...profile, ...form }}
          user={user}
          onClose={() => setRecruiterOpen(false)}
        />
      )}
    </div>
  );
};

const Section = ({ title, children }) => (
  <div style={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px', marginBottom: '20px' }}>
    <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: 18, color: '#0F172A' }}>{title}</h3>
    {children}
  </div>
);

const Row = ({ label, children }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #E2E8F0' }}>
    <span style={{ fontSize: '13px', color: '#334155' }}>{label}</span>
    <span style={{ fontSize: '14px', fontWeight: 500 }}>{children}</span>
  </div>
);

const Field = ({ label, children, style }) => (
  <div className="form-group" style={style}>
    <label>{label}</label>
    {children}
  </div>
);

const grid2 = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' };
const grid3 = { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' };

const skillChip = {
  display: 'inline-flex', alignItems: 'center', gap: 4,
  background: '#EFF6FF', color: '#1D4ED8',
  border: '1px solid #DBEAFE',
  borderRadius: '999px', padding: '3px 10px 3px 12px', fontSize: '13px',
};
const chipRemove = { background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#2563EB', padding: 0 };

const resumeBox = {
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  background: '#F8FAFC', border: '1px solid #E2E8F0',
  borderRadius: '8px', padding: '14px 16px',
};
const pdfIcon = {
  background: '#FEF2F2', color: '#DC2626',
  borderRadius: '6px', padding: '4px 8px', fontSize: '11px', fontWeight: 700,
};
const uploadZone = {
  border: '2px dashed #E2E8F0', borderRadius: '10px',
  padding: '32px', textAlign: 'center', cursor: 'pointer',
  transition: 'border-color .15s',
};


const dsScoreColor = (score) => {
  if (score >= 85) return '#1D4ED8';
  if (score >= 70) return '#16A34A';
  if (score >= 55) return '#D97706';
  if (score >= 40) return '#9333EA';
  return '#94A3B8';
};
const dsScoreBar = (score) => ({
  position: 'relative', width: 160, height: 28, background: '#F1F5F9',
  borderRadius: 6, overflow: 'hidden', border: '1.5px solid #E2E8F0',
  display: 'flex', alignItems: 'center', flexShrink: 0,
});
const dsScoreFill = (score) => ({
  position: 'absolute', left: 0, top: 0, bottom: 0,
  width: Math.min(score, 100) + '%',
  background: dsScoreColor(score) + '22',
  borderRight: '2px solid ' + dsScoreColor(score),
  transition: 'width .3s',
});

export default StudentProfile;
