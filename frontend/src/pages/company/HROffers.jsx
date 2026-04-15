import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { RiAddLine, RiDeleteBinLine, RiSendPlaneLine } from 'react-icons/ri';

// ─── HR Offers ────────────────────────────────────────────────────────────────
export const HROffers = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/offers/hr').then(({ data }) => setOffers(data.offers)).finally(() => setLoading(false));
  }, []);

  const STATUS_BADGE = { pending: 'badge-navy', accepted: 'badge-success', rejected: 'badge-danger' };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 600 }}>Issued Offers</h2>
        <p className="text-muted" style={{ marginTop: 4 }}>Track acceptance status for all offers issued.</p>
      </div>

      {loading ? <div className="text-muted">Loading...</div>
        : offers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748B' }}>
            No offers issued yet. Mark candidates as selected and issue offers from the Applications page.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {offers.map(o => (
              <div key={o._id} style={offerRow}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, fontSize: 15 }}>{o.studentName}</span>
                    <span style={{ fontSize: 12, color: '#64748B' }}>{o.rollNumber}</span>
                    <span className={`badge ${STATUS_BADGE[o.status]}`}>{o.status}</span>
                  </div>
                  <div style={{ fontSize: 13, color: '#334155' }}>
                    {o.role} · {o.ctc} LPA · {o.joiningLocation || 'Location TBD'}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>
                    Issued {new Date(o.issuedAt).toLocaleDateString('en-IN')}
                    {o.expiresAt && ` · Expires ${new Date(o.expiresAt).toLocaleDateString('en-IN')}`}
                  </div>
                  {o.status === 'rejected' && o.studentResponse?.rejectionReason && (
                    <div style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>
                      Reason: {o.studentResponse.rejectionReason}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
    </div>
  );
};

// ─── Placement Report Form ────────────────────────────────────────────────────
const emptyReport = {
  jobId: '', driveDate: '', totalStudentsInvited: '', totalStudentsAppeared: '',
  totalHired: '', averageCtc: '', highestCtc: '', lowestCtc: '',
  futureScope: '', additionalPerks: '', companyFeedback: '',
  rolesAndPackages: [{ role: '', numberOfOpenings: 1, ctcOffered: '', joiningLocation: '' }],
};

// ─── Placement Report Form ────────────────────────────────────────────────────
// Single-shot: "Save draft" → POST /reports/hr (status:draft)
//              "Publish"    → POST /reports/submit (status:submitted, single request)

const EMPTY = {
  jobId:'', driveDate:'', totalStudentsInvited:'', totalStudentsAppeared:'',
  totalHired:'', averageCtc:'', highestCtc:'', lowestCtc:'',
  futureScope:'', additionalPerks:'', companyFeedback:'',
  rolesAndPackages:[{ role:'', numberOfOpenings:1, ctcOffered:'', joiningLocation:'' }],
};

export const PlacementReportForm = () => {
  const navigate = useNavigate();
  const [form,    setForm]    = useState({ ...EMPTY });
  const [jobs,    setJobs]    = useState([]);
  const [reports, setReports] = useState([]);
  const [saving,  setSaving]  = useState(false);
  const [tab,     setTab]     = useState('form');

  useEffect(() => {
    api.get('/jobs/hr/my').then(({ data }) => setJobs(data.jobs)).catch(() => {});
    api.get('/reports/hr').then(({ data }) => setReports(data.reports)).catch(() => {});
  }, []);

  const set  = (f, v) => setForm(p => ({ ...p, [f]: v }));
  const setR = (i, f, v) => { const r=[...form.rolesAndPackages]; r[i]={...r[i],[f]:v}; set('rolesAndPackages',r); };
  const addRole = () => set('rolesAndPackages',[...form.rolesAndPackages,{role:'',numberOfOpenings:1,ctcOffered:'',joiningLocation:''}]);
  const delRole = i  => set('rolesAndPackages',form.rolesAndPackages.filter((_,idx)=>idx!==i));

  /* Build a clean payload — no empty strings leak to Mongoose */
  const buildPayload = () => {
    const n  = v => (v===''||v==null) ? 0         : (Number(v)||0);
    const no = v => (v===''||v==null) ? null       : (Number(v)||null);
    const s  = v => (v===''||v==null) ? null       : (String(v).trim()||null);
    const d  = v => (v===''||v==null) ? null       : v;

    const p = {
      jobId:                 form.jobId    || null,
      driveDate:             d(form.driveDate),
      totalStudentsInvited:  n(form.totalStudentsInvited),
      totalStudentsAppeared: n(form.totalStudentsAppeared),
      totalHired:            n(form.totalHired),
      averageCtc:            no(form.averageCtc),
      highestCtc:            no(form.highestCtc),
      lowestCtc:             no(form.lowestCtc),
      futureScope:           s(form.futureScope),
      additionalPerks:       s(form.additionalPerks),
      companyFeedback:       s(form.companyFeedback),
      rolesAndPackages: form.rolesAndPackages
        .filter(r => r.role && r.role.trim())
        .map(r => ({
          role:             r.role.trim(),
          numberOfOpenings: n(r.numberOfOpenings)||1,
          ctcOffered:       n(r.ctcOffered),
          joiningLocation:  r.joiningLocation||'',
        })),
    };
    // Remove null keys so Mongoose doesn't try to cast them
    Object.keys(p).forEach(k => { if (p[k]===null) delete p[k]; });
    return p;
  };

  const saveDraft = async () => {
    setSaving(true);
    try {
      await api.post('/reports/hr', buildPayload());
      toast.success('Draft saved.');
      navigate('/company/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Save failed. Check the form and try again.';
      toast.error(msg);
      console.error('Report save error:', err.response?.data || err.message);
    } finally { setSaving(false); }
  };

  const publish = async () => {
    if (!form.totalHired && form.totalHired !== 0) {
      toast.error('Enter total number of students hired before publishing.');
      return;
    }
    setSaving(true);
    try {
      // Single-request publish — backend creates and marks submitted atomically
      await api.post('/reports/submit', buildPayload());
      toast.success('Placement report published successfully.');
      navigate('/company/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Publish failed. Check all fields and try again.';
      toast.error(msg);
      console.error('Report publish error:', err.response?.data || err.message);
    } finally { setSaving(false); }
  };

  return (
    <div style={{ maxWidth: 740 }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: '#2563EB', marginBottom: 6 }}>Company HR</div>
        <h2 style={{ fontFamily: 'Bodoni Moda,serif', fontStyle: 'italic', fontSize: 26, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>Placement Drive Report</h2>
        <p style={{ fontSize: 13, color: '#64748B' }}>Summarise your recruitment drive and publish it for the placement coordinator.</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {[['form','New Report'],['history','Past Reports']].map(([v,l]) => (
          <button key={v} onClick={() => setTab(v)}
            className={`btn btn-sm ${tab===v?'btn-primary':'btn-outline'}`}>{l}</button>
        ))}
      </div>

      {/* Past reports */}
      {tab==='history' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {reports.length===0 && <div style={{ color:'#94A3B8', fontSize:14, padding:24, textAlign:'center' }}>No reports submitted yet.</div>}
          {reports.map(r => (
            <div key={r._id} style={rptRow}>
              <div>
                <div style={{ fontWeight:600, fontSize:14 }}>{r.jobId?.title || 'Campus drive'}</div>
                <div style={{ fontSize:12, color:'#64748B', marginTop:3 }}>
                  Hired: {r.totalHired} · Avg CTC: {r.averageCtc||'—'} LPA ·{' '}
                  {new Date(r.publishedAt||r.createdAt).toLocaleDateString('en-IN')}
                </div>
              </div>
              <span className={`badge ${r.status==='submitted'?'badge-success':r.status==='acknowledged'?'badge-info':'badge-gray'}`}>{r.status}</span>
            </div>
          ))}
        </div>
      )}

      {/* Form */}
      {tab==='form' && (
        <>
          <Sec title="Drive details">
            <div style={G2}>
              <F label="Related job listing (optional)">
                <select className="input" value={form.jobId} onChange={e => set('jobId',e.target.value)}>
                  <option value="">Campus / general drive</option>
                  {jobs.map(j => <option key={j._id} value={j._id}>{j.title}</option>)}
                </select>
              </F>
              <F label="Drive date">
                <input type="date" className="input" value={form.driveDate} onChange={e => set('driveDate',e.target.value)} />
              </F>
              <F label="Students invited">
                <input type="number" min="0" className="input" value={form.totalStudentsInvited} onChange={e => set('totalStudentsInvited',e.target.value)} placeholder="0" />
              </F>
              <F label="Students appeared">
                <input type="number" min="0" className="input" value={form.totalStudentsAppeared} onChange={e => set('totalStudentsAppeared',e.target.value)} placeholder="0" />
              </F>
              <F label="Total hired *" style={{ gridColumn:'1/-1' }}>
                <input type="number" min="0" className="input" value={form.totalHired} onChange={e => set('totalHired',e.target.value)} placeholder="Required before publishing" />
              </F>
            </div>
          </Sec>

          <Sec title="Roles and packages">
            {form.rolesAndPackages.map((r,i) => (
              <div key={i} style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr 2fr auto', gap:10, marginBottom:10, alignItems:'end' }}>
                <F label={i===0?'Role':undefined}><input className="input" placeholder="e.g. SDE-1" value={r.role} onChange={e => setR(i,'role',e.target.value)} /></F>
                <F label={i===0?'Openings':undefined}><input type="number" min="1" className="input" value={r.numberOfOpenings} onChange={e => setR(i,'numberOfOpenings',e.target.value)} /></F>
                <F label={i===0?'CTC (LPA)':undefined}><input type="number" step="0.1" className="input" value={r.ctcOffered} onChange={e => setR(i,'ctcOffered',e.target.value)} placeholder="0" /></F>
                <F label={i===0?'Joining location':undefined}><input className="input" placeholder="e.g. Bengaluru" value={r.joiningLocation} onChange={e => setR(i,'joiningLocation',e.target.value)} /></F>
                {form.rolesAndPackages.length>1 && (
                  <button type="button" onClick={() => delRole(i)} style={{ background:'none', border:'none', cursor:'pointer', color:'#DC2626', padding:'8px', display:'flex', alignItems:'center', alignSelf:'flex-end' }}>
                    <RiDeleteBinLine size={16} />
                  </button>
                )}
              </div>
            ))}
            <button type="button" className="btn btn-outline btn-sm" onClick={addRole}>
              <RiAddLine size={13} /> Add role
            </button>
          </Sec>

          <Sec title="Package summary">
            <div style={G3}>
              <F label="Average CTC (LPA)"><input type="number" step="0.1" className="input" value={form.averageCtc} onChange={e => set('averageCtc',e.target.value)} placeholder="0" /></F>
              <F label="Highest CTC (LPA)"><input type="number" step="0.1" className="input" value={form.highestCtc} onChange={e => set('highestCtc',e.target.value)} placeholder="0" /></F>
              <F label="Lowest CTC (LPA)"><input type="number" step="0.1" className="input" value={form.lowestCtc} onChange={e => set('lowestCtc',e.target.value)} placeholder="0" /></F>
            </div>
          </Sec>

          <Sec title="Qualitative details">
            <F label="Future scope for joiners" style={{ marginBottom:14 }}>
              <textarea className="input" rows={4} value={form.futureScope} onChange={e => set('futureScope',e.target.value)} placeholder="Growth path, learning opportunities, team culture..." />
            </F>
            <F label="Additional perks / benefits" style={{ marginBottom:14 }}>
              <textarea className="input" rows={2} value={form.additionalPerks} onChange={e => set('additionalPerks',e.target.value)} placeholder="Insurance, relocation, gadget allowance..." />
            </F>
            <F label="Feedback for placement team">
              <textarea className="input" rows={3} value={form.companyFeedback} onChange={e => set('companyFeedback',e.target.value)} placeholder="Overall experience and suggestions..." />
            </F>
          </Sec>

          <div style={{ display:'flex', gap:10, marginTop:4 }}>
            <button className="btn btn-outline" onClick={saveDraft} disabled={saving}>
              {saving?'Saving…':'Save as draft'}
            </button>
            <button className="btn btn-primary" onClick={publish} disabled={saving}>
              <RiSendPlaneLine size={15} />{saving?'Publishing…':'Publish report'}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

const Sec = ({ title, children }) => (
  <div style={{ background:'#fff', border:'1.5px solid #E2E8F0', borderRadius:12, padding:'22px 24px', marginBottom:20 }}>
    <h4 style={{ marginBottom:16, color:'#0F172A' }}>{title}</h4>
    {children}
  </div>
);

const F = ({ label, children, style }) => (
  <div className="form-group" style={{ marginBottom:12, ...style }}>
    {label && <label>{label}</label>}
    {children}
  </div>
);

const G2 = { display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 16px' };
const G3 = { display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'0 16px' };
const rptRow = { display:'flex', alignItems:'center', justifyContent:'space-between', gap:14, background:'#fff', border:'1.5px solid #E2E8F0', borderRadius:10, padding:'14px 18px' };
const offerRow = { display:'flex', alignItems:'flex-start', gap:16, background:'#fff', border:'1.5px solid #E2E8F0', borderRadius:12, padding:'16px 20px' };
