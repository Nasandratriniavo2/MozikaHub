<?php

/**
 * API : api/learning/getprofile.php
 * Role : Recuperer le profil d'apprentissage de l'utilisateur connecte :
 * son total de points d'experience (XP), l'historique de ses gains,
 * et la liste des badges qu'il a debloques.
 * Methode HTTP attendue : GET
 * Donnees a envoyer : aucune (il faut etre connecte)
 * Donnees renvoyees :
 *   - success : true
 *   - profile : email, total_xp, historique des gains, et badges obtenus
 */

require_once __DIR__ . '/../../config/cors.php';

// Cette API ne repond qu'aux requetes GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

// Il faut etre connecte pour voir son propre profil d'apprentissage
if (empty($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Non connecte']);
    exit;
}

$id_utilisateur = $_SESSION['userId'];

try {
    // 1. On recupere le score d'XP total de l'utilisateur
    $sqlXp = 'SELECT id_role, email, total_xp FROM Utilisateur WHERE id_utilisateur = ?';
    $stmtXp = $pdo->prepare($sqlXp);
    $stmtXp->execute([$id_utilisateur]);
    $user_info = $stmtXp->fetch();

    // 2. On recupere l'historique complet de ses gains d'XP (du plus recent au plus ancien)
    $sqlHistory = 'SELECT xp_gagne, motif, date_gain FROM Historique_Xp WHERE id_utilisateur = ? ORDER BY date_gain DESC';
    $stmtHistory = $pdo->prepare($sqlHistory);
    $stmtHistory->execute([$id_utilisateur]);
    $history = $stmtHistory->fetchAll();

    // 3. On recupere la liste de tous les badges obtenus par l'utilisateur
    $sqlBadges = 'SELECT b.nom_badge, b.image, r.date_obtention
                  FROM Recompense r
                  JOIN Badge b ON r.id_badge = b.id_badge
                  WHERE r.id_utilisateur = ?
                  ORDER BY r.date_obtention DESC';
    $stmtBadges = $pdo->prepare($sqlBadges);
    $stmtBadges->execute([$id_utilisateur]);
    $badges = $stmtBadges->fetchAll();

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'profile' => [
            'role'       => $user_info['id_role'],
            'email'      => $user_info['email'],
            'total_xp'   => $user_info['total_xp'] ?? 0,
            'historique' => $history,
            'badges'     => $badges,
        ],
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
