<?php

/**
 * API : api/learning/getcourses.php
 * Role : Recuperer toutes les categories de cours, les cours associes,
 * et la liste des lecons de chaque cours, dans l'ordre.
 * Methode HTTP attendue : GET
 * Donnees a envoyer : aucune
 * Donnees renvoyees :
 *   - success : true
 *   - courses : la liste des cours, chacun avec ses lecons a l'interieur
 */

require_once __DIR__ . '/../../config/cors.php';

// Cette API ne repond qu'aux requetes GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

try {
    // 1. On recupere d'abord tous les cours avec leur categorie
    $sqlCours = 'SELECT c.id_cours, c.titre_cours, c.niveau, c.description_cours, c.xp_gagne, cat.nom_categorie
                 FROM Cours c
                 JOIN Categorie cat ON c.id_categorie = cat.id_categorie
                 ORDER BY cat.nom_categorie ASC, c.id_cours ASC';

    $stmtCours = $pdo->query($sqlCours);
    $courses = $stmtCours->fetchAll();

    // 2. Pour chaque cours, on va chercher ses lecons liees
    $sqlLecons = 'SELECT id_lecon, titre_lecon, contenu_lecon, ordre_lecon
                  FROM Lecon
                  WHERE id_cours = ?
                  ORDER BY ordre_lecon ASC';
    $stmtLecons = $pdo->prepare($sqlLecons);

    // On parcourt la liste des cours pour y ajouter les lecons de chacun
    foreach ($courses as $index => $course) {
        $stmtLecons->execute([$course['id_cours']]);
        $courses[$index]['lecons'] = $stmtLecons->fetchAll();
    }

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'courses' => $courses,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
