<?php

/**
 * API : api/auth/signin.php
 * Role : Connecter un utilisateur (verifier son email et son mot de passe).
 * Methode HTTP attendue : POST
 * Donnees a envoyer (en JSON) :
 *   - email    : l'adresse email de l'utilisateur
 *   - password : le mot de passe en clair
 * Donnees renvoyees :
 *   - success : true si la connexion a reussi
 *   - userId, role : les informations de l'utilisateur connecte
 */

require_once __DIR__ . '/../../config/cors.php';

// Cette API ne repond qu'aux requetes POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

// On lit les donnees envoyees par le front-end
$body     = json_decode(file_get_contents('php://input'), true);
$email    = $body['email']    ?? '';
$password = $body['password'] ?? '';

// On verifie que les deux champs sont bien remplis
if (!$email || !$password) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Email et mot de passe requis']);
    exit;
}

try {
    // On cherche l'utilisateur par son email (inclut le statut du compte)
    $sql = 'SELECT id_utilisateur, email, password, id_role, statut_compte
            FROM Utilisateur WHERE email = ?';
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user) {
        http_response_code(401);
        echo json_encode(['success' => false, 'error' => 'Utilisateur non trouve']);
        exit;
    }

    // On compare le mot de passe envoye avec le mot de passe hache en base
    if (!password_verify($password, $user['password'])) {
        http_response_code(401);
        echo json_encode(['success' => false, 'error' => 'Mot de passe incorrect']);
        exit;
    }

    // Refuser la connexion si le compte n'est pas actif
    if ($user['statut_compte'] === 'suspendu') {
        http_response_code(403);
        echo json_encode([
            'success' => false,
            'error'   => 'Votre compte est suspendu. Contactez un administrateur.',
            'code'    => 'compte_suspendu',
        ]);
        exit;
    }

    if ($user['statut_compte'] === 'banni') {
        http_response_code(403);
        echo json_encode([
            'success' => false,
            'error'   => 'Votre compte a ete banni. Acces refuse.',
            'code'    => 'compte_banni',
        ]);
        exit;
    }

    // Connexion reussie : on enregistre l'utilisateur dans la session
    $_SESSION['userId'] = $user['id_utilisateur'];
    $_SESSION['role']   = $user['id_role'];

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'userId'  => $user['id_utilisateur'],
        'role'    => $user['id_role'],
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
