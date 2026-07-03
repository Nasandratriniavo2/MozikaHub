<?php
// GET /api/auth/verify.php

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/session_handler.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

if (!empty($_SESSION['userId'])) {
    echo json_encode([
        'loggedIn' => true,
        'userId'   => $_SESSION['userId'],
        'role'     => $_SESSION['role'],
    ]);
} else {
    http_response_code(401);
    echo json_encode(['loggedIn' => false]);
}
