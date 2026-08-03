import { BrowserRouter, Route, Routes } from "react-router-dom"
import ProtectedLayout from "./utils/ProtectedLayout"
import ProtectedRoute from "./utils/ProtectedRoute"
import SigninPage from "./pages/SigninPage"
import SignupPage from "./pages/SignupPage"
import ForgotPasswordPage from "./pages/ForgotPasswordPage"
import ResetPasswordPage from "./pages/ResetPasswordPage"
import StudentDashboardPage from "./pages/StudentDashboardPage"
import MarketplacePage from "./pages/Marketplace/MarketplacePage"
import AddAnnoncePage from "./pages/Marketplace/AddAnnoncePage"
import PanierPage from "./pages/PanierPage"
import DashboardPage from "./pages/Admin/DashboardPage"
import UsersPage from "./pages/Admin/UsersPage"
import CoursesPage from "./pages/Admin/CoursesPage"
import ForumAdminPage from "./pages/Admin/ForumAdminPage"
import ForumPage from "./pages/Message/ForumPage"
import ChatPage from "./pages/Message/ChatPage"
import LearningPage from "./pages/LearningPage"
import HomePage from "./pages/HomePage"
import MarketplaceAdminPage from "./pages/Admin/MarketplaceAdminPage"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route element={<ProtectedLayout />}>
          <Route path="/user" element={<StudentDashboardPage />} />
          <Route path="/user/marketplace" element={<MarketplacePage />} />
          <Route path="/user/AddAnnonce" element={<AddAnnoncePage />} />
          <Route path="/user/Panier" element={<PanierPage />} />
          <Route path="/user/panier" element={<PanierPage />} />
          <Route path="/forum" element={<ForumPage />} />
          <Route path="/messages" element={<ChatPage />} />
          <Route path="/academy" element={<LearningPage />} />
          <Route path="/admin" element={<ProtectedRoute requireAdmin={true}><DashboardPage /></ProtectedRoute>} />
          <Route path="/admin/dashboard" element={<ProtectedRoute requireAdmin={true}><DashboardPage /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute requireAdmin={true}><UsersPage /></ProtectedRoute>} />
          <Route path="/admin/courses" element={<ProtectedRoute requireAdmin={true}><CoursesPage /></ProtectedRoute>} />
          <Route path="/admin/marketplace" element={<ProtectedRoute requireAdmin={true}><MarketplaceAdminPage /></ProtectedRoute>} />
          <Route path="/admin/forum" element={<ProtectedRoute requireAdmin={true}><ForumAdminPage /></ProtectedRoute>} />
        </Route>
        <Route path='/SignIn' element={<SigninPage />} />
        <Route path='/SignUp' element={<SignupPage />} />
        <Route path='/signin' element={<SigninPage />} />
        <Route path='/signup' element={<SignupPage />} />
        <Route path='/forgot-password' element={<ForgotPasswordPage />} />
        <Route path='/reset-password' element={<ResetPasswordPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
