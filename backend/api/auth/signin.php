<?php
// POST /api/auth/signin.php

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

$body = json_decode(file_get_contents('php://input'), true);
$email    = $body['email']    ?? '';
$password = $body['password'] ?? '';

if (!$email || !$password) {
    http_response_code(400);
    echo json_encode(['error' => 'Email et mot de passe requis']);
    exit;
}

$sql = 'SELECT id_utilisateur, email, password, id_role FROM Utilisateur WHERE email = ?';
$stmt = $pdo->prepare($sql);
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user) {
    http_response_code(401);
    echo json_encode(['error' => 'Utilisateur non trouvé']);
    exit;
}

if ($password !== $user['password']) {
    http_response_code(401);
    echo json_encode(['error' => 'Mot de passe incorrect']);
    exit;
}

// Création de la session
$_SESSION['userId'] = $user['id_utilisateur'];
$_SESSION['role']   = $user['id_role'];

echo json_encode([
    'success' => true,
    'userId'  => $user['id_utilisateur'],
    'role'    => $user['id_role'],
]);
