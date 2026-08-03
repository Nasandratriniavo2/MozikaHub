<?php

/**
 * API : api/auth/resetpassword.php
 * Role : Definir un nouveau mot de passe a partir d'un jeton valide.
 * Methode HTTP attendue : POST
 * Donnees a envoyer (JSON) :
 *   - token        : le jeton recu par email (ou via le lien)
 *   - password     : le nouveau mot de passe
 *   - confirm      : confirmation du mot de passe
 * Donnees renvoyees :
 *   - success : true si le mot de passe a ete change
 */

require_once __DIR__ . '/../../config/cors.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

$data     = json_decode(file_get_contents('php://input'), true);
$token    = trim($data['token'] ?? '');
$password = $data['password'] ?? '';
$confirm  = $data['confirm'] ?? '';

if (!$token) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Jeton manquant']);
    exit;
}

if (!$password || strlen($password) < 8) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Le mot de passe doit contenir au moins 8 caracteres']);
    exit;
}

if ($password !== $confirm) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Les mots de passe ne correspondent pas']);
    exit;
}

try {
    // Chercher un jeton valide (non utilise et non expire)
    $sql = 'SELECT pr.id_reset, pr.id_utilisateur
            FROM Password_Reset pr
            JOIN Utilisateur u ON pr.id_utilisateur = u.id_utilisateur
            WHERE pr.token = ?
              AND pr.utilise = 0
              AND pr.expire_le > NOW()
              AND u.statut_compte = \'actif\'';
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$token]);
    $reset = $stmt->fetch();

    if (!$reset) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'error'   => 'Lien invalide ou expire. Veuillez refaire une demande de reinitialisation.',
        ]);
        exit;
    }

    $pdo->beginTransaction();

    // 1. Mettre a jour le mot de passe
    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmtPwd = $pdo->prepare('UPDATE Utilisateur SET password = ? WHERE id_utilisateur = ?');
    $stmtPwd->execute([$hash, $reset['id_utilisateur']]);

    // 2. Marquer le jeton comme utilise
    $stmtToken = $pdo->prepare('UPDATE Password_Reset SET utilise = 1 WHERE id_reset = ?');
    $stmtToken->execute([$reset['id_reset']]);

    // 3. Invalider toutes les sessions de cet utilisateur
    $stmtSessions = $pdo->prepare('DELETE FROM Sessions WHERE id_utilisateur = ?');
    $stmtSessions->execute([$reset['id_utilisateur']]);

    $pdo->commit();

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Mot de passe modifie avec succes. Vous pouvez vous connecter.',
    ]);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
