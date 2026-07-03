<?php
//Permettre à un utilisateur connecté de créer un nouveau topic.
require_once __DIR__ . '/../../config/init.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);
$titre_topic = $data['titre_topic'] ?? null;
$id_createur = $_SESSION['userId'];

if (!$titre_topic) {
    http_response_code(400);
    echo json_encode(['error' => 'Le titre du topic est obligatoire']);
    exit;
}

try {
    $sql = "INSERT INTO Topic (titre_topic, id_createur) VALUES (?, ?)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$titre_topic, $id_createur]);

    echo json_encode(['success' => true, 'message' => 'Topic créé avec succès !']);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Erreur SQL : ' . $e->getMessage()]);
}