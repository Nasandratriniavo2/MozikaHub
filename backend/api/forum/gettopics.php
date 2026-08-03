<?php

/**
 * API : api/forum/gettopics.php
 * Role : Recuperer tous les sujets du forum.
 * Les sujets epingles apparaissent en premier, puis par date decroissante.
 * Methode HTTP attendue : GET
 * Donnees renvoyees :
 *   - success : true
 *   - topics  : liste des sujets (auteur, statut, nb reponses)
 */

require_once __DIR__ . '/../../config/cors.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

try {
    $sql = 'SELECT t.id_topic, t.titre_topic, t.date_creation, t.id_createur,
                   t.statut_topic, t.id_categorie,
                   u.email,
                   cat.nom_categorie,
                   (SELECT COUNT(*) FROM Message m WHERE m.id_topic = t.id_topic) AS nb_reponses
            FROM Topic t
            JOIN Utilisateur u ON t.id_createur = u.id_utilisateur
            LEFT JOIN Categorie cat ON t.id_categorie = cat.id_categorie
            ORDER BY
                CASE WHEN t.statut_topic = \'epingle\' THEN 0 ELSE 1 END,
                t.date_creation DESC';

    $stmt = $pdo->query($sql);
    $topics = $stmt->fetchAll();

    http_response_code(200);
    echo json_encode(['success' => true, 'topics' => $topics]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
