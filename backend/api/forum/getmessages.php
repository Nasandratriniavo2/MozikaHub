<?php
//Récupérer toutes les réponses associées à un topic précis (via son id_topic).
require_once __DIR__ . '/../../config/cors.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

$id_topic = $_GET['id_topic'] ?? null;

if (!$id_topic) {
    http_response_code(400);
    echo json_encode(['error' => 'ID du topic manquant']);
    exit;
}

try {
    // Jointure en utilisant id_expediteur comme auteur du message
    $sql = "SELECT m.*, u.email 
            FROM Message m 
            JOIN Utilisateur u ON m.id_expediteur = u.id_utilisateur 
            WHERE m.id_topic = ? 
            ORDER BY m.date_envoi ASC";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id_topic]);
    $messages = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['success' => true, 'messages' => $messages]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Erreur SQL : ' . $e->getMessage()]);
}