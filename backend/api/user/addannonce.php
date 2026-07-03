<?php
// POST /api/user/addannonce.php

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

// Vérifier la session
if (empty($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Non authentifié']);
    exit;
}

$titre       = $_POST['titre']       ?? '';
$description = $_POST['description'] ?? '';
$prix        = $_POST['prix']        ?? '';
$idCategorie = $_POST['idCategorie'] ?? '';
$idVendeur   = $_SESSION['userId'];

if (!$titre || !$description || !$prix || !$idCategorie) {
    http_response_code(400);
    echo json_encode(['error' => 'Tous les champs sont requis']);
    exit;
}

// Gestion de l'image uploadée
$image = null;
if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
    $uploadDir = __DIR__ . '/../../uploads/';
    
    // Créer le dossier s'il n'existe pas
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }

    $ext = pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION);
    $uniqueName = 'image-' . time() . '-' . rand(100000000, 999999999) . '.' . $ext;
    $destination = $uploadDir . $uniqueName;

    if (move_uploaded_file($_FILES['image']['tmp_name'], $destination)) {
        $image = $uniqueName;
    }
}

$sql = 'INSERT INTO Annonce (id_vendeur, id_categorie, titre, description, image, prix) VALUES (?, ?, ?, ?, ?, ?)';

try {
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$idVendeur, $idCategorie, $titre, $description, $image, $prix]);
    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Erreur serveur: ' . $e->getMessage()]);
}
    