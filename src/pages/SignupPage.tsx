import { useState } from "react"
import { useNavigate } from "react-router-dom";
import "../styles/SigninPage.css"

function SignupPage() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        const reponse = await fetch("/api/auth/signup.php", {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, confirm }),
            credentials: 'include'
        });
        const data = await reponse.json();
        if (data.success)
            navigate("/SignIn");
    };

    return (
        <div className="signin-container">
            <form className="signin-form" onSubmit={handleSubmit}>
                <h2>Inscription</h2>
                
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

                <div className="form-group">
                    <label htmlFor="confirm">Confirmer mot de passe</label>
                    <input 
                        id="confirm"
                        type="password" 
                        value={confirm} 
                        onChange={e => setConfirm(e.target.value)}
                        required
                    />
                </div>

                <button type="submit" className="submit-btn">
                    S'inscrire
                </button>
            </form>
        </div>
    )
}

export default SignupPage
