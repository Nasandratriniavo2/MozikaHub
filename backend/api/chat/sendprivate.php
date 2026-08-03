<?php

/**
 * API : api/chat/sendprivate.php
 * Role : Envoyer un message prive a un autre utilisateur.
 * Methode HTTP attendue : POST
 * Donnees a envoyer (en JSON) :
 *   - id_destinataire : l'identifiant de l'utilisateur qui recoit le message
 *   - contenu         : le texte du message
 * Donnees renvoyees :
 *   - success : true si le message a bien ete envoye
 */

require_once __DIR__ . '/../../config/cors.php';

// Cette API ne repond qu'aux requetes POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

// Il faut etre connecte pour envoyer un message prive
if (empty($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Vous devez etre connecte pour envoyer un message']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$id_destinataire = $data['id_destinataire'] ?? null;
$contenu = $data['contenu'] ?? null;
$id_expediteur = $_SESSION['userId'];

if (!$id_destinataire || !$contenu) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Donnees incompletes']);
    exit;
}

try {
    $sql = 'INSERT INTO Message_Privee (id_expediteur, id_destinataire, contenu) VALUES (?, ?, ?)';
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id_expediteur, $id_destinataire, $contenu]);

    http_response_code(201);
    echo json_encode(['success' => true, 'message' => 'Message prive envoye avec succes !']);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
