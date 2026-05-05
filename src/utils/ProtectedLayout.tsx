import { Outlet } from "react-router-dom"
import Header from "../components/Header"
import ProtectedRoute from "./ProtectedRoute"

//Pour afficher l'header dans chaque page.Pour la securite session aussi
function ProtectedLayout() {
    return (
        <ProtectedRoute>
            <Header />
            <main>
                <Outlet />
            </main>
        </ProtectedRoute>
    );
}

export default ProtectedLayout;