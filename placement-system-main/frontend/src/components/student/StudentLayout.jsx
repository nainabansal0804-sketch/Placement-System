import DashboardLayout from '../common/DashboardLayout';
import DoppelgangerPopper from './DoppelgangerPopper';
import {
  RiDashboardLine, RiUser3Line, RiBriefcaseLine,
  RiFileListLine, RiCalendarLine, RiGiftLine, RiQuestionLine, RiBarChartLine,
} from 'react-icons/ri';

const NAV = [
  { to: '/student/dashboard',    label: 'Dashboard',    icon: RiDashboardLine },
  { to: '/student/profile',      label: 'My Profile',   icon: RiUser3Line },
  { to: '/student/jobs',         label: 'Browse Jobs',  icon: RiBriefcaseLine },
  { to: '/student/applications', label: 'Applications', icon: RiFileListLine },
  { to: '/student/interviews',   label: 'Interviews',   icon: RiCalendarLine },
  { to: '/student/offers',       label: 'Offers',       icon: RiGiftLine },
  { to: '/student/queries',      label: 'Queries',      icon: RiQuestionLine },
  { to: '/student/feed',          label: 'Placement Feed',icon: RiBarChartLine },
];

export default function StudentLayout() {
  return (
    <>
      <DashboardLayout nav={NAV} role="student" />
      {/* Persistent Doppelgänger popper — visible across all student pages */}
      <DoppelgangerPopper />
    </>
  );
}
