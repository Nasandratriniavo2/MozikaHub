<?php

/**
 * API : api/admin/forum/traitersignalement.php
 * Role : Traiter un signalement (rejeter ou supprimer le message).
 * Methode HTTP attendue : POST
 * Donnees (JSON) : id_signalement, action (rejeter|supprimer_message)
 */

require_once __DIR__ . '/../../../config/cors.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

$ADMIN_ROLE_ID = 1;

if (empty($_SESSION['userId']) || ($_SESSION['role'] ?? null) != $ADMIN_ROLE_ID) {
    http_response_code(403);
    echo json_encode(['success' => false, 'error' => 'Acces reserve aux administrateurs']);
    exit;
}

$data          = json_decode(file_get_contents('php://input'), true);
$idSignalement = $data['id_signalement'] ?? null;
$action        = $data['action'] ?? null;

if (!$idSignalement || !ctype_digit((string) $idSignalement)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Identifiant du signalement manquant ou invalide']);
    exit;
}

if (!in_array($action, ['rejeter', 'supprimer_message'], true)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Action invalide (rejeter ou supprimer_message)']);
    exit;
}

try {
    $stmt = $pdo->prepare(
        'SELECT id_signalement, id_message, statut FROM Signalement_Message WHERE id_signalement = ?'
    );
    $stmt->execute([$idSignalement]);
    $signalement = $stmt->fetch();

    if (!$signalement) {
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Signalement introuvable']);
        exit;
    }

    if ($signalement['statut'] !== 'en_attente') {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Ce signalement a deja ete traite']);
        exit;
    }

    $pdo->beginTransaction();

    if ($action === 'supprimer_message') {
        // Marquer les signalements en attente puis supprimer le message (CASCADE)
        $stmtMark = $pdo->prepare(
            'UPDATE Signalement_Message SET statut = \'traite\' WHERE id_message = ? AND statut = \'en_attente\''
        );
        $stmtMark->execute([$signalement['id_message']]);

        $stmtDel = $pdo->prepare('DELETE FROM Message WHERE id_message = ?');
        $stmtDel->execute([$signalement['id_message']]);

        $messageRetour = 'Message supprime et signalement(s) traite(s)';
    } else {
        $stmtRej = $pdo->prepare(
            'UPDATE Signalement_Message SET statut = \'rejete\' WHERE id_signalement = ?'
        );
        $stmtRej->execute([$idSignalement]);
        $messageRetour = 'Signalement rejete, le message est conserve';
    }

    $pdo->commit();

    http_response_code(200);
    echo json_encode(['success' => true, 'message' => $messageRetour]);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
