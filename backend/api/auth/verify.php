<?php

/**
 * API : api/auth/verify.php
 * Role : Verifier si l'utilisateur qui fait la requete est deja connecte.
 * Utile au chargement du site pour savoir si on doit afficher la page
 * de connexion ou l'espace utilisateur.
 * Verifie aussi que le compte est toujours actif (non suspendu / non banni).
 * Methode HTTP attendue : GET
 * Donnees a envoyer : aucune
 * Donnees renvoyees :
 *   - success, loggedIn : true si une session valide existe
 *   - userId, role : les informations de l'utilisateur connecte (si connecte)
 */

require_once __DIR__ . '/../../config/cors.php';

// Cette API ne repond qu'aux requetes GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

// Pas de session active
if (empty($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'loggedIn' => false]);
    exit;
}

try {
    // On recontrole le statut en base : un admin a pu suspendre/bannir entre-temps
    $stmt = $pdo->prepare('SELECT id_role, statut_compte FROM Utilisateur WHERE id_utilisateur = ?');
    $stmt->execute([$_SESSION['userId']]);
    $user = $stmt->fetch();

    // Compte introuvable ou plus actif : on detruit la session
    if (!$user || $user['statut_compte'] !== 'actif') {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(
                session_name(),
                '',
                time() - 42000,
                $params['path'],
                $params['domain'],
                $params['secure'],
                $params['httponly']
            );
        }
        session_destroy();

        $message = 'Session expiree';
        if ($user && $user['statut_compte'] === 'suspendu') {
            $message = 'Votre compte est suspendu. Contactez un administrateur.';
        } elseif ($user && $user['statut_compte'] === 'banni') {
            $message = 'Votre compte a ete banni. Acces refuse.';
        }

        http_response_code(401);
        echo json_encode([
            'success'  => false,
            'loggedIn' => false,
            'error'    => $message,
            'code'     => $user['statut_compte'] ?? 'session_invalide',
        ]);
        exit;
    }

    // Synchroniser le role en session (au cas ou il a change)
    $_SESSION['role'] = $user['id_role'];

    http_response_code(200);
    echo json_encode([
        'success'  => true,
        'loggedIn' => true,
        'userId'   => $_SESSION['userId'],
        'role'     => $user['id_role'],
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
