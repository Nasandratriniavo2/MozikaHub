<?php
// POST /api/user/marketplace_filtre.php?id_categorie=X

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

$idCategorie = $_GET['id_categorie'] ?? null;

if (!$idCategorie) {
    http_response_code(400);
    echo json_encode(['error' => 'id_categorie manquant']);
    exit;
}

$stmt = $pdo->prepare('SELECT * FROM Annonce WHERE id_categorie = ?');
$stmt->execute([$idCategorie]);
$annonces = $stmt->fetchAll();

if (empty($annonces)) {
    echo json_encode(['message' => "Pas d'annonce"]);
    exit;
}

echo json_encode(['annonce' => $annonces]);
