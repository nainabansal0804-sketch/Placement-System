import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const INDUSTRIES = ['Information Technology','Finance / Banking','Consulting','Manufacturing','Healthcare','E-Commerce','Automotive','Telecom','Education','Other'];

export default function CompanyRegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name:'', email:'', password:'', confirmPassword:'', companyName:'', industry:'' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = e => { setForm(p => ({ ...p, [e.target.name]: e.target.value })); setErrors(p => ({ ...p, [e.target.name]: '' })); setApiError(''); };

  const validate = () => {
    const e = {};
    if (!form.name.trim())        e.name        = 'Required.';
    if (!form.email.trim())       e.email       = 'Required.';
    if (form.password.length < 6) e.password    = 'Minimum 6 characters.';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match.';
    if (!form.companyName.trim()) e.companyName = 'Required.';
    if (!form.industry)           e.industry    = 'Required.';
    return e;
  };

  const onSubmit = async e => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await api.post('/auth/register', { name:form.name, email:form.email, password:form.password, role:'company_hr', companyName:form.companyName, industry:form.industry });
      await login(form.email, form.password);
      toast.success('Company registered. Awaiting coordinator approval.');
      navigate('/company/dashboard', { replace: true });
    } catch (err) {
      setApiError(err.response?.data?.message || 'Registration failed.');
    } finally { setLoading(false); }
  };

  return (
    <div style={S.page}>
      <div style={S.card}>
        <div style={S.cardHeader}>
          <div style={S.brand}>Placement Connect</div>
          <div style={S.headerSub}>Company HR Registration</div>
        </div>
        <div style={S.cardBody}>
          <h2 style={S.heading}>Register your company</h2>
          <p style={S.subheading}>Your account will be reviewed by the placement coordinator before you can post jobs.</p>

          <div style={S.infoBanner}>
            Registration approval typically takes 1–2 working days.
          </div>

          {apiError && <div style={S.errBanner}>{apiError}</div>}

          <form onSubmit={onSubmit} noValidate>
            <div style={S.grid}>
              <F label="Your full name (HR)" err={errors.name}><input name="name" className={`input${errors.name ? ' input-error' : ''}`} value={form.name} onChange={onChange} placeholder="Full name" /></F>
              <F label="Work email" err={errors.email}><input name="email" type="email" className={`input${errors.email ? ' input-error' : ''}`} value={form.email} onChange={onChange} placeholder="hr@company.com" /></F>
              <F label="Company name" err={errors.companyName}><input name="companyName" className={`input${errors.companyName ? ' input-error' : ''}`} value={form.companyName} onChange={onChange} placeholder="Company legal name" /></F>
              <F label="Industry" err={errors.industry}>
                <select name="industry" className={`input${errors.industry ? ' input-error' : ''}`} value={form.industry} onChange={onChange}>
                  <option value="">Select industry</option>
                  {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </F>
              <F label="Password" err={errors.password}><input name="password" type="password" className={`input${errors.password ? ' input-error' : ''}`} value={form.password} onChange={onChange} placeholder="Minimum 6 characters" /></F>
              <F label="Confirm password" err={errors.confirmPassword}><input name="confirmPassword" type="password" className={`input${errors.confirmPassword ? ' input-error' : ''}`} value={form.confirmPassword} onChange={onChange} placeholder="Repeat password" /></F>
            </div>
            <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: 24, padding: '11px' }} disabled={loading}>
              {loading ? 'Registering…' : 'Register company'}
            </button>
          </form>

          <div style={S.footer}>
            <span style={{ color: '#5A6A7A', fontSize: 13 }}>Already registered?</span>
            <Link to="/login" style={{ fontSize: 13, fontWeight: 600, color: '#09476F' }}>Sign in</Link>
            <span style={{ color: '#CBD2DA' }}>·</span>
            <Link to="/" style={{ fontSize: 13, color: '#92A0AE' }}>Home</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const F = ({ label, err, children }) => (
  <div className="form-group" style={{ marginBottom: 4 }}>
    <label>{label}</label>
    {children}
    {err && <span className="field-error">{err}</span>}
  </div>
);

const S = {
  page:     { minHeight: '100vh', background: '#F5FAFF', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px', fontFamily: 'Inter, sans-serif' },
  card:     { background: '#fff', border: '1px solid #E4E8ED', borderRadius: 14, overflow: 'hidden', width: '100%', maxWidth: 600, boxShadow: '0 4px 20px rgba(9,71,111,.08)' },
  cardHeader: { background: '#09476F', padding: '20px 32px' },
  brand:    { fontFamily: 'Bodoni Moda, serif', fontSize: 20, fontWeight: 700, color: '#FBF900', fontStyle: 'italic' },
  headerSub:{ fontSize: 12, color: 'rgba(255,255,255,.55)', marginTop: 3 },
  cardBody: { padding: '28px 32px 28px' },
  heading:  { fontFamily: 'Bodoni Moda, serif', fontSize: 24, fontWeight: 700, color: '#0A0E14', marginBottom: 4, fontStyle: 'italic' },
  subheading:{ fontSize: 12, color: '#92A0AE', marginBottom: 20, lineHeight: 1.6 },
  infoBanner:{ background: '#F5FAFF', border: '1px solid #CBD2DA', borderRadius: 6, padding: '10px 14px', marginBottom: 20, fontSize: 12, color: '#09476F', fontWeight: 500 },
  errBanner: { background: '#FDEAEA', border: '1px solid #e8b4b4', borderRadius: 6, padding: '10px 14px', marginBottom: 18, fontSize: 13, color: '#B22B2B', fontWeight: 500 },
  grid:     { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 20px' },
  footer:   { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 24, paddingTop: 20, borderTop: '1px solid #E4E8ED' },
};
