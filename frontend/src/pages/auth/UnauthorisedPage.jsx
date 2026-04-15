import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const DASH = { admin:'/admin/dashboard', coordinator:'/coordinator/dashboard', student:'/student/dashboard', company_hr:'/company/dashboard' };

export default function UnauthorisedPage() {
  const { user } = useAuth();
  return (
    <div style={{ minHeight:'100vh', background:'#F5FAFF', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Inter,sans-serif' }}>
      <div style={{ textAlign:'center', maxWidth:400, padding:32 }}>
        <div style={{ fontFamily:'Bodoni Moda,serif', fontSize:80, fontWeight:700, color:'#E4E8ED', lineHeight:1, marginBottom:16 }}>403</div>
        <h2 style={{ fontFamily:'Bodoni Moda,serif', fontSize:24, fontWeight:700, color:'#0A0E14', marginBottom:10 }}>Access denied</h2>
        <p style={{ fontSize:14, color:'#5A6A7A', marginBottom:28, lineHeight:1.6 }}>You do not have permission to view this page.</p>
        {user && <Link to={DASH[user.role]||'/'} className="btn btn-primary">Go to my dashboard</Link>}
      </div>
    </div>
  );
}
