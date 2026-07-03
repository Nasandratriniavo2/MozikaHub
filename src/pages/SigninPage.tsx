import { useState } from "react"
import { useNavigate } from "react-router-dom";
import "../styles/SigninPage.css"

function SigninPage() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const reponse = await fetch("/api/auth/signin.php", {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
            credentials: 'include'  // Important pour envoyer/recevoir le cookie de session
        });
        const data = await reponse.json();
        if (reponse.ok) {
            if (data.role === 2)
                navigate("/user");
            else if (data.role === 1)
                navigate("/admin");
        }
        else 
            setError(data.error);
        console.log(data);

        
    };

    return (
        
        <div className="signin-container">
            <form className="signin-form" onSubmit={handleSubmit}>
                <h2>Connexion</h2>
                {error && <div className="error-message" style={{color: 'red', marginBottom: '10px'}}>{error}</div>}
            
                <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input 
                        id="email"
                        type="email" 
                        value={email} 
                        onChange={e => setEmail(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="password">Mot de passe</label>
                    <input 
                        id="password"
                        type="password" 
                        value={password} 
                        onChange={e => setPassword(e.target.value)}
                        required
                    />
                </div>
                
                <button type="submit" className="submit-btn">
                    Se connecter
                </button>
            </form>
        </div>
    )
}

export default SigninPage
