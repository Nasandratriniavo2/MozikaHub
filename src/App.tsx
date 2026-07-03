import { BrowserRouter, Route, Routes } from "react-router-dom"
import ProtectedLayout from "./utils/ProtectedLayout"
import ProtectedRoute from "./utils/ProtectedRoute"
import SigninPage from "./pages/SigninPage"
import SignupPage from "./pages/SignupPage"
import StudentDashboardPage from "./pages/StudentDashboardPage"
import MarketplacePage from "./pages/Marketplace/MarketplacePage"
import AddAnnoncePage from "./pages/Marketplace/AddAnnoncePage"
import PanierPage from "./pages/PanierPage"
import DashboardPage from "./pages/Admin/DashboardPage"
import ForumPage from "./pages/Message/ForumPage"
import ChatPage from "./pages/Message/ChatPage"
import LearningPage from "./pages/LearningPage"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Routes protégées avec header */}
        <Route element={<ProtectedLayout />}>
          <Route path="/user" element={<StudentDashboardPage />} />
          
          {/* Ajusté en minuscules pour correspondre au Header */}
          <Route path="/user/marketplace" element={<MarketplacePage />} />
          <Route path="/user/AddAnnonce" element={<AddAnnoncePage />} />
          <Route path="/user/Panier" element={<PanierPage />} />

          <Route path="/forum" element={<ForumPage />} />
          <Route path="/messages" element={<ChatPage />} />
          <Route path="/academy" element={<LearningPage />} />

          <Route 
            path="/admin" 
            element={
              <ProtectedRoute requireAdmin={true}>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path='/SignIn' element={<SigninPage />} />
        <Route path='/SignUp' element={<SignupPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App