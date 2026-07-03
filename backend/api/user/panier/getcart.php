<?php
// GET /api/user/panier/getcart.php
//Objectif : Récupérer tous les instruments qu'un utilisateur connecté a mis de côté

require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

$id_utilisateur = $_SESSION['userId'];

try {
    $sql = 'SELECT p.id_panier, a.id_annonce, a.titre, a.prix, a.image, a.description 
            FROM Panier p
            JOIN Annonce a ON p.id_annonce = a.id_annonce
            WHERE p.id_utilisateur = ?';
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id_utilisateur]);
    $liste_panier = $stmt->fetchAll();

    echo json_encode($liste_panier);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Erreur lors de la récupération du panier : ' . $e->getMessage()]);
}