<?php

/**
 * API : api/auth/signup.php
 * Role : Creer un nouveau compte utilisateur.
 * Methode HTTP attendue : POST
 * Donnees a envoyer (en JSON) :
 *   - email    : l'adresse email du nouveau compte
 *   - password : le mot de passe choisi
 *   - confirm  : la confirmation du mot de passe (doit etre identique)
 * Donnees renvoyees :
 *   - success : true si le compte a bien ete cree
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
$confirm  = $body['confirm']  ?? '';

// On verifie que tous les champs sont remplis
if (!$email || !$password || !$confirm) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Tous les champs sont requis']);
    exit;
}

// On verifie que l'email a une forme correcte
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Adresse email invalide']);
    exit;
}

// On verifie que les deux mots de passe saisis sont identiques
if ($password !== $confirm) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Le mot de passe ne correspond pas']);
    exit;
}

// On transforme le mot de passe en clair en une version hachee et securisee
$passwordHash = password_hash($password, PASSWORD_DEFAULT);

// Role attribue par defaut a tout nouveau compte (2 = utilisateur simple)
$DEFAULT_USER_ROLE = 2;

try {
    $sql = 'INSERT INTO Utilisateur (email, password, id_role) VALUES (?, ?, ?)';
    $stmt = $pdo->prepare($sql);
    // On enregistre le mot de passe hache, jamais le mot de passe en clair
    $stmt->execute([$email, $passwordHash, $DEFAULT_USER_ROLE]);

    http_response_code(201);
    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    // Code 23000 = violation de contrainte unique (l'email existe deja)
    if ($e->getCode() == 23000) {
        http_response_code(409);
        echo json_encode(['success' => false, 'error' => 'Cet email est deja utilise']);
    } else {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'Erreur serveur : ' . $e->getMessage()]);
    }
}
