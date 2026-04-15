import DashboardLayout from '../common/DashboardLayout';
import {
  RiDashboardLine, RiBuilding4Line, RiFileTextLine,
  RiGroupLine, RiCalendarCheckLine, RiQuestionAnswerLine,
  RiGiftLine, RiFileChartLine, RiBarChartLine,
} from 'react-icons/ri';

const NAV = [
  { to: '/company/dashboard',    label: 'Dashboard',        icon: RiDashboardLine },
  { to: '/company/profile',      label: 'Company Profile',  icon: RiBuilding4Line },
  { to: '/company/jobs',         label: 'Job Listings',     icon: RiFileTextLine },
  { to: '/company/applications', label: 'Applications',     icon: RiGroupLine },
  { to: '/company/interviews',   label: 'Interviews',       icon: RiCalendarCheckLine },
  { to: '/company/queries',      label: 'Queries',          icon: RiQuestionAnswerLine },
  { to: '/company/offers',       label: 'Offers',           icon: RiGiftLine },
  { to: '/company/reports',      label: 'Reports',          icon: RiFileChartLine },
  { to: '/company/feed',          label: 'Placement Feed',   icon: RiBarChartLine },
];

export default function CompanyLayout() {
  return <DashboardLayout nav={NAV} role="company_hr" />;
}
