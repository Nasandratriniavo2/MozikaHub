<?php
// POST /api/user/marketplace.php

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

$stmt = $pdo->query('SELECT * FROM Annonce WHERE statut_annonce = "disponible"');
$annonces = $stmt->fetchAll();

if (empty($annonces)) {
    echo json_encode(['message' => "Pas d'annonce"]);
    exit;
}

echo json_encode(['annonce' => $annonces]);
