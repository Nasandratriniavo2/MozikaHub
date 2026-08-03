<?php

/**
 * API : api/auth/logout.php
 * Role : Deconnecter l'utilisateur (vider et supprimer sa session).
 * Methode HTTP attendue : POST
 * Donnees a envoyer : aucune
 * Donnees renvoyees :
 *   - success : true, avec un message expliquant ce qui s'est passe
 */

require_once __DIR__ . '/../../config/cors.php';

// Cette API ne repond qu'aux requetes POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

// On verifie si l'utilisateur a bien une session active
if (session_status() === PHP_SESSION_ACTIVE && !empty($_SESSION['userId'])) {
    // On vide toutes les variables de session
    $_SESSION = [];

    // On efface le cookie de session cote navigateur
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            time() - 42000, // Date passee pour forcer l'expiration immediate
            $params['path'],
            $params['domain'],
            $params['secure'],
            $params['httponly']
        );
    }

    // On detruit la session cote serveur (et donc en base de donnees)
    session_destroy();

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Deconnexion reussie et session nettoyee en base de donnees.',
    ]);
} else {
    // La session n'existait deja plus ou avait deja expire
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Aucune session active trouvee, deja deconnecte.',
    ]);
}
