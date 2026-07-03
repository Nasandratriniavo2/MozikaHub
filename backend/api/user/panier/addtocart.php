<?php
// POST /api/user/panier/addtocart.php

require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/db.php';

// Vérifier que la méthode est bien du POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

$id_utilisateur = $_SESSION['userId'];

// Récupérer le corps de la requête (le JSON envoyé par React)
$body = json_decode(file_get_contents('php://input'), true);
$id_annonce = $body['id_annonce'] ?? null;

try {
    // Insérer l'article dans la table Panier
    $sql = 'INSERT INTO Panier (id_utilisateur, id_annonce) VALUES (?, ?)';
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id_utilisateur, $id_annonce]);

    echo json_encode([
        'success' => true,
        'message' => 'Article ajouté au panier avec succès'
    ]);

} catch (PDOException $e) {
    // Gestion de la contrainte UNIQUE (l'article est déjà dans le panier)
    if ($e->getCode() == 23000) {
        http_response_code(409); // Conflit
        echo json_encode(['error' => 'Cet instrument est déjà dans votre panier']);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Erreur lors de l\'ajout au panier : ' . $e->getMessage()]);
    }
}