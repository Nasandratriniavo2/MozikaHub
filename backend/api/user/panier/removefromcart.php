<?php
// POST /api/user/panier/removefromcart.php
//Retirer un instrument du panier

require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

$body = json_decode(file_get_contents('php://input'), true);
$id_panier = $body['id_panier'] ?? null;

if (!$id_panier) {
    http_response_code(400);
    echo json_encode(['error' => 'ID du panier manquant']);
    exit;
}

try {
    $sql = 'DELETE FROM Panier WHERE id_panier = ? AND id_utilisateur = ?';
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id_panier, $_SESSION['userId']]);

    echo json_encode([
        'success' => true,
        'message' => 'Article retiré du panier'
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Erreur lors de la suppression : ' . $e->getMessage()]);
}