import { onlinePlacementRoles } from './utils/practiceRoles.js';
import GuestVisit from './components/GuestVisit';
import RunSignInProvider from './components/RunSignInProvider';
import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigationType } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { resumePath } from './features/dsa/utils/resume';
import { Toaster } from 'react-hot-toast';

import ProtectedRoute from './components/ProtectedRoute';
import InstallPrompt from './components/InstallPrompt';
import ContentSkeleton from './components/ContentSkeleton';

// Layout
const Layout = lazy(() => import('./components/Layout'));

// Pages
const Landing = lazy(() => import('./pages/Landing'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const BabbarSheet = lazy(() => import('./pages/BabbarSheet'));
const Placement = lazy(() => import('./pages/Placement'));
const Onboarding = lazy(() => import('./pages/Onboarding'));
const Roadmap = lazy(() => import('./pages/Roadmap'));
const TopicDetail = lazy(() => import('./pages/TopicDetail'));
const Assessments = lazy(() => import('./pages/Assessments'));
const AiChat = lazy(() => import('./pages/AiChat'));
const Resources = lazy(() => import('./pages/Resources'));
const CodingProblem = lazy(() => import('./pages/CodingProblem'));
const ZeroToCoding = lazy(() => import('./pages/ZeroToCoding'));
const Contest = lazy(() => import('./pages/Contest'));
const StriverPractice = lazy(() => import('./pages/StriverPractice'));
const StriverSheet = lazy(() => import('./pages/StriverSheet'));
const Ide = lazy(() => import('./pages/Ide'));
const Profile = lazy(() => import('./pages/Profile'));
const Feedback = lazy(() => import('./pages/Feedback'));
const About = lazy(() => import('./pages/About'));
const Careers = lazy(() => import('./pages/Careers'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const Terms = lazy(() => import('./pages/Terms'));
const Contact = lazy(() => import('./pages/Contact'));

// Guest Pages
const GuestExploreRoadmap = lazy(() =>
  import('./pipelines/guestExplore/GuestExploreRoadmap')
);

const GuestLearningMaterial = lazy(() =>
  import('./pipelines/guestExplore/GuestLearningMaterial')
);


// Admin Pages
const MentorDashboard = lazy(() => import('./pages/MentorDashboard'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard').catch(error => {
  console.error('Failed to load the admin dashboard', error);
  return { default: AdminDashboardLoadError };
}));
const AudienceOverview = lazy(() => import('./pages/admin/AudienceOverview'));
const PlatformAnalytics = lazy(() => import('./pages/admin/PlatformAnalytics'));
const ManageProblems = lazy(() => import('./pages/admin/ManageProblems'));
const CreateProblem = lazy(() => import('./pages/admin/CreateProblem'));
const EditProblem = lazy(() => import('./pages/admin/EditProblem'));
const ManageTestCases = lazy(() => import('./pages/admin/ManageTestCases'));
const ManageSubmissions = lazy(() => import('./pages/admin/ManageSubmissions'));
const ManageTopics = lazy(() => import('./pages/admin/ManageTopics'));

function AdminDashboardLoadError() {
  const navigation = useNavigationType();
  useEffect(() => {
    // An open tab may reference a bundle from an older deployment.
    // A fresh document starts with POP, so a persistent failure cannot loop.
    if (navigation !== 'POP') window.location.reload();
  }, [navigation]);

  return (
    <section role="alert" className="mx-auto max-w-xl space-y-4 px-6 py-10">
      <h1 className="text-2xl font-bold">Admin dashboard couldn’t load</h1>
      <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
        Try again
      </button>
    </section>
  );
}

function needsEditorIsolation(url) {
  return url.pathname.startsWith('/dsa/');
}

// Isolation is a document policy. SPA transitions across this boundary need a new document.
const editorDocument = needsEditorIsolation(window.location);

function ResumeOnLaunch({ children }) {
  const location = useLocation();
  const [initial] = useState(location);
  const reloadDocument = needsEditorIsolation(location) !== editorDocument;
  useEffect(() => {
    if (reloadDocument) window.location.reload();
  }, [reloadDocument]);
  const { user, loading } = useAuth();
  if (reloadDocument) return <ContentSkeleton />;
  if (location === initial && !location.search && !location.hash &&
      ['/', '/dashboard'].includes(location.pathname)) {
    if (loading) return <ContentSkeleton />;
    const path = resumePath(user, location);
    if (path) return <Navigate replace to={path} />;
  }
  return children;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <RunSignInProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            className: 'premium-toast',
            style: {
              background: 'var(--bg-card)',
              color: 'var(--text-main)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              boxShadow: '0 4px 6px -1px rgba(16, 24, 40, 0.1)',
            },
          }}
        />

        <GuestVisit />
        <InstallPrompt />

        <ResumeOnLaunch>
        <Suspense fallback={<ContentSkeleton />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/about" element={<About />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/contact" element={<Contact />} />

            {/* Guest Routes */}
            <Route
              path="/explore/roadmap/:domainSlug"
              element={<GuestExploreRoadmap />}
            />
            <Route
              path="/explore/lesson/:topicId"
              element={<GuestLearningMaterial />}
            />

            <Route element={<Layout />}>
              {/* Public Learning Routes */}
              <Route path="/profile/:username" element={<Profile />} />
              <Route path="/u/:username" element={<Profile />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/domains" element={<Dashboard />} />
              <Route path="/roadmap" element={<Roadmap />} />
              <Route path="/topic/:id" element={<TopicDetail />} />
                <Route path="/dsa/:category/:lesson" element={<TopicDetail />} />
              <Route path="/contest" element={<Contest />} />
              <Route path="/contest/:problemId" element={<Contest><StriverPractice contestMode /></Contest>} />
              <Route path="/love-babbar" element={<BabbarSheet />} />
              <Route path="/striver-a2z" element={<StriverSheet />} />
              <Route path="/striver-a2z/:problemId" element={<StriverPractice />} />
              <Route path="/ide" element={<Ide />} />

              {/* Protected Student Routes */}
              <Route element={<ProtectedRoute allowedRoles={onlinePlacementRoles} />}>
                <Route path="/placement/:category" element={<Placement />} />
                <Route path="/setup-profile" element={<Onboarding />} />
              </Route>
              <Route
                element={<ProtectedRoute allowedRoles={['student', 'admin']} />}
              >
                <Route path="/daily-challenge" element={<Navigate to="/striver-a2z" replace />} />
                <Route path="/problems/:slug" element={<CodingProblem />} />
                <Route path="/assessments" element={<Assessments />} />
                <Route path="/code-guru" element={<AiChat />} />
                <Route path="/resources" element={<Resources />} />
                <Route path="/zero-to-coding" element={<ZeroToCoding />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/feedback" element={<Feedback />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['mentor']} />}>
                <Route path="/mentor" element={<MentorDashboard />} />
              </Route>

              {/* Admin Routes */}
              <Route
                element={<ProtectedRoute allowedRoles={['admin']} />}
              >
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/users" element={<AdminDashboard />} />
                <Route path="/admin/audience" element={<AudienceOverview />} />
                <Route path="/admin/platform-analytics" element={<PlatformAnalytics />} />
                <Route path="/admin/contest" element={<Contest />} />
                <Route path="/admin/problems" element={<ManageProblems />} />
                <Route path="/admin/problems/create" element={<CreateProblem />} />
                <Route path="/admin/problems/edit/:id" element={<EditProblem />} />
                <Route path="/admin/problems/test-cases/:id" element={<ManageTestCases />} />
                <Route path="/admin/submissions" element={<ManageSubmissions />} />
                <Route path="/admin/topics" element={<ManageTopics />} />
                <Route path="/admin/*" element={<Navigate to="/admin/users" replace />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        </ResumeOnLaunch>
        </RunSignInProvider>
      </Router>
    </AuthProvider>
  );
}

export default App;
