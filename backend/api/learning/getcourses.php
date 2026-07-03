<?php
// Cette API récupère toutes les catégories, les cours associés,
// et la liste des leçons ordonnées pour chaque cours.

require_once __DIR__ . '/../../config/cors.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

try {
    // 1. Récupérer d'abord tous les cours avec leur catégorie
    $sqlCours = "SELECT c.id_cours, c.titre_cours, c.niveau, c.description_cours, c.xp_gagne, cat.nom_categorie 
                 FROM Cours c
                 JOIN Categorie cat ON c.id_categorie = cat.id_categorie
                 ORDER BY cat.nom_categorie ASC, c.id_cours ASC";
    
    $stmtCours = $pdo->query($sqlCours);
    $courses = $stmtCours->fetchAll();

    // 2. Pour chaque cours, on va chercher ses leçons liées
    $sqlLecons = "SELECT id_lecon, titre_lecon, contenu_lecon, ordre_lecon 
                  FROM Lecon 
                  WHERE id_cours = ? 
                  ORDER BY ordre_lecon ASC";
    $stmtLecons = $pdo->prepare($sqlLecons);

    // On parcourt le tableau des cours pour y injecter les leçons
    foreach ($courses as $index => $course) {
        $stmtLecons->execute([$course['id_cours']]);
        $courses[$index]['lecons'] = $stmtLecons->fetchAll();
    }

    echo json_encode([
        'success' => true,
        'courses' => $courses
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Erreur SQL : ' . $e->getMessage()]);
}