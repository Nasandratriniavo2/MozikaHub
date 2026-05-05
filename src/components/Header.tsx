import { Link } from "react-router-dom"
import "../styles/Header.css"

function Header() {
    return (
        <header className="main-header">
            <div className="header-left">
                <Link to="/user" className="logo">MozikaHub</Link>
                <nav className="nav-links">
                    <Link to="/user/marketplace">Boutique</Link>
                    <Link to="/academy">Apprendre</Link>
                    <Link to="/forum">Forum</Link>
                </nav>
            </div>

            <div className="header-right">
                <div className="search-bar">
                    <input type="text" placeholder="Rechercher..." />
                </div>
                
                <div className="user-actions">
                    <Link to="/messages" className="icon-link">✉️</Link>
                </div>
                <div className="avatar-circle">
                    <Link to="/profile" className="profile-container">
                        <span className="avatar-initials">U</span> 
                    </Link>
                </div>
            </div>
        </header>
    )    
}

export default Header