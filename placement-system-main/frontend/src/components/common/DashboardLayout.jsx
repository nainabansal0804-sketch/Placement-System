import { useState, useRef, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

/* Role accent colours (yellow active marker, dark sidebar) */
const ROLE = {
  student:     { sidebar: '#0F172A', active: '#F5FF00', label: 'Student'     },
  company_hr:  { sidebar: '#0F172A', active: '#F5FF00', label: 'Company HR'  },
  coordinator: { sidebar: '#0F172A', active: '#F5FF00', label: 'Coordinator' },
  admin:       { sidebar: '#0F172A', active: '#F5FF00', label: 'Admin'       },
};

/* Logout confirm */
const LogoutModal = ({ onConfirm, onCancel }) => (
  <div style={M.overlay}>
    <div style={M.box}>
      <h3 style={{ fontFamily: 'Bodoni Moda,serif', fontStyle: 'italic', fontSize: 22, color: '#0F172A', marginBottom: 10 }}>
        Sign out?
      </h3>
      <p style={{ fontSize: 13, color: '#64748B', marginBottom: 28, lineHeight: 1.6 }}>
        You will be redirected to the login page.
      </p>
      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn btn-primary btn-full" onClick={onConfirm}>Confirm</button>
        <button className="btn btn-outline btn-full" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  </div>
);

const M = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(15,23,42,.35)', backdropFilter: 'blur(4px)', zIndex: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 },
  box: { background: '#F5FAFF', border: '1.5px solid #CBD5E1', borderRadius: 14, padding: '36px 32px', width: '100%', maxWidth: 360, boxShadow: '0 20px 48px rgba(15,23,42,.14)' },
};

const DashboardLayout = ({ nav, role }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [expanded,    setExpanded]    = useState(false);
  const [logoutOpen,  setLogoutOpen]  = useState(false);
  const [userMenuOpen,setUserMenuOpen]= useState(false);
  const menuRef = useRef();
  const hoverTimer = useRef();

  const r = ROLE[role] || ROLE.student;
  const initial = user?.name?.[0]?.toUpperCase() || '?';
  const currentPage = nav.find(n => location.pathname.startsWith(n.to))?.label || '';

  useEffect(() => {
    const h = e => { if (menuRef.current && !menuRef.current.contains(e.target)) setUserMenuOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const doLogout = () => { logout(); toast.success('Signed out.'); navigate('/login'); };

  // Delayed collapse so quick nav clicks don't collapse before route change
  const onSidebarEnter = () => { clearTimeout(hoverTimer.current); setExpanded(true); };
  const onSidebarLeave = () => { hoverTimer.current = setTimeout(() => setExpanded(false), 200); };

  return (
    <div style={L.root}>

      {/* ── TOP NAVBAR ─────────────────────────────────────────────── */}
      <header style={L.navbar}>

        {/* Left */}
        <div style={L.navLeft}>
          {/* Brand */}
          <div style={L.brand}>
            <span style={L.brandText}>Placement Connect</span>
          </div>

          <div style={L.navSep} />

          {/* Breadcrumb */}
          <div style={L.breadcrumb}>
            <span style={L.bcRole}>{r.label}</span>
            {currentPage && (
              <>
                <span style={L.bcSlash}>/</span>
                <span style={L.bcPage}>{currentPage}</span>
              </>
            )}
          </div>
        </div>

        {/* Right */}
        <div style={L.navRight}>
          <div style={L.rolePill}>{r.label}</div>

          {/* User menu */}
          <div style={{ position: 'relative' }} ref={menuRef}>
            <button onClick={() => setUserMenuOpen(p => !p)} style={L.userBtn}>
              <div style={L.avatar}>{initial}</div>
              <div style={{ textAlign: 'left', lineHeight: 1.3 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{user?.name}</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,.45)' }}>{user?.email}</div>
              </div>
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none" style={{ color: 'rgba(255,255,255,.4)', flexShrink: 0, transform: userMenuOpen ? 'rotate(180deg)' : '', transition: 'transform .2s' }}>
                <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>

            {userMenuOpen && (
              <div style={L.dropdown}>
                <div style={L.dropHeader}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{user?.name}</div>
                  <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>{user?.email}</div>
                </div>
                <div style={{ height: 1, background: '#E2E8F0' }} />
                <button onClick={() => { setUserMenuOpen(false); setLogoutOpen(true); }} style={L.dropItem}>
                  <SignOutIcon /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── BODY ───────────────────────────────────────────────────── */}
      <div style={L.body}>

        {/* ── ICON-RAIL SIDEBAR ──────────────────────────────────── */}
        <aside
          style={{ ...L.sidebar, background: r.sidebar, width: expanded ? 216 : 58 }}
          onMouseEnter={onSidebarEnter}
          onMouseLeave={onSidebarLeave}>

          <nav style={L.nav}>
            {nav.map(({ to, label, icon: Icon }) => {
              const active = location.pathname.startsWith(to);
              return (
                <NavLink key={to} to={to} style={{ textDecoration: 'none', display: 'block' }}>
                  <div style={{
                    ...L.navItem,
                    background: active ? 'rgba(245,255,0,.1)' : 'transparent',
                    borderLeft: active ? `3px solid ${r.active}` : '3px solid transparent',
                  }}>
                    <div style={{ ...L.icon, color: active ? r.active : 'rgba(255,255,255,.38)' }}>
                      <Icon size={18} />
                    </div>
                    {expanded && (
                      <span style={{ ...L.navLabel, color: active ? '#fff' : 'rgba(255,255,255,.55)', fontWeight: active ? 600 : 400 }}>
                        {label}
                      </span>
                    )}
                  </div>
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* ── MAIN CONTENT ───────────────────────────────────────── */}
        <main style={L.content}>
          <Outlet />
        </main>
      </div>

      {logoutOpen && <LogoutModal onConfirm={doLogout} onCancel={() => setLogoutOpen(false)} />}
    </div>
  );
};

const SignOutIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);

const L = {
  root:    { display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#F8FAFC' },

  /* Navbar */
  navbar: {
    height:     'var(--navbar-h, 54px)',
    display:    'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding:    '0 20px',
    background: '#0F172A',
    position:   'fixed',
    top:        0,
    left:       0,
    right:      0,
    zIndex:     200,
    flexShrink: 0,
    boxShadow:  '0 1px 0 rgba(255,255,255,.06)',
  },
  navLeft:  { display: 'flex', alignItems: 'center', gap: 16 },
  navRight: { display: 'flex', alignItems: 'center', gap: 12 },
  navSep:   { width: 1, height: 20, background: 'rgba(255,255,255,.1)' },

  brand:    { display: 'flex', alignItems: 'center', gap: 10 },
  brandText:{ fontFamily: 'Bodoni Moda, serif', fontStyle: 'italic', fontSize: 17, fontWeight: 700, color: '#F5FF00', letterSpacing: '.01em', whiteSpace: 'nowrap' },

  breadcrumb: { display: 'flex', alignItems: 'center', gap: 6 },
  bcRole:  { fontSize: 12, color: 'rgba(255,255,255,.38)', fontWeight: 500 },
  bcSlash: { fontSize: 11, color: 'rgba(255,255,255,.18)' },
  bcPage:  { fontSize: 12, color: 'rgba(255,255,255,.75)', fontWeight: 600 },

  rolePill: { padding: '2px 10px', background: 'rgba(245,255,0,.12)', border: '1px solid rgba(245,255,0,.25)', borderRadius: 3, fontSize: 10, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#F5FF00' },

  userBtn: { display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 8, padding: '5px 10px 5px 5px', cursor: 'pointer', transition: 'background .13s' },
  avatar:  { width: 28, height: 28, borderRadius: 6, background: '#2563EB', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 },

  dropdown: { position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 220, background: '#fff', border: '1.5px solid #E2E8F0', borderRadius: 10, boxShadow: '0 10px 32px rgba(15,23,42,.12)', overflow: 'hidden', zIndex: 300 },
  dropHeader: { padding: '14px 16px', background: '#F8FAFC' },
  dropItem: { display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '11px 16px', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 13, color: '#334155', fontFamily: 'Inter, sans-serif', fontWeight: 500, transition: 'background .12s', textAlign: 'left' },

  /* Layout body */
  body:    { display: 'flex', height: 'calc(100vh - var(--navbar-h, 54px))', position: 'fixed', top: 'var(--navbar-h, 54px)', left: 0, right: 0, bottom: 0 },

  /* Sidebar */
  sidebar: {
    display:      'flex',
    flexDirection:'column',
    position:     'sticky',
    top:          0,
    height:       '100%',
    overflowY:    'auto',
    overflowX:    'hidden',
    flexShrink:   0,
    transition:   'width .22s cubic-bezier(.4,0,.2,1)',
    borderRight:  '1px solid rgba(255,255,255,.05)',
    zIndex:       100,
  },
  nav:     { flex: 1, padding: '14px 0', overflowY: 'auto', overflowX: 'hidden' },
  navItem: { display: 'flex', alignItems: 'center', height: 40, transition: 'background .12s', cursor: 'pointer' },
  icon:    { width: 58, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'color .13s' },
  navLabel:{ fontSize: 13, letterSpacing: '.01em', whiteSpace: 'nowrap', overflow: 'hidden', transition: 'color .13s' },

  /* Content */
  content: { flex: 1, padding: '32px 36px', background: '#F8FAFC', overflowY: 'auto', height: '100%' },
};

export default DashboardLayout;
