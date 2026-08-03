<?php

/**
 * API : api/learning/validatecourse.php
 * Role : Permettre a un utilisateur connecte de valider un cours termine.
 * Cela lui donne des points d'experience (XP) et peut debloquer
 * automatiquement un ou plusieurs badges si son score total est suffisant.
 * Methode HTTP attendue : POST
 * Donnees a envoyer (en JSON) :
 *   - id_cours : l'identifiant du cours que l'utilisateur vient de terminer
 * Donnees renvoyees :
 *   - success : true si la validation a reussi
 *   - message : un texte a afficher a l'utilisateur
 *   - nouveaux_badges : la liste des noms de badges nouvellement debloques
 */

require_once __DIR__ . '/../../config/cors.php';

// Cette API ne repond qu'aux requetes POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

// Il faut etre connecte pour valider un cours
if (empty($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Non connecte']);
    exit;
}

$id_utilisateur = $_SESSION['userId'];

// On recupere l'identifiant du cours envoye par le front-end
$data = json_decode(file_get_contents('php://input'), true);
$id_cours = $data['id_cours'] ?? null;

if (!$id_cours) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Identifiant du cours manquant']);
    exit;
}

try {
    $pdo->beginTransaction();

    // 1. On recupere les details du cours (titre et XP qu'il rapporte)
    $sqlCours = 'SELECT titre_cours, xp_gagne FROM Cours WHERE id_cours = ?';
    $stmtCours = $pdo->prepare($sqlCours);
    $stmtCours->execute([$id_cours]);
    $cours = $stmtCours->fetch();

    if (!$cours) {
        $pdo->rollBack();
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Ce cours est introuvable']);
        exit;
    }

    $xp_du_cours = $cours['xp_gagne'];
    $titre_du_cours = $cours['titre_cours'];
    $motif = 'Validation du cours : ' . $titre_du_cours;

    // 2. On verifie que l'utilisateur n'a pas deja valide ce cours avant
    $sqlVerif = 'SELECT id_xp FROM Historique_Xp WHERE id_utilisateur = ? AND motif = ?';
    $stmtVerif = $pdo->prepare($sqlVerif);
    $stmtVerif->execute([$id_utilisateur, $motif]);

    if ($stmtVerif->fetch()) {
        $pdo->rollBack();
        http_response_code(200);
        echo json_encode(['success' => true, 'message' => 'Cours deja valide auparavant !']);
        exit;
    }

    // 3. On ajoute les points gagnes dans l'historique d'XP
    $sqlInsertXp = 'INSERT INTO Historique_Xp (id_utilisateur, xp_gagne, motif) VALUES (?, ?, ?)';
    $stmtInsertXp = $pdo->prepare($sqlInsertXp);
    $stmtInsertXp->execute([$id_utilisateur, $xp_du_cours, $motif]);

    // 4. On met a jour le score total "total_xp" de l'utilisateur
    $sqlUpdateUser = 'UPDATE Utilisateur SET total_xp = total_xp + ? WHERE id_utilisateur = ?';
    $pdo->prepare($sqlUpdateUser)->execute([$xp_du_cours, $id_utilisateur]);

    // 5. On recupere le nouveau score total d'XP de l'utilisateur
    $sqlGetXp = 'SELECT total_xp FROM Utilisateur WHERE id_utilisateur = ?';
    $stmtGetXp = $pdo->prepare($sqlGetXp);
    $stmtGetXp->execute([$id_utilisateur]);
    $nouveau_total = $stmtGetXp->fetchColumn();

    // 6. On verifie si l'utilisateur vient de franchir un nouveau seuil de badge.
    // On cherche les badges dont le seuil est atteint mais que l'utilisateur n'a pas encore
    $sqlBadges = 'SELECT id_badge, nom_badge FROM Badge
                  WHERE seuil_xp <= ?
                  AND id_badge NOT IN (SELECT id_badge FROM Recompense WHERE id_utilisateur = ?)';
    $stmtBadges = $pdo->prepare($sqlBadges);
    $stmtBadges->execute([$nouveau_total, $id_utilisateur]);
    $badges_debloques = $stmtBadges->fetchAll();

    // Si des badges sont maintenant debloques, on les enregistre pour cet utilisateur
    $nouveaux_badges_noms = [];
    if (!empty($badges_debloques)) {
        $sqlAttribuerBadge = 'INSERT INTO Recompense (id_badge, id_utilisateur) VALUES (?, ?)';
        $stmtAttribuer = $pdo->prepare($sqlAttribuerBadge);
        foreach ($badges_debloques as $badge) {
            $stmtAttribuer->execute([$badge['id_badge'], $id_utilisateur]);
            $nouveaux_badges_noms[] = $badge['nom_badge']; // Nom garde pour le front-end
        }
    }

    $pdo->commit();

    http_response_code(200);
    echo json_encode([
        'success'         => true,
        'message'         => 'Cours valide ! +' . $xp_du_cours . ' XP obtenus.',
        'nouveaux_badges' => $nouveaux_badges_noms,
    ]);
} catch (PDOException $e) {
    // En cas de probleme, on annule toutes les etapes pour ne pas corrompre les donnees
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur lors de la validation : ' . $e->getMessage()]);
}
