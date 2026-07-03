import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

interface Props {
    children: ReactNode;
    requiereAdmin?: boolean;
}

function ProtectedRoute({ children, requiereAdmin = false}: Props) {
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
                    if (requiereAdmin && data.role != 1)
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
    }, [navigate]);

    if (!isAuthorized) {
        return <div style={{color: 'white', padding: '20px'}}>Vérification de la session...</div>;
    }

    return <>{children}</>;
}

export default ProtectedRoute;
