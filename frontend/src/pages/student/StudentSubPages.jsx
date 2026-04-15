import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import {
  RiCalendarLine, RiMapPinLine, RiLiveLine,
  RiCheckLine, RiCloseLine, RiQuestionLine, RiSendPlaneLine,
} from 'react-icons/ri';

// ─── Interviews ───────────────────────────────────────────────────────────────
const RESULT_BADGE = {
  pending:     { label: 'Upcoming',      cls: 'badge-navy'    },
  passed:      { label: 'Passed ✓',      cls: 'badge-success' },
  failed:      { label: 'Did not pass',  cls: 'badge-danger'  },
  no_show:     { label: 'No show',       cls: 'badge-warning' },
  rescheduled: { label: 'Rescheduled',   cls: 'badge-info'    },
};

export const MyInterviews = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [tab, setTab]               = useState('upcoming');

  useEffect(() => {
    setLoading(true);
    const params = tab === 'upcoming' ? '?upcoming=true' : '';
    api.get(`/interviews/my${params}`)
      .then(({ data }) => setInterviews(data.interviews))
      .finally(() => setLoading(false));
  }, [tab]);

  return (
    <div>
      <PageHeader title="Interviews" sub="Your scheduled interview rounds." />

      <div style={tabRow}>
        {[['upcoming','Upcoming'],['all','All Rounds']].map(([v,l]) => (
          <button key={v} onClick={() => setTab(v)}
            className={`btn btn-sm ${tab === v ? 'btn-primary' : 'btn-outline'}`}>{l}</button>
        ))}
      </div>

      {loading ? <Loader /> : interviews.length === 0
        ? <Empty msg={`No ${tab === 'upcoming' ? 'upcoming' : ''} interviews.`} />
        : <div style={stack}>
            {interviews.map(iv => {
              const r = RESULT_BADGE[iv.result] || { label: iv.result, cls: 'badge-gray' };
              const dt = new Date(iv.scheduledAt);
              return (
                <div key={iv._id} style={card}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={cardTitle}>
                        <LogoThumb company={iv.companyId} />
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 15 }}>{iv.companyId?.companyName}</div>
                          <div style={sub14}>{iv.jobId?.title}</div>
                        </div>
                      </div>
                      <div style={{ ...chip('#2563EB', '#EFF6FF'), display: 'inline-flex', marginTop: 10, marginBottom: 8 }}>
                        Round {iv.roundNumber}{iv.roundName ? `: ${iv.roundName}` : ''} · {iv.roundType}
                      </div>
                      <div style={metaFlex}>
                        <MetaItem icon={RiCalendarLine}>
                          {dt.toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short' })} at {dt.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' })}
                        </MetaItem>
                        {iv.venue    && <MetaItem icon={RiMapPinLine}>{iv.venue}</MetaItem>}
                        {iv.meetLink && <a href={iv.meetLink} target="_blank" rel="noreferrer" style={{ ...metaItemStyle, color: '#2563EB', textDecoration: 'none' }}><RiLiveLine size={13} />Join meeting</a>}
                      </div>
                      {iv.instructions && <div style={{ fontSize: 12, color: '#64748B', marginTop: 8 }}>{iv.instructions}</div>}
                      {iv.feedback && (
                        <div style={feedbackBox}>
                          <span style={{ fontWeight: 600, fontSize: 12 }}>Feedback: </span>
                          <span style={{ fontSize: 13 }}>{iv.feedback}</span>
                        </div>
                      )}
                    </div>
                    <span className={`badge ${r.cls}`}>{r.label}</span>
                  </div>
                </div>
              );
            })}
          </div>
      }
    </div>
  );
};

// ─── Offers ───────────────────────────────────────────────────────────────────
export const MyOffers = () => {
  const [offers,   setOffers]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [selected, setSelected] = useState(null); // offer being acted on
  const [action,   setAction]   = useState('');   // 'decline' | 'query'
  const [reason,   setReason]   = useState('');
  const [queryText, setQueryText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/offers/my')
      .then(({ data }) => setOffers(data.offers))
      .finally(() => setLoading(false));
  }, []);

  const handleAccept = async (offer) => {
    if (!window.confirm(`Accept the offer from ${offer.companyId?.companyName}? This will mark you as placed.`)) return;
    try {
      await api.put(`/offers/${offer._id}/accept`);
      toast.success('Offer accepted! Congratulations 🎉');
      setOffers(p => p.map(o => o._id === offer._id ? { ...o, status: 'accepted' } : o));
    } catch (err) { toast.error(err.response?.data?.message || 'Failed.'); }
  };

  const handleDecline = async () => {
    setSubmitting(true);
    try {
      await api.put(`/offers/${selected._id}/reject`, { reason });
      toast.success('Offer declined.');
      setOffers(p => p.map(o => o._id === selected._id ? { ...o, status: 'rejected' } : o));
      closeModal();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed.'); }
    finally { setSubmitting(false); }
  };

  const handleQuery = async () => {
    if (!queryText.trim()) { toast.error('Query cannot be empty.'); return; }
    setSubmitting(true);
    try {
      await api.post('/queries', { jobId: selected.jobId?._id, question: queryText });
      toast.success('Query submitted. HR will respond soon.');
      closeModal();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit query.'); }
    finally { setSubmitting(false); }
  };

  const closeModal = () => { setSelected(null); setAction(''); setReason(''); setQueryText(''); };

  const STATUS_STYLE = {
    pending:  { border: '1.5px solid #fcd34d', boxShadow: '0 2px 12px rgba(217,119,6,.1)' },
    accepted: { border: '1.5px solid #16A34A', boxShadow: '0 2px 12px rgba(5,150,105,.1)' },
    rejected: { border: '1.5px solid #fca5a5' },
  };

  return (
    <div>
      <PageHeader title="Offers" sub="Review and respond to your job offers." />

      {loading ? <Loader /> : offers.length === 0
        ? <Empty msg="No offers yet. Keep applying!" icon="🎁" />
        : <div style={stack}>
            {offers.map(offer => (
              <div key={offer._id} style={{ ...card, ...STATUS_STYLE[offer.status] }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    {/* Company */}
                    <div style={cardTitle}>
                      <LogoThumb company={offer.companyId} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>{offer.companyId?.companyName}</div>
                        <div style={sub14}>{offer.jobId?.title}</div>
                      </div>
                    </div>

                    {/* Offer details grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px,1fr))', gap: 10, marginTop: 14 }}>
                      <Detail label="Role">{offer.role}</Detail>
                      <Detail label="CTC">{offer.ctc} LPA</Detail>
                      {offer.joiningLocation && <Detail label="Location">{offer.joiningLocation}</Detail>}
                      {offer.joiningDate && <Detail label="Joining">{new Date(offer.joiningDate).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</Detail>}
                    </div>

                    {offer.expiresAt && offer.status === 'pending' && (
                      <div style={{ fontSize: 11, color: '#D97706', marginTop: 10, fontWeight: 600 }}>
                        ⏰ Offer expires: {new Date(offer.expiresAt).toLocaleDateString('en-IN')}
                      </div>
                    )}

                    {/* Declined reason */}
                    {offer.status === 'rejected' && offer.studentResponse?.rejectionReason && (
                      <div style={{ fontSize: 12, color: '#DC2626', marginTop: 10 }}>
                        Reason given: {offer.studentResponse.rejectionReason}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end', flexShrink: 0 }}>
                    {offer.status === 'pending' ? (
                      <>
                        <button className="btn btn-success btn-sm" onClick={() => handleAccept(offer)}>
                          <RiCheckLine size={14} /> Accept offer
                        </button>
                        <button className="btn btn-sm btn-outline" style={{ color: '#D97706', borderColor: '#D97706' }}
                          onClick={() => { setSelected(offer); setAction('query'); }}>
                          <RiQuestionLine size={14} /> Ask a question
                        </button>
                        <button className="btn btn-sm btn-ghost" style={{ color: '#DC2626' }}
                          onClick={() => { setSelected(offer); setAction('decline'); }}>
                          <RiCloseLine size={14} /> Decline
                        </button>
                      </>
                    ) : (
                      <span className={`badge ${offer.status === 'accepted' ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: 13, padding: '6px 14px' }}>
                        {offer.status === 'accepted' ? '✓ Accepted' : '✗ Declined'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Inline action panel */}
                {selected?._id === offer._id && action === 'decline' && (
                  <div style={actionPanel}>
                    <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 10 }}>Reason for declining <span style={{ fontWeight: 400, color: '#64748B'}}>(optional)</span></div>
                    <textarea className="input" rows={2} value={reason}
                      onChange={e => setReason(e.target.value)}
                      placeholder="e.g. Accepted a better offer elsewhere"
                      style={{ marginBottom: 10 }} />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-sm btn-danger" onClick={handleDecline} disabled={submitting}>
                        {submitting ? 'Declining...' : 'Confirm decline'}
                      </button>
                      <button className="btn btn-sm btn-ghost" onClick={closeModal}>Cancel</button>
                    </div>
                  </div>
                )}

                {selected?._id === offer._id && action === 'query' && (
                  <div style={actionPanel}>
                    <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 10 }}>Ask a question about this offer</div>
                    <textarea className="input" rows={2} value={queryText}
                      onChange={e => setQueryText(e.target.value)}
                      placeholder="e.g. Can the joining date be extended?"
                      style={{ marginBottom: 10 }} />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-sm btn-primary" onClick={handleQuery} disabled={submitting}>
                        <RiSendPlaneLine size={13} /> {submitting ? 'Sending...' : 'Submit query'}
                      </button>
                      <button className="btn btn-sm btn-ghost" onClick={closeModal}>Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
      }
    </div>
  );
};

// ─── My Queries ───────────────────────────────────────────────────────────────
export const MyQueries = () => {
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/queries/my').then(({ data }) => setQueries(data.queries)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader title="My Queries" sub="Questions you've raised on job listings and offers." />

      {loading ? <Loader /> : queries.length === 0
        ? <Empty msg="No queries yet. Ask questions from any job listing page." icon="💬" />
        : <div style={stack}>
            {queries.map(q => (
              <div key={q._id} style={{ ...card, borderLeft: `3px solid ${q.isAnswered ? '#16A34A' : '#D97706'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                  <div style={{ fontSize: 12, color: '#64748B' }}>
                    <span style={{ color: '#2563EB', fontWeight: 600 }}>{q.companyId?.companyName}</span>
                    {q.jobId?.title && <> · {q.jobId.title}</>}
                  </div>
                  <span className={`badge ${q.isAnswered ? 'badge-success' : 'badge-warning'}`}>
                    {q.isAnswered ? '✓ Answered' : 'Awaiting answer'}
                  </span>
                </div>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: q.isAnswered ? 10 : 0 }}>{q.question}</div>
                {q.isAnswered && q.answer && (
                  <div style={{ background: '#EFF6FF', borderLeft: '3px solid #2563EB', borderRadius: '0 8px 8px 0', padding: '10px 14px' }}>
                    <div style={{ fontSize: 11, color: '#2563EB', fontWeight: 700, marginBottom: 4 }}>HR RESPONSE</div>
                    <div style={{ fontSize: 13, lineHeight: 1.6 }}>{q.answer}</div>
                  </div>
                )}
                <div style={{ fontSize: 11, color: '#64748B', marginTop: 10 }}>
                  Asked {new Date(q.createdAt).toLocaleDateString('en-IN')}
                  {q.answeredAt && ` · Answered ${new Date(q.answeredAt).toLocaleDateString('en-IN')}`}
                </div>
              </div>
            ))}
          </div>
      }
    </div>
  );
};

// ─── Shared helpers ───────────────────────────────────────────────────────────
const PageHeader = ({ title, sub }) => (
  <div style={{ marginBottom: 24 }}>
    <h2 style={{ fontSize: 22, fontWeight: 700 }}>{title}</h2>
    {sub && <p className="text-muted" style={{ marginTop: 4 }}>{sub}</p>}
  </div>
);

const Loader = () => <div className="text-muted">Loading...</div>;
const Empty  = ({ msg, icon }) => (
  <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748B' }}>
    {icon && <div style={{ fontSize: 40, marginBottom: 12 }}>{icon}</div>}
    <div>{msg}</div>
  </div>
);

const LogoThumb = ({ company }) => company?.logoUrl
  ? <img src={company.logoUrl} alt="" style={{ width:36, height:36, borderRadius:8, objectFit:'contain', border:'1.5px solid #E2E8F0', flexShrink:0 }} />
  : <div style={{ width:36, height:36, borderRadius:8, background:'#EFF6FF', color:'#2563EB', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:16, flexShrink:0 }}>{company?.companyName?.[0] || '?'}</div>;

const Detail = ({ label, children }) => (
  <div style={{ background: '#F8FAFC', borderRadius: 8, padding: '8px 12px' }}>
    <div style={{ fontSize: 10, color: '#64748B', marginBottom: 2, textTransform: 'uppercase', letterSpacing: '.04em' }}>{label}</div>
    <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{children}</div>
  </div>
);

const MetaItem = ({ icon: Icon, children }) => (
  <span style={metaItemStyle}><Icon size={13} />{children}</span>
);

const chip = (color, bg) => ({
  padding: '3px 10px', borderRadius: 999, background: bg, color, fontSize: 12, fontWeight: 600,
  display: 'inline-flex', alignItems: 'center', gap: 5,
});

const metaItemStyle = { display:'flex', alignItems:'center', gap:4, fontSize:12, color:'#64748B' };
const stack      = { display: 'flex', flexDirection: 'column', gap: 14 };
const card       = { background: '#fff', border: '1.5px solid #E2E8F0', borderRadius: 14, padding: '18px 20px', boxShadow: '0 1px 3px rgba(15,23,42,.08)' };
const cardTitle  = { display: 'flex', alignItems: 'center', gap: 10 };
const sub14      = { fontSize: 13, color: '#64748B', marginTop: 2 };
const metaFlex   = { display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 4 };
const feedbackBox = { background: '#F8FAFC', borderRadius: 8, padding: '8px 12px', marginTop: 10 };
const actionPanel = { marginTop: 16, borderTop: '1.5px solid #E2E8F0', paddingTop: 16 };
const tabRow     = { display: 'flex', gap: 8, marginBottom: 24 };
