<?php

/**
 * API : api/admin/resetuserpassword.php
 * Role : Permettre a un administrateur de definir un nouveau mot de passe
 * pour un utilisateur (en cas d'oubli ou de probleme d'acces).
 * Methode HTTP attendue : POST
 * Donnees a envoyer (JSON) :
 *   - id_utilisateur : identifiant de l'utilisateur cible
 *   - nouveau_mdp    : le nouveau mot de passe en clair (min. 8 caracteres)
 * Donnees renvoyees :
 *   - success : true si le mot de passe a ete change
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
$nouveau_mdp    = $data['nouveau_mdp'] ?? null;

if (!$id_utilisateur || !ctype_digit((string) $id_utilisateur)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Identifiant utilisateur manquant ou invalide']);
    exit;
}

if (!$nouveau_mdp || strlen($nouveau_mdp) < 8) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Le mot de passe doit contenir au moins 8 caracteres']);
    exit;
}

try {
    // Verifier que l'utilisateur existe
    $stmtCheck = $pdo->prepare('SELECT id_utilisateur FROM Utilisateur WHERE id_utilisateur = ?');
    $stmtCheck->execute([$id_utilisateur]);
    if (!$stmtCheck->fetch()) {
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Utilisateur introuvable']);
        exit;
    }

    $hash = password_hash($nouveau_mdp, PASSWORD_DEFAULT);

    $stmt = $pdo->prepare('UPDATE Utilisateur SET password = ? WHERE id_utilisateur = ?');
    $stmt->execute([$hash, $id_utilisateur]);

    // Invalider les sessions existantes pour forcer une reconnexion
    $stmtSessions = $pdo->prepare('DELETE FROM Sessions WHERE id_utilisateur = ?');
    $stmtSessions->execute([$id_utilisateur]);

    // Invalider les jetons de reset eventuels
    $stmtTokens = $pdo->prepare('UPDATE Password_Reset SET utilise = 1 WHERE id_utilisateur = ? AND utilise = 0');
    $stmtTokens->execute([$id_utilisateur]);

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Mot de passe reinitialise avec succes. L\'utilisateur devra se reconnecter.',
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
