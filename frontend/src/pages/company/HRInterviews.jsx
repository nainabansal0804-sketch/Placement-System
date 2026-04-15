import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { RiAddLine, RiCheckLine } from 'react-icons/ri';

const RESULTS = ['pending','passed','failed','no_show','rescheduled'];
const RESULT_BADGE = { pending:'badge-navy', passed:'badge-success', failed:'badge-danger', no_show:'badge-warning', rescheduled:'badge-info' };

const HRInterviews = () => {
  const [searchParams] = useSearchParams();
  const initAppId = searchParams.get('applicationId') || '';

  const [interviews,  setInterviews]  = useState([]);
  const [jobs,        setJobs]        = useState([]);
  const [jobFilter,   setJobFilter]   = useState('');
  const [loading,     setLoading]     = useState(true);
  const [scheduling,  setScheduling]  = useState(!!initAppId);
  const [schedForm,   setSchedForm]   = useState({
    applicationId: initAppId, roundNumber: 1, roundName: '',
    roundType: 'offline', scheduledAt: '', durationMinutes: 60,
    venue: '', meetLink: '', instructions: '', interviewerName: '',
  });
  const [resultModal, setResultModal] = useState(null);

  useEffect(() => { api.get('/jobs/hr/my').then(({ data }) => setJobs(data.jobs)); }, []);
  useEffect(() => { fetchInterviews(); }, [jobFilter]);

  const fetchInterviews = () => {
    setLoading(true);
    const params = jobFilter ? `?jobId=${jobFilter}` : '';
    api.get(`/interviews/hr${params}`)
      .then(({ data }) => setInterviews(data.interviews))
      .finally(() => setLoading(false));
  };

  const handleSchedule = async () => {
    if (!schedForm.applicationId || !schedForm.scheduledAt) {
      toast.error('Application and scheduled time are required.'); return;
    }
    try {
      await api.post('/interviews', schedForm);
      toast.success('Interview scheduled.'); setScheduling(false); fetchInterviews();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to schedule.'); }
  };

  const handleResult = async () => {
    if (!resultModal.result || resultModal.result === 'pending') { toast.error('Select a result.'); return; }
    try {
      await api.put(`/interviews/hr/${resultModal._id}/result`, { result: resultModal.result, feedback: resultModal.feedback });
      toast.success('Result updated.'); setResultModal(null); fetchInterviews();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed.'); }
  };

  const sf = (field, val) => setSchedForm(p => ({ ...p, [field]: val }));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 600 }}>Interviews</h2>
          <p className="text-muted" style={{ marginTop: 4 }}>Schedule rounds and record outcomes.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setScheduling(true)}><RiAddLine size={16} />Schedule interview</button>
      </div>

      {/* Schedule panel */}
      {scheduling && (
        <div style={panel}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 18 }}>Schedule a new round</h3>
          <div style={g2}>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Application ID</label>
              <input className="input" value={schedForm.applicationId}
                onChange={e => sf('applicationId', e.target.value)}
                placeholder="Paste application ID" />
              <span className="text-muted" style={{ fontSize: 11, marginTop: 3 }}>
                Find the application ID from the Applications page URL or list.
              </span>
            </div>
            <div className="form-group">
              <label>Round number</label>
              <input type="number" min="1" className="input" value={schedForm.roundNumber} onChange={e => sf('roundNumber', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Round name</label>
              <input className="input" value={schedForm.roundName} onChange={e => sf('roundName', e.target.value)} placeholder="e.g. Technical Round 1" />
            </div>
            <div className="form-group">
              <label>Round type</label>
              <select className="input" value={schedForm.roundType} onChange={e => sf('roundType', e.target.value)}>
                {['offline','online','telephonic','video'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Duration (minutes)</label>
              <input type="number" min="15" className="input" value={schedForm.durationMinutes} onChange={e => sf('durationMinutes', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Date & time *</label>
              <input type="datetime-local" className="input" value={schedForm.scheduledAt} onChange={e => sf('scheduledAt', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Venue / location</label>
              <input className="input" value={schedForm.venue} onChange={e => sf('venue', e.target.value)} placeholder="Room no. / building" />
            </div>
            <div className="form-group">
              <label>Meeting link</label>
              <input className="input" value={schedForm.meetLink} onChange={e => sf('meetLink', e.target.value)} placeholder="https://meet.google.com/..." />
            </div>
            <div className="form-group">
              <label>Interviewer name</label>
              <input className="input" value={schedForm.interviewerName} onChange={e => sf('interviewerName', e.target.value)} />
            </div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Instructions to student</label>
              <textarea className="input" rows={2} value={schedForm.instructions} onChange={e => sf('instructions', e.target.value)} placeholder="Any preparation notes or links..." />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button className="btn btn-primary" onClick={handleSchedule}>Confirm schedule</button>
            <button className="btn btn-ghost" onClick={() => setScheduling(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Filter */}
      <div style={{ marginBottom: 16 }}>
        <select className="input" value={jobFilter} onChange={e => setJobFilter(e.target.value)} style={{ width: 220 }}>
          <option value="">All jobs</option>
          {jobs.map(j => <option key={j._id} value={j._id}>{j.title}</option>)}
        </select>
      </div>

      {loading ? <div className="text-muted">Loading...</div>
        : interviews.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748B' }}>No interviews yet.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {interviews.map(iv => {
              const dt = new Date(iv.scheduledAt);
              return (
                <div key={iv._id} style={ivRow}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                      <span style={{ fontWeight: 600, fontSize: 15 }}>{iv.studentName}</span>
                      <span className={`badge ${RESULT_BADGE[iv.result] || 'badge-gray'}`}>{iv.result}</span>
                    </div>
                    <div style={{ fontSize: 13, color: '#64748B' }}>
                      {iv.jobId?.title} · Round {iv.roundNumber}{iv.roundName ? `: ${iv.roundName}` : ''} · {iv.roundType}
                    </div>
                    <div style={{ fontSize: 13, color: '#334155', marginTop: 4 }}>
                      {dt.toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short', year:'numeric' })} at {dt.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' })}
                      {iv.venue && ` · ${iv.venue}`}
                    </div>
                    {iv.feedback && <div style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>Feedback: {iv.feedback}</div>}
                  </div>
                  {iv.result === 'pending' && (
                    <button className="btn btn-sm btn-outline" onClick={() => setResultModal({ ...iv, feedback: '' })}>
                      <RiCheckLine size={14} />Mark result
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

      {/* Result modal */}
      {resultModal && (
        <div style={overlay}>
          <div style={modalBox}>
            <h3 style={{ fontWeight: 600, marginBottom: 4 }}>Mark round result</h3>
            <p style={{ fontSize: 13, color: '#64748B', marginBottom: 20 }}>
              Round {resultModal.roundNumber} — {resultModal.studentName}
            </p>
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label>Result *</label>
              <select className="input" value={resultModal.result} onChange={e => setResultModal(p => ({ ...p, result: e.target.value }))}>
                {RESULTS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 20 }}>
              <label>Feedback <span className="text-muted">(shown to student)</span></label>
              <textarea className="input" rows={3} value={resultModal.feedback} onChange={e => setResultModal(p => ({ ...p, feedback: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" onClick={handleResult}>Save result</button>
              <button className="btn btn-ghost" onClick={() => setResultModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const g2  = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 };
const panel = { background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: 12, padding: 24, marginBottom: 24 };
const ivRow = { display: 'flex', alignItems: 'flex-start', gap: 16, background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: 12, padding: '16px 20px' };
const overlay  = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,.4)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 };
const modalBox = { background: '#ffffff', borderRadius: 14, padding: 32, width: '100%', maxWidth: 420, boxShadow: '0 10px 32px rgba(15,23,42,.10)' };

export default HRInterviews;
