import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { SiteDataProvider } from './context/SiteDataContext';
import { TripPlanProvider } from './context/TripPlanContext';

import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import { AdminRoute, SuperAdminRoute } from './components/admin/AdminGuards';

import HomePage from './pages/HomePage';
import ExplorePage from './pages/ExplorePage';
import PlaceDetailsPage from './pages/PlaceDetailsPage';
import AiPlannerPage from './pages/AiPlannerPage';
import SavedPlacesPage from './pages/SavedPlacesPage';
import ProfilePage from './pages/ProfilePage';
import AuthPage from './pages/AuthPage';

import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminPlacesPage from './pages/admin/AdminPlacesPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminExperiencesPage from './pages/admin/AdminExperiencesPage';
import AdminReviewsPage from './pages/admin/AdminReviewsPage';
import AdminBookingsPage from './pages/admin/AdminBookingsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminMessagesPage from './pages/admin/AdminMessagesPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import AdminAdminsPage from './pages/admin/AdminAdminsPage';
import AdminLogsPage from './pages/admin/AdminLogsPage';

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <SiteDataProvider>
          <TripPlanProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Website Routes */}
                <Route path="/" element={<MainLayout />}>
                  <Route index element={<HomePage />} />
                  <Route path="explore" element={<ExplorePage />} />
                  <Route path="place/:id" element={<PlaceDetailsPage />} />
                  <Route path="ai-planner" element={<AiPlannerPage />} />
                  <Route path="chat" element={<AiPlannerPage />} />
                  <Route path="ai-chat" element={<AiPlannerPage />} />
                  <Route path="saved" element={<SavedPlacesPage />} />
                  <Route
                    path="profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />
                </Route>

                <Route path="/auth" element={<AuthPage />} />

                {/* Admin Portal */}
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminLayout />
                    </AdminRoute>
                  }
                >
                  <Route index element={<AdminOverviewPage />} />
                  <Route path="places" element={<AdminPlacesPage />} />
                  <Route path="categories" element={<AdminCategoriesPage />} />
                  <Route path="experiences" element={<AdminExperiencesPage />} />
                  <Route path="reviews" element={<AdminReviewsPage />} />
                  <Route path="bookings" element={<AdminBookingsPage />} />
                  <Route path="users" element={<AdminUsersPage />} />
                  <Route path="messages" element={<AdminMessagesPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                  <Route
                    path="admins"
                    element={
                      <SuperAdminRoute>
                        <AdminAdminsPage />
                      </SuperAdminRoute>
                    }
                  />
                  <Route
                    path="logs"
                    element={
                      <SuperAdminRoute>
                        <AdminLogsPage />
                      </SuperAdminRoute>
                    }
                  />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </TripPlanProvider>
        </SiteDataProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
