<?php

/**
 * API : api/admin/forum/getsignalements.php
 * Role : Lister les signalements de messages pour la moderation.
 * Methode HTTP attendue : GET
 * Parametre optionnel : statut (en_attente|traite|rejete)
 */

require_once __DIR__ . '/../../../config/cors.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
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

$statut = $_GET['statut'] ?? null;
$statutsAutorises = ['en_attente', 'traite', 'rejete'];

try {
    $sql = 'SELECT s.id_signalement, s.id_message, s.id_signaleur, s.motif,
                   s.date_signalement, s.statut,
                   m.contenu AS contenu_message, m.id_topic, m.date_envoi AS date_message,
                   u_auteur.email AS email_auteur,
                   u_signaleur.email AS email_signaleur,
                   t.titre_topic
            FROM Signalement_Message s
            JOIN Message m ON s.id_message = m.id_message
            JOIN Utilisateur u_auteur ON m.id_expediteur = u_auteur.id_utilisateur
            JOIN Utilisateur u_signaleur ON s.id_signaleur = u_signaleur.id_utilisateur
            JOIN Topic t ON m.id_topic = t.id_topic
            WHERE 1=1';
    $params = [];

    if ($statut !== null && $statut !== '' && in_array($statut, $statutsAutorises, true)) {
        $sql .= ' AND s.statut = ?';
        $params[] = $statut;
    }

    $sql .= ' ORDER BY
                CASE s.statut WHEN \'en_attente\' THEN 0 ELSE 1 END,
                s.date_signalement DESC';

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $signalements = $stmt->fetchAll();

    http_response_code(200);
    echo json_encode(['success' => true, 'signalements' => $signalements]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
