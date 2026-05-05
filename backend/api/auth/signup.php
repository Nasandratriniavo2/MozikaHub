<?php
// POST /api/auth/signup.php

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

$body    = json_decode(file_get_contents('php://input'), true);
$email   = $body['email']    ?? '';
$password= $body['password'] ?? '';
$confirm = $body['confirm']  ?? '';

if (!$email || !$password || !$confirm) {
    http_response_code(400);
    echo json_encode(['error' => 'Tous les champs sont requis']);
    exit;
}

if ($password !== $confirm) {
    http_response_code(401);
    echo json_encode(['error' => 'Mot de passe ne correspond pas']);
    exit;
}

$DEFAULT_USER_ROLE = 2;
$sql = 'INSERT INTO Utilisateur (email, password, id_role) VALUES (?, ?, ?)';

try {
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$email, $password, $DEFAULT_USER_ROLE]);
    echo json_encode(['success' => true]);
} catch (\PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Erreur serveur: ' . $e->getMessage()]);
}
