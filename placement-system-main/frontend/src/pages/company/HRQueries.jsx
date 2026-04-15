import { useEffect, useState } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { RiQuestionLine, RiSendPlaneLine, RiCheckLine } from 'react-icons/ri';

const HRQueries = () => {
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState('all');
  const [answerState, setAnswerState] = useState({}); // { [id]: text }

  const fetch = () => {
    setLoading(true);
    api.get('/queries/hr')
      .then(({ data }) => setQueries(data.queries))
      .catch(() => toast.error('Failed to load queries.'))
      .finally(() => setLoading(false));
  };

  useEffect(fetch, []);

  const submitAnswer = async (id) => {
    const answer = answerState[id]?.trim();
    if (!answer) { toast.error('Answer cannot be empty.'); return; }
    try {
      await api.put(`/queries/${id}/answer`, { answer });
      toast.success('Answer posted.');
      setAnswerState(p => { const n = { ...p }; delete n[id]; return n; });
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to answer.');
    }
  };

  const filtered = filter === 'all' ? queries
    : filter === 'unanswered' ? queries.filter(q => !q.isAnswered)
    : queries.filter(q => q.isAnswered);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>Student Queries</h2>
        <p className="text-muted" style={{ marginTop: 4 }}>
          Answer questions students have raised on your job listings.
        </p>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {[['all','All'],['unanswered','Unanswered'],['answered','Answered']].map(([v,l]) => (
          <button key={v} onClick={() => setFilter(v)}
            className={`btn btn-sm ${filter === v ? 'btn-primary' : 'btn-outline'}`}>
            {l}
            {v === 'unanswered' && queries.filter(q => !q.isAnswered).length > 0 && (
              <span style={{ background: '#fff', color: '#2563EB', borderRadius: 999, padding: '1px 6px', fontSize: 10, fontWeight: 700, marginLeft: 4 }}>
                {queries.filter(q => !q.isAnswered).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? <div className="text-muted">Loading queries...</div>
        : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748B' }}>
            <RiQuestionLine size={40} style={{ margin: '0 auto 12px', opacity: .3 }} />
            <div>No {filter !== 'all' ? filter : ''} queries yet.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {filtered.map(q => (
              <div key={q._id} style={qCard(q.isAnswered)}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 10 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11, color: '#64748B', marginBottom: 5 }}>
                      {q.jobId?.title && <span style={{ color: '#2563EB', fontWeight: 600 }}>{q.jobId.title}</span>}
                      {q.studentId?.rollNumber && <span> · Roll: {q.studentId.rollNumber}</span>}
                      <span> · {new Date(q.createdAt).toLocaleDateString('en-IN')}</span>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 14, color: '#0F172A' }}>
                      <RiQuestionLine size={14} style={{ display: 'inline', marginRight: 6, color: '#2563EB' }} />
                      {q.question}
                    </div>
                  </div>
                  <span className={`badge ${q.isAnswered ? 'badge-success' : 'badge-warning'}`}>
                    {q.isAnswered ? <><RiCheckLine size={10} /> Answered</> : 'Pending'}
                  </span>
                </div>

                {/* Existing answer */}
                {q.isAnswered && q.answer && (
                  <div style={answerBox}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#2563EB', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.04em' }}>Your response</div>
                    <div style={{ fontSize: 13, lineHeight: 1.6 }}>{q.answer}</div>
                    <div style={{ fontSize: 11, color: '#64748B', marginTop: 6 }}>
                      Answered {new Date(q.answeredAt).toLocaleDateString('en-IN')}
                    </div>
                  </div>
                )}

                {/* Answer input for unanswered */}
                {!q.isAnswered && (
                  <div style={{ marginTop: 10 }}>
                    <textarea
                      className="input"
                      rows={3}
                      placeholder="Type your answer here..."
                      value={answerState[q._id] || ''}
                      onChange={e => setAnswerState(p => ({ ...p, [q._id]: e.target.value }))}
                      style={{ marginBottom: 10 }}
                    />
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => submitAnswer(q._id)}
                      disabled={!answerState[q._id]?.trim()}>
                      <RiSendPlaneLine size={13} /> Post answer
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
    </div>
  );
};

const qCard = (answered) => ({
  background: '#fff',
  border: `1.5px solid ${answered ? '#E2E8F0' : '#fcd34d'}`,
  borderRadius: 14,
  padding: '18px 20px',
  transition: 'box-shadow .2s',
  boxShadow: answered ? '0 1px 3px rgba(15,23,42,.08)' : '0 2px 12px rgba(217,119,6,.1)',
});

const answerBox = {
  background: '#EFF6FF',
  borderLeft: '3px solid #2563EB',
  borderRadius: '0 10px 10px 0',
  padding: '12px 16px',
  marginTop: 10,
};

export default HRQueries;
