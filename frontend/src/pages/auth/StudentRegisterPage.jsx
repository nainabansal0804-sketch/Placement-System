import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function StudentRegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name:'', email:'', password:'', confirmPassword:'', rollNumber:'', department:'', batch:'' });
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
    if (!form.rollNumber.trim())  e.rollNumber  = 'Required.';
    if (!form.department)         e.department  = 'Required.';
    if (!form.batch)              e.batch       = 'Required.';
    return e;
  };

  const onSubmit = async e => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await api.post('/auth/register', { name:form.name, email:form.email, password:form.password, role:'student', rollNumber:form.rollNumber, department:form.department, batch:form.batch });
      await login(form.email, form.password);
      toast.success('Account created successfully.');
      navigate('/student/dashboard', { replace: true });
    } catch (err) {
      setApiError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally { setLoading(false); }
  };

  const yr = new Date().getFullYear();
  const batches = Array.from({ length: 4 }, (_, i) => yr + i - 1);

  return (
    <div style={S.page}>
      <div style={S.card}>
        <div style={S.cardHeader}>
          <div style={S.brand}>Placement Connect</div>
          <div style={S.headerSub}>Student Registration &nbsp;·&nbsp; MCA Programme</div>
        </div>
        <div style={S.cardBody}>
          <h2 style={S.heading}>Create your account</h2>
          <p style={S.subheading}>JIMS, Rohini Sector - 5</p>

          {apiError && <div style={S.errBanner}>{apiError}</div>}

          <form onSubmit={onSubmit} noValidate>
            <div style={S.grid}>
              <F label="Full name" err={errors.name}><input name="name" className={`input${errors.name ? ' input-error' : ''}`} value={form.name} onChange={onChange} placeholder="Your full name" /></F>
              <F label="Email address" err={errors.email}><input name="email" type="email" className={`input${errors.email ? ' input-error' : ''}`} value={form.email} onChange={onChange} placeholder="you@jimsipu.org" /></F>
              <F label="Roll number" err={errors.rollNumber}><input name="rollNumber" className={`input${errors.rollNumber ? ' input-error' : ''}`} value={form.rollNumber} onChange={onChange} placeholder="e.g. MCA2024001" /></F>
              <F label="Shift / Section" err={errors.department}>
                <select name="department" className={`input${errors.department ? ' input-error' : ''}`} value={form.department} onChange={onChange}>
                  <option value="">Select shift</option>
                  <option value="Shift 1">Shift 1</option>
                  <option value="Shift 2">Shift 2</option>
                </select>
              </F>
              <F label="Batch (graduation year)" err={errors.batch}>
                <select name="batch" className={`input${errors.batch ? ' input-error' : ''}`} value={form.batch} onChange={onChange}>
                  <option value="">Select year</option>
                  {batches.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </F>
              <div />
              <F label="Password" err={errors.password}><input name="password" type="password" className={`input${errors.password ? ' input-error' : ''}`} value={form.password} onChange={onChange} placeholder="Minimum 6 characters" /></F>
              <F label="Confirm password" err={errors.confirmPassword}><input name="confirmPassword" type="password" className={`input${errors.confirmPassword ? ' input-error' : ''}`} value={form.confirmPassword} onChange={onChange} placeholder="Repeat password" /></F>
            </div>
            <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: 24, padding: '11px' }} disabled={loading}>
              {loading ? 'Creating account…' : 'Create account'}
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
  page:   { minHeight: '100vh', background: '#F5FAFF', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px', fontFamily: 'Inter, sans-serif' },
  card:   { background: '#fff', border: '1px solid #E4E8ED', borderRadius: 14, overflow: 'hidden', width: '100%', maxWidth: 600, boxShadow: '0 4px 20px rgba(9,71,111,.08)' },
  cardHeader: { background: '#09476F', padding: '20px 32px' },
  brand:  { fontFamily: 'Bodoni Moda, serif', fontSize: 20, fontWeight: 700, color: '#FBF900', fontStyle: 'italic' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,.55)', marginTop: 3, letterSpacing: '.03em' },
  cardBody: { padding: '28px 32px 28px' },
  heading:  { fontFamily: 'Bodoni Moda, serif', fontSize: 24, fontWeight: 700, color: '#0A0E14', marginBottom: 4, fontStyle: 'italic' },
  subheading: { fontSize: 12, color: '#92A0AE', marginBottom: 24, letterSpacing: '.02em' },
  errBanner: { background: '#FDEAEA', border: '1px solid #e8b4b4', borderRadius: 6, padding: '10px 14px', marginBottom: 18, fontSize: 13, color: '#B22B2B', fontWeight: 500 },
  grid:   { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 20px' },
  footer: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 24, paddingTop: 20, borderTop: '1px solid #E4E8ED' },
};
