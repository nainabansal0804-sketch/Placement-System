import { useState } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const ContactCoordinatorForm = () => {
  const [form,    setForm]    = useState({ subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sent,    setSent]    = useState(false);

  const onChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const onSubmit = async () => {
    if (!form.subject.trim() || !form.message.trim()) {
      toast.error('Subject and message are required.');
      return;
    }
    setSending(true);
    try {
      await api.post('/coordinator/contact', form);
      toast.success('Message sent to placement coordinator.');
      setSent(true);
      setForm({ subject: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message.');
    } finally { setSending(false); }
  };

  return (
    <div style={W.card}>
      <h4 style={W.heading}>Contact Placement Coordinator</h4>
      <p style={W.sub}>Send a message or query directly to the placement coordinator.</p>

      {sent && (
        <div style={W.success}>
          Message sent successfully. The coordinator will respond via email.
        </div>
      )}

      <div className="form-group" style={{ marginBottom: 14 }}>
        <label>Subject</label>
        <input name="subject" className="input" value={form.subject}
          onChange={onChange} placeholder="e.g. Query about shortlisting criteria" />
      </div>
      <div className="form-group" style={{ marginBottom: 16 }}>
        <label>Message</label>
        <textarea name="message" className="input" rows={4} value={form.message}
          onChange={onChange} placeholder="Describe your query or concern in detail…" />
      </div>
      <button className="btn btn-primary" onClick={onSubmit} disabled={sending}>
        {sending ? 'Sending…' : 'Send message'}
      </button>
    </div>
  );
};

const W = {
  card:    { background: '#fff', border: '1.5px solid #E2E8F0', borderRadius: 12, padding: '22px 24px', boxShadow: '0 1px 3px rgba(15,23,42,.05)' },
  heading: { fontFamily: 'Bodoni Moda,serif', fontStyle: 'italic', fontSize: 18, fontWeight: 700, color: '#0F172A', marginBottom: 4 },
  sub:     { fontSize: 13, color: '#64748B', marginBottom: 18 },
  success: { background: '#F0FDF4', border: '1.5px solid #BBF7D0', borderRadius: 6, padding: '10px 14px', fontSize: 13, color: '#15803D', fontWeight: 500, marginBottom: 16 },
};

export default ContactCoordinatorForm;
