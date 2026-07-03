<?php
//Permettre à un utilisateur connecté de publier une réponse à l'intérieur d'un topic.
require_once __DIR__ . '/../../config/cors.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

if (!isset($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Vous devez être connecté pour répondre']);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);
$id_topic = $data['id_topic'] ?? null;
$contenu = $data['contenu'] ?? null;
$id_expediteur = $_SESSION['userId']; // L'utilisateur connecté est l'expéditeur

if (!$id_topic || !$contenu) {
    http_response_code(400);
    echo json_encode(['error' => 'Données incomplètes']);
    exit;
}

try {
    // La requête SQL simplifiée, fidèle à 100% à ton MLD
    $sql = "INSERT INTO Message (id_topic, id_expediteur, contenu) VALUES (?, ?, ?)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id_topic, $id_expediteur, $contenu]);

    echo json_encode(['success' => true, 'message' => 'Message publié sur le forum !']);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Erreur SQL : ' . $e->getMessage()]);
}