/**
 * DashboardPage — wraps main dashboard content in a flex row.
 * Right side = ActivityPanel (optional).
 * All dashboard pages import this and pass panel={<ActivityPanel .../>}
 */
const DashboardPage = ({ children, panel }) => (
  <div style={{ display: 'flex', gap: 32, alignItems: 'flex-start', width: '100%' }}>
    <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
    {panel && panel}
  </div>
);

export default DashboardPage;
