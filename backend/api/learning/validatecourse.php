<?php
/* Cette API permet à un utilisateur de valider un cours,
d'enregistrer ses points d'XP et de débloquer automatiquement un badge si son score est suffisant.
*/

require_once __DIR__ . '/../../config/cors.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

$id_utilisateur = $_SESSION['userId'];

// Récupération des données envoyées par React (l'ID du cours)
$data = json_decode(file_get_contents("php://input"), true);
$id_cours = $data['id_cours'] ?? null;

if (!$id_cours) {
    http_response_code(400);
    echo json_encode(['error' => 'ID du cours manquant']);
    exit;
}

try {
    $pdo->beginTransaction();

    // 1. Trouver les détails du cours (titre et XP qu'il rapporte)
    $sqlCours = "SELECT titre_cours, xp_gagne FROM Cours WHERE id_cours = ?";
    $stmtCours = $pdo->prepare($sqlCours);
    $stmtCours->execute([$id_cours]);
    $cours = $stmtCours->fetch();

    $xp_du_cours = $cours['xp_gagne'];
    $titre_du_cours = $cours['titre_cours'];

    // 2. Vérifier si l'utilisateur n'a pas DÉJÀ validé ce cours
    $sqlVerif = "SELECT id_xp FROM Historique_Xp WHERE id_utilisateur = ? AND motif LIKE ?";
    $stmtVerif = $pdo->prepare($sqlVerif);
    $stmtVerif->execute([$id_utilisateur, "Validation du cours : " . $titre_du_cours]);
    
    if ($stmtVerif->fetch()) {
        echo json_encode(['success' => true, 'message' => 'Cours déjà validé auparavant !']);
        $pdo->rollBack();
        exit;
    }

    // 3. Ajouter les points dans la table Historique_Xp
    $motif = "Validation du cours : " . $titre_du_cours;
    $sqlInsertXp = "INSERT INTO Historique_Xp (id_utilisateur, xp_gagne, motif) VALUES (?, ?, ?)";
    $stmtInsertXp = $pdo->prepare($sqlInsertXp);
    $stmtInsertXp = [ $id_utilisateur, $xp_du_cours, $motif ];
    $pdo->prepare($sqlInsertXp)->execute($stmtInsertXp);

    // 4. Mettre à jour le score global "total_xp" dans la table Utilisateur
    $sqlUpdateUser = "UPDATE Utilisateur SET total_xp = total_xp + ? WHERE id_utilisateur = ?";
    $pdo->prepare($sqlUpdateUser)->execute([$xp_du_cours, $id_utilisateur]);

    // 5. Récupérer le NOUVEAU score total d'XP de l'utilisateur pour la gamification
    $sqlGetXp = "SELECT total_xp FROM Utilisateur WHERE id_utilisateur = ?";
    $stmtGetXp = $pdo->prepare($sqlGetXp);
    $stmtGetXp->execute([$id_utilisateur]);
    $nouveau_total = $stmtGetXp->fetchColumn();

    // 6. MOTEUR DE BADGES : Vérifier si l'utilisateur franchit un nouveau seuil de badge
    // On cherche les badges dont le seuil est atteint mais que l'utilisateur n'a pas encore obtenus
    $sqlBadges = "SELECT id_badge, nom_badge FROM Badge 
                  WHERE seuil_xp <= ? 
                  AND id_badge NOT IN (SELECT id_badge FROM Recompense WHERE id_utilisateur = ?)";
    $stmtBadges = $pdo->prepare($sqlBadges);
    $stmtBadges->execute([$nouveau_total, $id_utilisateur]);
    $badges_debloques = $stmtBadges->fetchAll();

    $nouveaux_badges_noms = [];
    // Si des badges sont éligibles, on les attribue dans la table Recompense
    if (!empty($badges_debloques)) {
        $sqlAttribuerBadge = "INSERT INTO Recompense (id_badge, id_utilisateur) VALUES (?, ?)";
        $stmtAttribuer = $pdo->prepare($sqlAttribuerBadge);
        foreach ($badges_debloques as $badge) {
            $stmtAttribuer->execute([$badge['id_badge'], $id_utilisateur]);
            $nouveaux_badges_noms[] = $badge['nom_badge']; // Stocke le nom pour alerter le Front-end
        }
    }

    $pdo->commit();

    echo json_encode([
        'success' => true,
        'message' => 'Cours validé ! +' . $xp_du_cours . ' XP obtenus.',
        'nouveaux_badges' => $nouveaux_badges_noms
    ]);

} catch (Exception $e) {
    $pdo->rollBack(); // En cas de bug, on annule tout pour ne pas corrompre les données
    http_response_code(500);
    echo json_encode(['error' => 'Erreur lors de la validation : ' . $e->getMessage()]);
}