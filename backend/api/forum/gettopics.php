<?php
//Récupérer tous les sujets créés pour les afficher sur la page principale du forum.
require_once __DIR__ . '/../../config/init.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

try {
    // Jointure pour récupérer l'email du créateur du topic
    $sql = "SELECT t.*, u.email 
            FROM Topic t 
            JOIN Utilisateur u ON t.id_createur = u.id_utilisateur 
            ORDER BY t.date_creation DESC";
    $stmt = $pdo->query($sql);
    $topics = $stmt->fetchAll();

    echo json_encode(['success' => true, 'topics' => $topics]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Erreur SQL : ' . $e->getMessage()]);
}