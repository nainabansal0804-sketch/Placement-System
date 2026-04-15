import { useEffect, useState, useRef } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { RiUploadLine, RiExternalLinkLine, RiBuilding2Line } from 'react-icons/ri';

const INDUSTRIES = [
  'Information Technology','Finance / Banking','Consulting','Manufacturing',
  'Healthcare','E-Commerce','Automotive','Telecom','Education','Other',
];

const CompanyProfile = () => {
  const [company,   setCompany]   = useState(null);
  const [form,      setForm]      = useState({});
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [uploading, setUploading] = useState(false);
  const logoRef = useRef();

  useEffect(() => {
    api.get('/companies/profile').then(({ data }) => {
      setCompany(data.company);
      const c = data.company;
      setForm({
        companyName:         c.companyName || '',
        industry:            c.industry || '',
        website:             c.website || '',
        description:         c.description || '',
        hrName:              c.hrName || '',
        hrPhone:             c.hrPhone || '',
        hrDesignation:       c.hrDesignation || '',
        headquartersCity:    c.headquartersCity || '',
        headquartersCountry: c.headquartersCountry || 'India',
        totalEmployees:      c.totalEmployees || '',
        foundedYear:         c.foundedYear || '',
        linkedinUrl:         c.linkedinUrl || '',
        glassdoorUrl:        c.glassdoorUrl || '',
      });
    }).finally(() => setLoading(false));
  }, []);

  const set = (f, v) => setForm(p => ({ ...p, [f]: v }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/companies/profile', form);
      setCompany(data.company);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save.');
    } finally { setSaving(false); }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('logo', file);
    setUploading(true);
    try {
      const { data } = await api.post('/companies/logo', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setCompany(p => ({ ...p, logoUrl: data.logoUrl }));
      toast.success('Logo uploaded.');
    } catch { toast.error('Logo upload failed.'); }
    finally { setUploading(false); }
  };

  if (loading) return <div className="text-muted">Loading profile...</div>;

  return (
    <div style={{ maxWidth: 740 }}>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>Company Profile</h2>
        <p className="text-muted" style={{ marginTop: 4 }}>Keep your company information accurate for students and the placement team.</p>
      </div>

      {/* Status banners */}
      {company?.registrationStatus === 'pending' && (
        <div style={banner('#fef3c7', '#fcd34d', '#b45309')}>
          ⏳ &nbsp; Your registration is <strong>pending approval</strong> by the placement coordinator.
        </div>
      )}
      {company?.registrationStatus === 'rejected' && (
        <div style={banner('#fee2e2', '#fca5a5', '#dc2626')}>
          ❌ &nbsp; Registration rejected: {company.registrationNote}
        </div>
      )}
      {company?.registrationStatus === 'approved' && (
        <div style={banner('#d1fae5', '#6ee7b7', '#059669')}>
          ✅ &nbsp; Company verified and approved by the placement coordinator.
        </div>
      )}

      {/* Logo */}
      <Sec title="Company logo">
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={logoBox}>
            {company?.logoUrl
              ? <img src={company.logoUrl} alt="logo" style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 10 }} />
              : <RiBuilding2Line size={36} style={{ color: '#DBEAFE' }} />}
          </div>
          <div>
            <button className="btn btn-outline btn-sm" onClick={() => logoRef.current?.click()} disabled={uploading}>
              <RiUploadLine size={14} />{uploading ? 'Uploading...' : 'Upload logo'}
            </button>
            <div className="text-muted" style={{ marginTop: 6, fontSize: 11 }}>PNG, JPG · Max 2 MB</div>
          </div>
          <input ref={logoRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleLogoUpload} />
        </div>
      </Sec>

      {/* Basic info */}
      <Sec title="Basic information">
        <div style={g2}>
          <F label="Company name *">
            <input className="input" value={form.companyName} onChange={e => set('companyName', e.target.value)} />
          </F>
          <F label="Industry *">
            <select className="input" value={form.industry} onChange={e => set('industry', e.target.value)}>
              <option value="">Select industry</option>
              {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
            </select>
          </F>
          <F label="Website">
            <input className="input" value={form.website} onChange={e => set('website', e.target.value)} placeholder="https://company.com" />
          </F>
          <F label="Founded year">
            <input type="number" className="input" value={form.foundedYear} onChange={e => set('foundedYear', e.target.value)} placeholder="e.g. 2010" />
          </F>
          <F label="Total employees">
            <input className="input" value={form.totalEmployees} onChange={e => set('totalEmployees', e.target.value)} placeholder="e.g. 500-1000" />
          </F>
          <F label="Headquarters city">
            <input className="input" value={form.headquartersCity} onChange={e => set('headquartersCity', e.target.value)} placeholder="e.g. Bengaluru" />
          </F>
        </div>
        <F label="Company description" style={{ marginTop: 4 }}>
          <textarea className="input" rows={4} value={form.description}
            onChange={e => set('description', e.target.value)}
            placeholder="Brief description of your company, what you do, your culture..." />
        </F>
      </Sec>

      {/* HR Contact */}
      <Sec title="HR contact details">
        <div style={g2}>
          <F label="HR name">
            <input className="input" value={form.hrName} onChange={e => set('hrName', e.target.value)} placeholder="Full name" />
          </F>
          <F label="HR designation">
            <input className="input" value={form.hrDesignation} onChange={e => set('hrDesignation', e.target.value)} placeholder="e.g. Talent Acquisition Manager" />
          </F>
          <F label="HR phone" style={{ gridColumn: '1/-1' }}>
            <input className="input" value={form.hrPhone} onChange={e => set('hrPhone', e.target.value)} placeholder="+91 99999 99999" />
          </F>
        </div>
      </Sec>

      {/* Social links */}
      <Sec title="Social & professional links">
        <div style={g2}>
          <F label="LinkedIn page">
            <input className="input" value={form.linkedinUrl} onChange={e => set('linkedinUrl', e.target.value)} placeholder="https://linkedin.com/company/..." />
          </F>
          <F label="Glassdoor page">
            <input className="input" value={form.glassdoorUrl} onChange={e => set('glassdoorUrl', e.target.value)} placeholder="https://glassdoor.com/..." />
          </F>
        </div>
      </Sec>

      <button className="btn btn-primary btn-lg" onClick={handleSave} disabled={saving}>
        {saving ? 'Saving...' : 'Save profile'}
      </button>
    </div>
  );
};

const Sec = ({ title, children }) => (
  <div style={{ background: '#fff', border: '1.5px solid #E2E8F0', borderRadius: 16, padding: 24, marginBottom: 20 }}>
    <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 18, color: '#0F172A', textTransform: 'uppercase', letterSpacing: '.05em', opacity: .7 }}>{title}</h3>
    {children}
  </div>
);

const F = ({ label, children, style }) => (
  <div className="form-group" style={{ marginBottom: 12, ...style }}>
    <label>{label}</label>{children}
  </div>
);

const g2 = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 };

const logoBox = {
  width: 80, height: 80, borderRadius: 12,
  border: '1.5px solid #E2E8F0', background: '#F8FAFC',
  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
};

const banner = (bg, border, color) => ({
  display: 'flex', alignItems: 'center', gap: 8,
  background: bg, border: `1px solid ${border}`, borderRadius: 10,
  padding: '11px 16px', fontSize: 13, color, marginBottom: 20, fontWeight: 500,
});

export default CompanyProfile;
