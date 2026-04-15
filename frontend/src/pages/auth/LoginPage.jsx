import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const DASHBOARD = {
  admin:       '/admin/dashboard',
  coordinator: '/coordinator/dashboard',
  student:     '/student/dashboard',
  company_hr:  '/company/dashboard',
};

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form,     setForm]     = useState({ email: '', password: '' });
  const [errors,   setErrors]   = useState({});
  const [apiError, setApiError] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [showPw,   setShowPw]   = useState(false);

  const onChange = e => { setForm(p => ({ ...p, [e.target.name]: e.target.value })); setErrors(p => ({ ...p, [e.target.name]: '' })); setApiError(''); };

  const onSubmit = async e => {
    e.preventDefault();
    const errs = {};
    if (!form.email)    errs.email    = 'Required.';
    if (!form.password) errs.password = 'Required.';
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome, ${user.name.split(' ')[0]}.`);
      navigate(DASHBOARD[user.role] || '/', { replace: true });
    } catch (err) {
      setApiError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div style={S.page}>
      {/* Left panel */}
      <div style={S.left}>
        <div style={S.leftInner}>
          <div style={S.brand}>Placement Connect</div>
          <div style={S.tagline}>
            <span style={{ fontStyle: 'italic' }}>The official placement portal</span>
            <br />of JIMS, Rohini.
          </div>
          <div style={S.bullets}>
            {['End-to-end application tracking', 'Interview scheduling & feedback', 'Real-time offer management', 'Coordinator oversight dashboard'].map(t => (
              <div key={t} style={S.bullet}>
                <div style={S.bulletDot} />
                <span>{t}</span>
              </div>
            ))}
          </div>
          <div style={S.leftFooter}>Jagan Institute of Management Studies &nbsp;·&nbsp; Rohini Sector - 5</div>
        </div>
      </div>

      {/* Right panel */}
      <div style={S.right}>
        <div style={S.formWrap}>
          <div style={{ marginBottom: 32 }}>
            <div style={S.formLabel}>PLACEMENT CONNECT</div>
            <h2 style={{ fontFamily: 'Bodoni Moda, serif', fontSize: 30, fontWeight: 700, color: '#0A0E14', marginBottom: 6, fontStyle: 'italic' }}>
              Sign in
            </h2>
            <p style={{ fontSize: 13, color: '#5A6A7A' }}>Enter your credentials to access the portal.</p>
          </div>

          {apiError && (
            <div style={S.errBanner}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={onSubmit} noValidate>
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label>Email address</label>
              <input name="email" type="email" className={`input${errors.email ? ' input-error' : ''}`}
                placeholder="you@iimt.ac.in" value={form.email} onChange={onChange} autoComplete="email" />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className="form-group" style={{ marginBottom: 28 }}>
              <label>Password</label>
              <div style={{ position: 'relative' }}>
                <input name="password" type={showPw ? 'text' : 'password'}
                  className={`input${errors.password ? ' input-error' : ''}`}
                  placeholder="Your password"
                  value={form.password} onChange={onChange}
                  style={{ paddingRight: 42 }} />
                <button type="button" onClick={() => setShowPw(p => !p)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#92A0AE', display: 'flex', alignItems: 'center' }}>
                  {showPw
                    ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>}
                </button>
              </div>
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div style={S.formDivider}>
            <div style={S.dividerLine} />
            <span style={S.dividerText}>New to the portal?</span>
            <div style={S.dividerLine} />
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/register/student" style={S.regBtn}>Student registration</Link>
            <Link to="/register/company" style={{ ...S.regBtn, background: '#FAF6F5', borderColor: '#BD6E6D', color: '#9A4F4E' }}>Company registration</Link>
          </div>

          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <Link to="/" style={{ fontSize: 12, color: '#92A0AE' }}>Back to home</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const S = {
  page:   { display: 'flex', minHeight: '100vh', fontFamily: 'Inter, sans-serif' },
  left:   { width: '44%', background: '#09476F', flexShrink: 0, display: 'flex', alignItems: 'center' },
  leftInner: { padding: '64px 52px', width: '100%' },
  brand:  { fontFamily: 'Bodoni Moda, serif', fontSize: 28, fontWeight: 700, color: '#FBF900', letterSpacing: '.01em', fontStyle: 'italic', marginBottom: 28 },
  tagline:{ fontSize: 22, lineHeight: 1.45, color: '#fff', fontFamily: 'Bodoni Moda, serif', fontWeight: 400, marginBottom: 44 },
  bullets:{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 64 },
  bullet: { display: 'flex', alignItems: 'center', gap: 14, fontSize: 13, color: 'rgba(255,255,255,.72)', fontWeight: 400 },
  bulletDot: { width: 6, height: 6, borderRadius: '50%', background: '#FBF900', flexShrink: 0 },
  leftFooter: { fontSize: 11, color: 'rgba(255,255,255,.35)', letterSpacing: '.04em', textTransform: 'uppercase' },

  right:    { flex: 1, background: '#F5FAFF', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' },
  formWrap: { width: '100%', maxWidth: 400, background: '#FFFFFF', border: '1px solid #E4E8ED', borderRadius: 14, padding: '40px 36px', boxShadow: '0 4px 20px rgba(9,71,111,.08)' },
  formLabel:{ fontSize: 10, fontWeight: 700, letterSpacing: '.1em', color: '#BD6E6D', marginBottom: 8 },

  errBanner: { display: 'flex', alignItems: 'flex-start', gap: 10, background: '#FDEAEA', border: '1px solid #e8b4b4', borderRadius: 6, padding: '11px 14px', marginBottom: 18, fontSize: 13, color: '#B22B2B', fontWeight: 500 },

  formDivider: { display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0 16px' },
  dividerLine: { flex: 1, height: 1, background: '#E4E8ED' },
  dividerText: { fontSize: 11, color: '#92A0AE', whiteSpace: 'nowrap', fontWeight: 500 },

  regBtn: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '10px 12px', background: '#09476F', color: '#fff', border: '1px solid #09476F', borderRadius: 6, fontSize: 12, fontWeight: 600, textDecoration: 'none', textAlign: 'center' },
};
