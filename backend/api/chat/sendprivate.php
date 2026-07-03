<?php
//Envoyer un message privé direct à un autre utilisateur
require_once __DIR__ . '/../../config/init.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

if (!isset($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Vous devez être connecté pour envoyer un message']);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);
$id_destinataire = $data['id_destinataire'] ?? null;
$contenu = $data['contenu'] ?? null;
$id_expediteur = $_SESSION['userId'];

if (!$id_destinataire || !$contenu) {
    http_response_code(400);
    echo json_encode(['error' => 'Données incomplètes']);
    exit;
}

try {
    $sql = "INSERT INTO Message_Privee (id_expediteur, id_destinataire, contenu) VALUES (?, ?, ?)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id_expediteur, $id_destinataire, $contenu]);

    echo json_encode(['success' => true, 'message' => 'Message privé envoyé avec succès !']);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Erreur SQL : ' . $e->getMessage()]);
}