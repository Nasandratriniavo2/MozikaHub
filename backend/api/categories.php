<?php
// GET /api/categories.php

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

$stmt = $pdo->query('SELECT * FROM Categorie');
$categories = $stmt->fetchAll();

if (empty($categories)) {
    http_response_code(401);
    echo json_encode(['error' => 'Table Categorie vide']);
    exit;
}

echo json_encode(['categories' => $categories]);
