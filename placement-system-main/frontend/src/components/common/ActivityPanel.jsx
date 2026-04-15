/**
 * ActivityPanel — stacked metric cards that sit on the right side of dashboard pages.
 * Usage: wrap page content in <DashboardPage panel={<ActivityPanel items={...} />}>
 */

const COLOR_MAP = {
  blue:   { bar: '#2563EB', bg: '#EFF6FF', text: '#1E3A8A', label: '#3B82F6' },
  green:  { bar: '#16A34A', bg: '#F0FDF4', text: '#14532D', label: '#16A34A' },
  red:    { bar: '#DC2626', bg: '#FEF2F2', text: '#991B1B', label: '#DC2626' },
  amber:  { bar: '#D97706', bg: '#FFFBEB', text: '#92400E', label: '#D97706' },
  yellow: { bar: '#ca8a04', bg: 'rgba(245,255,0,.08)', text: '#713f12', label: '#ca8a04' },
  violet: { bar: '#7C3AED', bg: '#EDE9FE', text: '#4C1D95', label: '#7C3AED' },
  grey:   { bar: '#64748B', bg: '#F8FAFC', text: '#1E293B', label: '#64748B' },
};

/**
 * items: Array of { label, value, color, sub? }
 * color: 'blue' | 'green' | 'red' | 'amber' | 'yellow' | 'violet' | 'grey'
 */
const ActivityPanel = ({ items = [], title = 'Activity' }) => {
  if (!items.length) return null;
  return (
    <aside style={P.root}>
      <div style={P.header}>{title}</div>
      <div style={P.stack}>
        {items.map((item, i) => {
          const c = COLOR_MAP[item.color] || COLOR_MAP.blue;
          return (
            <div key={i} style={{ ...P.item, background: c.bg, borderColor: c.bar + '30' }}>
              <div style={{ ...P.colorBar, background: c.bar }} />
              <div style={P.itemBody}>
                <div style={{ ...P.value, color: c.text }}>{item.value ?? 0}</div>
                <div style={{ ...P.label, color: c.label }}>{item.label}</div>
                {item.sub && <div style={P.sub}>{item.sub}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
};

const P = {
  root: {
    width: '200px',
    flexShrink: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
    position: 'sticky',
    top: 'calc(var(--navbar-h, 54px) + 24px)',
    alignSelf: 'flex-start',
  },
  header: {
    fontSize: '.625rem',
    fontWeight: 700,
    letterSpacing: '.1em',
    textTransform: 'uppercase',
    color: '#94A3B8',
    paddingBottom: 10,
    marginBottom: 2,
    borderBottom: '1.5px solid #E2E8F0',
  },
  stack: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  item: {
    display: 'flex',
    alignItems: 'stretch',
    border: '1.5px solid #E2E8F0',
    borderRadius: 10,
    position: 'relative',
    background: '#FFFFFF',
    boxShadow: '0 1px 3px rgba(15,23,42,.04)',
    overflow: 'hidden',
  },
  colorBar: {
    width: 3,
    flexShrink: 0,
    borderRadius: 0,
  },
  itemBody: {
    padding: '13px 14px',
    flex: 1,
  },
  value: {
    fontFamily: "'Bodoni Moda', serif",
    fontSize: '1.5rem',
    fontWeight: 700,
    lineHeight: 1,
    marginBottom: 3,
  },
  label: {
    fontSize: '.6875rem',
    fontWeight: 700,
    letterSpacing: '.04em',
    textTransform: 'uppercase',
    lineHeight: 1.3,
  },
  sub: {
    fontSize: '.6875rem',
    color: '#94A3B8',
    marginTop: 3,
  },
};

export default ActivityPanel;
