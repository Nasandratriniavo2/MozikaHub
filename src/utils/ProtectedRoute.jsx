import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function ProtectedRoute({ children, requireAdmin = false }) {
    const navigate = useNavigate();
    const [isAuthorized, setIsAuthorized] = useState(false);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const response = await fetch('/api/auth/verify.php', {
                    credentials: 'include'
                });

                if (response.ok) {
                    const data = await response.json();
                    if (requireAdmin && data.role != 1)
                        navigate("/user");
                    else
                        setIsAuthorized(true);
                } else {
                    navigate("/SignIn");
                }
            } catch (err) {
                navigate("/SignIn");
            }
        };
        checkAuth();
    }, [navigate, requireAdmin]);

    if (!isAuthorized) {
        return <div style={{color: 'white', padding: '20px'}}>Verification de la session...</div>;
    }

    return <>{children}</>;
}

export default ProtectedRoute;
