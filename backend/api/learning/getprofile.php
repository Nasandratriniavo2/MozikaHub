<?php
//Cette API récupère le score total d'XP de l'utilisateur, 
// l'historique de ses gains de points et la liste de ses badges débloqués.

require_once __DIR__ . '/../../config/cors.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

$id_utilisateur = $_SESSION['userId'];

try {
    // 1. Récupérer le score d'XP total de l'utilisateur
    $sqlXp = "SELECT email, total_xp FROM Utilisateur WHERE id_utilisateur = ?";
    $stmtXp = $pdo->prepare($sqlXp);
    $stmtXp->execute([$id_utilisateur]);
    $user_info = $stmtXp->fetch();

    // 2. Récupérer l'historique complet de ses gains d'XP (trié du plus récent au plus ancien)
    $sqlHistory = "SELECT xp_gagne, motif, date_gain FROM Historique_Xp WHERE id_utilisateur = ? ORDER BY date_gain DESC";
    $stmtHistory = $pdo->prepare($sqlHistory);
    $stmtHistory->execute([$id_utilisateur]);
    $history = $stmtHistory->fetchAll();

    // 3. Récupérer la liste de tous les badges obtenus par l'utilisateur (via la table de jointure Recompense)
    $sqlBadges = "SELECT b.nom_badge, b.image, r.date_obtention 
                  FROM Recompense r
                  JOIN Badge b ON r.id_badge = b.id_badge
                  WHERE r.id_utilisateur = ?
                  ORDER BY r.date_obtention DESC";
    $stmtBadges = $pdo->prepare($sqlBadges);
    $stmtBadges->execute([$id_utilisateur]);
    $badges = $stmtBadges->fetchAll();

    echo json_encode([
        'success' => true,
        'profile' => [
            'email' => $user_info['email'],
            'total_xp' => $user_info['total_xp'] ?? 0,
            'historique' => $history,
            'badges' => $badges
        ]
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Erreur SQL : ' . $e->getMessage()]);
}