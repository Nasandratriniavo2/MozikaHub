<?php

/**
 * API : api/admin/updateuserstatus.php
 * Role : Modifier le statut d'un compte utilisateur (actif, suspendu, banni).
 * En cas de suspension ou de bannissement, toutes les sessions actives
 * de cet utilisateur sont immediatement supprimees.
 * Methode HTTP attendue : POST
 * Donnees a envoyer (JSON) :
 *   - id_utilisateur : identifiant de l'utilisateur cible
 *   - statut_compte  : nouveau statut (actif|suspendu|banni)
 * Donnees renvoyees :
 *   - success : true si la mise a jour a reussi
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

$data = json_decode(file_get_contents('php://input'), true);
$id_utilisateur = $data['id_utilisateur'] ?? null;
$statut_compte  = $data['statut_compte'] ?? null;

$allowedStatuts = ['actif', 'suspendu', 'banni'];

if (!$id_utilisateur || !ctype_digit((string) $id_utilisateur)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Identifiant utilisateur manquant ou invalide']);
    exit;
}

if (!$statut_compte || !in_array($statut_compte, $allowedStatuts, true)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Statut invalide. Valeurs autorisees : actif, suspendu, banni']);
    exit;
}

// Un administrateur ne peut pas se suspendre ou se bannir lui-meme
if ((int) $id_utilisateur === (int) $_SESSION['userId'] && $statut_compte !== 'actif') {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Vous ne pouvez pas modifier votre propre statut']);
    exit;
}

try {
    $pdo->beginTransaction();

    // 1. Mise a jour du statut
    $sql = 'UPDATE Utilisateur SET statut_compte = ? WHERE id_utilisateur = ?';
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$statut_compte, $id_utilisateur]);

    if ($stmt->rowCount() === 0) {
        $pdo->rollBack();
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Utilisateur introuvable']);
        exit;
    }

    // 2. Si suspendu ou banni : supprimer toutes ses sessions actives
    //    pour le deconnecter immediatement sur tous ses appareils
    if ($statut_compte === 'suspendu' || $statut_compte === 'banni') {
        $stmtSessions = $pdo->prepare('DELETE FROM Sessions WHERE id_utilisateur = ?');
        $stmtSessions->execute([$id_utilisateur]);
    }

    $pdo->commit();

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Statut du compte mis a jour avec succes',
    ]);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
