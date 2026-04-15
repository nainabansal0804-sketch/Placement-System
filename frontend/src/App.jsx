import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';

// Landing
import LandingPage from './pages/LandingPage';

// Auth
import LoginPage           from './pages/auth/LoginPage';
import StudentRegisterPage from './pages/auth/StudentRegisterPage';
import CompanyRegisterPage from './pages/auth/CompanyRegisterPage';
import UnauthorisedPage    from './pages/auth/UnauthorisedPage';

// Shared
import PlacementFeed from './pages/PlacementFeed';

// Student
import StudentLayout    from './components/student/StudentLayout';
import StudentDashboard from './pages/student/StudentDashboard';
import StudentProfile   from './pages/student/StudentProfile';
import BrowseJobs       from './pages/student/BrowseJobs';
import JobDetail        from './pages/student/JobDetail';
import MyApplications   from './pages/student/MyApplications';
import { MyInterviews, MyOffers, MyQueries } from './pages/student/StudentSubPages';

// Company HR
import CompanyLayout    from './components/company/CompanyLayout';
import CompanyDashboard from './pages/company/CompanyDashboard';
import CompanyProfile   from './pages/company/CompanyProfile';
import { ManageJobs, JobForm } from './pages/company/ManageJobs';
import HRApplications   from './pages/company/HRApplications';
import HRInterviews     from './pages/company/HRInterviews';
import HRQueries        from './pages/company/HRQueries';
import { HROffers, PlacementReportForm } from './pages/company/HROffers';

// Coordinator
import {
  CoordinatorLayout, CoordinatorDashboard,
  CoordinatorStudents, CoordinatorCompanies, CoordinatorReports,
} from './pages/coordinator/CoordinatorPages';

// Admin
import { AdminLayout, AdminDashboard, AdminUsers } from './pages/admin/AdminPages';

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: { fontFamily: 'Inter, sans-serif', fontSize: '13px', borderRadius: '8px', boxShadow: '0 4px 20px rgba(15,23,42,.15)' },
          success: { style: { borderLeft: '3px solid #16A34A' } },
          error:   { style: { borderLeft: '3px solid #DC2626' } },
        }}
      />

      <Routes>
        {/* Landing */}
        <Route path="/" element={<LandingPage />} />

        {/* Auth */}
        <Route path="/login"            element={<LoginPage />} />
        <Route path="/register/student" element={<StudentRegisterPage />} />
        <Route path="/register/company" element={<CompanyRegisterPage />} />
        <Route path="/unauthorised"     element={<UnauthorisedPage />} />

        {/* Student */}
        <Route path="/student" element={
          <ProtectedRoute allowedRoles={['student']}><StudentLayout /></ProtectedRoute>
        }>
          <Route index               element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard"    element={<StudentDashboard />} />
          <Route path="profile"      element={<StudentProfile />} />
          <Route path="jobs"         element={<BrowseJobs />} />
          <Route path="jobs/:id"     element={<JobDetail />} />
          <Route path="applications" element={<MyApplications />} />
          <Route path="interviews"   element={<MyInterviews />} />
          <Route path="offers"       element={<MyOffers />} />
          <Route path="queries"      element={<MyQueries />} />
          <Route path="feed"         element={<PlacementFeed />} />
        </Route>

        {/* Company HR */}
        <Route path="/company" element={
          <ProtectedRoute allowedRoles={['company_hr']}><CompanyLayout /></ProtectedRoute>
        }>
          <Route index                element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard"     element={<CompanyDashboard />} />
          <Route path="profile"       element={<CompanyProfile />} />
          <Route path="jobs"          element={<ManageJobs />} />
          <Route path="jobs/new"      element={<JobForm />} />
          <Route path="jobs/:id/edit" element={<JobForm />} />
          <Route path="applications"  element={<HRApplications />} />
          <Route path="interviews"    element={<HRInterviews />} />
          <Route path="queries"       element={<HRQueries />} />
          <Route path="offers"        element={<HROffers />} />
          <Route path="reports"       element={<PlacementReportForm />} />
          <Route path="reports/new"   element={<PlacementReportForm />} />
          <Route path="feed"          element={<PlacementFeed />} />
        </Route>

        {/* Coordinator */}
        <Route path="/coordinator" element={
          <ProtectedRoute allowedRoles={['coordinator']}><CoordinatorLayout /></ProtectedRoute>
        }>
          <Route index            element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<CoordinatorDashboard />} />
          <Route path="students"  element={<CoordinatorStudents />} />
          <Route path="companies" element={<CoordinatorCompanies />} />
          <Route path="reports"   element={<CoordinatorReports />} />
          <Route path="feed"      element={<PlacementFeed />} />
        </Route>

        {/* Admin */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['admin']}><AdminLayout /></ProtectedRoute>
        }>
          <Route index            element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users"     element={<AdminUsers />} />
          <Route path="feed"      element={<PlacementFeed />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </AuthProvider>
);

export default App;
