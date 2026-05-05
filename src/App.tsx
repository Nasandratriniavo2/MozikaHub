import ProtectedLayout from "./utils/ProtectedLayout"
import SigninPage from "./pages/SigninPage"
import SignupPage from "./pages/SignupPage"
import HomePage from "./pages/HomePage"
import MarketplacePage from "./pages/Marketplace/MarketplacePage"
import AddAnnoncePage from "./pages/Marketplace/AddAnnoncePage"
import { BrowserRouter, Route, Routes } from "react-router-dom"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Routes protégées avec header */}
        <Route element={<ProtectedLayout />}>
          <Route path="/user" element={<HomePage />} />
          <Route path="/user/Marketplace" element={<MarketplacePage />} />
          <Route path="/user/AddAnnonce" element={<AddAnnoncePage />} />
        </Route>

        <Route path='/SignIn' element={<SigninPage />} />
        <Route path='/SignUp' element={<SignupPage />} />
      </Routes>
      
    </BrowserRouter>
  )
}

export default App
