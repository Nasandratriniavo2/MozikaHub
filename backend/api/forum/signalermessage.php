<?php

/**
 * API : api/forum/signalermessage.php
 * Role : Signaler un message du forum (utilisateur connecte).
 * Methode HTTP attendue : POST
 * Donnees (JSON) : id_message, motif
 */

require_once __DIR__ . '/../../config/cors.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

if (empty($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Vous devez etre connecte pour signaler un message']);
    exit;
}

$data      = json_decode(file_get_contents('php://input'), true);
$idMessage = $data['id_message'] ?? null;
$motif     = trim($data['motif'] ?? '');
$idSignaleur = $_SESSION['userId'];

if (!$idMessage || !ctype_digit((string) $idMessage)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Identifiant du message manquant ou invalide']);
    exit;
}

if ($motif === '' || strlen($motif) > 255) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Le motif est obligatoire (255 caracteres max)']);
    exit;
}

try {
    $stmtMsg = $pdo->prepare('SELECT id_message, id_expediteur FROM Message WHERE id_message = ?');
    $stmtMsg->execute([$idMessage]);
    $message = $stmtMsg->fetch();

    if (!$message) {
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Message introuvable']);
        exit;
    }

    if ((int) $message['id_expediteur'] === (int) $idSignaleur) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Vous ne pouvez pas signaler votre propre message']);
        exit;
    }

    $stmtDup = $pdo->prepare(
        'SELECT id_signalement FROM Signalement_Message
         WHERE id_message = ? AND id_signaleur = ? AND statut = \'en_attente\''
    );
    $stmtDup->execute([$idMessage, $idSignaleur]);
    if ($stmtDup->fetch()) {
        http_response_code(409);
        echo json_encode(['success' => false, 'error' => 'Vous avez deja signale ce message']);
        exit;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO Signalement_Message (id_message, id_signaleur, motif) VALUES (?, ?, ?)'
    );
    $stmt->execute([$idMessage, $idSignaleur, $motif]);

    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Signalement enregistre. Un moderateur va l\'examiner.',
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
