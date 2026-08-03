<?php

/**
 * API : api/admin/updateuserrole.php
 * Role : Modifier le role d'un utilisateur (ex. passer en administrateur).
 * Methode HTTP attendue : POST
 * Donnees a envoyer (JSON) :
 *   - id_utilisateur : identifiant de l'utilisateur cible
 *   - id_role        : nouvel identifiant de role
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
$id_role        = $data['id_role'] ?? null;

if (!$id_utilisateur || !ctype_digit((string) $id_utilisateur)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Identifiant utilisateur manquant ou invalide']);
    exit;
}

if (!$id_role || !ctype_digit((string) $id_role)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Identifiant de role manquant ou invalide']);
    exit;
}

// Un administrateur ne peut pas se retirer son propre role admin
if ((int) $id_utilisateur === (int) $_SESSION['userId'] && (int) $id_role !== $ADMIN_ROLE_ID) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Vous ne pouvez pas modifier votre propre role administrateur']);
    exit;
}

try {
    // Verifier que le role existe
    $stmtRole = $pdo->prepare('SELECT id_role FROM Role WHERE id_role = ?');
    $stmtRole->execute([$id_role]);
    if (!$stmtRole->fetch()) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Role introuvable']);
        exit;
    }

    $sql = 'UPDATE Utilisateur SET id_role = ? WHERE id_utilisateur = ?';
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id_role, $id_utilisateur]);

    if ($stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Utilisateur introuvable']);
        exit;
    }

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Role mis a jour avec succes',
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
