/**
 * BadgeDisplay
 * Renders a student's earned badge with score breakdown.
 * Usage: <BadgeDisplay badge="Gold" badgeScore={74} cgpa={8.2} dsScore={68} skills={['React',...]} />
 */

const BADGE_CONFIG = {
  Elite: {
    label:    'Elite',
    gradient: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 50%, #2563EB 100%)',
    glow:     'rgba(37,99,235,.4)',
    text:     '#F5FF00',
    sub:      'rgba(245,255,0,.7)',
    icon:     '◆',
    bar:      '#F5FF00',
    minScore: 85,
  },
  Gold: {
    label:    'Gold',
    gradient: 'linear-gradient(135deg, #451A03 0%, #92400E 50%, #D97706 100%)',
    glow:     'rgba(217,119,6,.35)',
    text:     '#FEF3C7',
    sub:      'rgba(254,243,199,.65)',
    icon:     '▲',
    bar:      '#FCD34D',
    minScore: 70,
  },
  Silver: {
    label:    'Silver',
    gradient: 'linear-gradient(135deg, #1E293B 0%, #334155 50%, #64748B 100%)',
    glow:     'rgba(100,116,139,.3)',
    text:     '#F1F5F9',
    sub:      'rgba(241,245,249,.65)',
    icon:     '●',
    bar:      '#CBD5E1',
    minScore: 55,
  },
  Bronze: {
    label:    'Bronze',
    gradient: 'linear-gradient(135deg, #3B1A0A 0%, #713F12 50%, #9A3412 100%)',
    glow:     'rgba(154,52,18,.3)',
    text:     '#FED7AA',
    sub:      'rgba(254,215,170,.65)',
    icon:     '◇',
    bar:      '#FB923C',
    minScore: 40,
  },
};

const NEXT_BADGE = { Bronze: 'Silver', Silver: 'Gold', Gold: 'Elite' };

const BadgeDisplay = ({ badge, badgeScore = 0, cgpa = 0, dsScore = 0, skills = [], compact = false }) => {
  if (!badge) return <NoBadge badgeScore={badgeScore} />;

  const cfg  = BADGE_CONFIG[badge];
  const next = NEXT_BADGE[badge];
  const nextMin = next ? BADGE_CONFIG[next].minScore : null;

  if (compact) return <CompactBadge badge={badge} cfg={cfg} />;

  return (
    <div style={{ ...B.card, background: cfg.gradient, boxShadow: `0 8px 32px ${cfg.glow}, 0 2px 8px rgba(0,0,0,.2)` }}>
      {/* Shimmer overlay */}
      <div style={B.shimmer} />

      {/* Header */}
      <div style={B.header}>
        <div style={{ ...B.icon, color: cfg.text }}>{cfg.icon}</div>
        <div>
          <div style={{ ...B.badgeName, color: cfg.text }}>{badge}</div>
          <div style={{ ...B.badgeSub, color: cfg.sub }}>Placement Badge</div>
        </div>
        <div style={{ ...B.scoreCircle, borderColor: cfg.bar }}>
          <div style={{ ...B.scoreNum, color: cfg.text }}>{badgeScore}</div>
          <div style={{ ...B.scoreLabel, color: cfg.sub }}>/ 100</div>
        </div>
      </div>

      {/* Score bar */}
      <div style={B.barWrap}>
        <div style={{ ...B.barFill, width: `${badgeScore}%`, background: cfg.bar }} />
        {nextMin && <div style={{ ...B.barMark, left: `${nextMin}%` }} />}
      </div>

      {/* Breakdown */}
      <div style={B.breakdown}>
        <Metric label="CGPA" value={cgpa} max={10} color={cfg.bar} />
        <Metric label="DS Score" value={dsScore} max={100} color={cfg.bar} />
        <Metric label="Skills" value={skills.length} max={10} color={cfg.bar} />
      </div>

      {/* Progress to next */}
      {next && (
        <div style={{ ...B.nextLabel, color: cfg.sub }}>
          {nextMin - badgeScore > 0
            ? `${nextMin - badgeScore} points to ${next}`
            : `${next} unlocked!`}
        </div>
      )}
    </div>
  );
};

const CompactBadge = ({ badge, cfg }) => (
  <span style={{
    display: 'inline-flex', alignItems: 'center', gap: 5,
    background: cfg.gradient, borderRadius: 4,
    padding: '3px 10px',
    fontFamily: 'Bodoni Moda, serif', fontStyle: 'italic',
    fontSize: 12, fontWeight: 700, color: cfg.text,
    boxShadow: `0 2px 8px ${cfg.glow}`,
    letterSpacing: '.02em',
  }}>
    {cfg.icon} {badge}
  </span>
);

const NoBadge = ({ badgeScore }) => (
  <div style={B.noBadge}>
    <div style={B.noBadgeIcon}>◇</div>
    <div style={B.noBadgeText}>No badge yet</div>
    <div style={B.noBadgeSub}>
      Current score: <strong>{badgeScore}</strong>/100
      &nbsp;·&nbsp; Need 40+ for Bronze
    </div>
    <div style={B.noBadgeHints}>
      <span>Improve CGPA</span>
      <span>Add DS Score</span>
      <span>Add more skills</span>
    </div>
  </div>
);

const Metric = ({ label, value, max, color }) => (
  <div style={B.metric}>
    <div style={{ ...B.metricVal, color }}>{value}<span style={{ fontSize: 10, opacity: .6 }}>/{max}</span></div>
    <div style={B.metricLabel}>{label}</div>
  </div>
);

const B = {
  card: {
    borderRadius: 16,
    padding: '24px 22px 18px',
    position: 'relative',
    overflow: 'hidden',
    userSelect: 'none',
  },
  shimmer: {
    position: 'absolute', top: '-60%', left: '-20%',
    width: '60%', height: '200%',
    background: 'linear-gradient(105deg, transparent, rgba(255,255,255,.06), transparent)',
    transform: 'skewX(-20deg)',
    pointerEvents: 'none',
  },
  header: {
    display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18, position: 'relative',
  },
  icon: {
    fontSize: 28, fontWeight: 700, lineHeight: 1, flexShrink: 0,
    textShadow: '0 0 16px currentColor',
  },
  badgeName: {
    fontFamily: 'Bodoni Moda, serif', fontStyle: 'italic',
    fontSize: 26, fontWeight: 700, lineHeight: 1,
  },
  badgeSub: { fontSize: 11, fontWeight: 600, letterSpacing: '.07em', textTransform: 'uppercase', marginTop: 3 },
  scoreCircle: {
    marginLeft: 'auto', border: '2px solid', borderRadius: 10,
    padding: '8px 14px', textAlign: 'center', flexShrink: 0,
  },
  scoreNum:   { fontFamily: 'Bodoni Moda, serif', fontSize: 22, fontWeight: 700, lineHeight: 1 },
  scoreLabel: { fontSize: 10, fontWeight: 600, marginTop: 1 },

  barWrap: { height: 5, background: 'rgba(255,255,255,.15)', borderRadius: 3, marginBottom: 16, position: 'relative' },
  barFill: { height: '100%', borderRadius: 3, transition: 'width .6s ease', position: 'relative' },
  barMark: { position: 'absolute', top: -3, width: 2, height: 11, background: 'rgba(255,255,255,.5)', borderRadius: 1 },

  breakdown: { display: 'flex', gap: 0, borderTop: '1px solid rgba(255,255,255,.1)', paddingTop: 14 },
  metric:    { flex: 1, textAlign: 'center', borderRight: '1px solid rgba(255,255,255,.08)', padding: '0 8px' },
  metricVal: { fontFamily: 'Bodoni Moda, serif', fontSize: 18, fontWeight: 700, lineHeight: 1 },
  metricLabel:{ fontSize: 9, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'rgba(255,255,255,.5)', marginTop: 3 },

  nextLabel: { fontSize: 11, fontWeight: 600, textAlign: 'center', marginTop: 12, letterSpacing: '.02em' },

  noBadge: { background: '#F8FAFC', border: '1.5px dashed #CBD5E1', borderRadius: 14, padding: '24px 20px', textAlign: 'center' },
  noBadgeIcon: { fontSize: 28, color: '#CBD5E1', marginBottom: 8 },
  noBadgeText: { fontFamily: 'Bodoni Moda, serif', fontStyle: 'italic', fontSize: 18, color: '#94A3B8', marginBottom: 6 },
  noBadgeSub:  { fontSize: 13, color: '#94A3B8', marginBottom: 12 },
  noBadgeHints:{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' },
};

export { CompactBadge };
export default BadgeDisplay;
