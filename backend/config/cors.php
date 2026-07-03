<?php

// Démarrer la session
require_once __DIR__ . '/db.php'; // Requis pour avoir $pdo
require_once __DIR__ . '/session_handler.php'; // Charge la classe MySqlSessionHandler

$handler = new MySqlSessionHandler($pdo);
session_set_save_handler($handler, true);

session_start();

// Headers CORS
$allowed_origin = 'http://localhost:5173';
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if ($origin === $allowed_origin) {
    header("Access-Control-Allow-Origin: $allowed_origin");
}

header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=UTF-8');

// Répondre immédiatement aux requêtes OPTIONS (preflight)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}
