<?php

/**
 * API : api/admin/getcoursesadmin.php
 * Role : Lister tous les cours avec leur categorie et le nombre de lecons,
 * pour la moderation administrative.
 * Methode HTTP attendue : GET
 * Parametres optionnels (query string) :
 *   - q             : recherche sur le titre du cours
 *   - id_categorie  : filtre par categorie
 * Donnees renvoyees :
 *   - success : true
 *   - courses : liste des cours avec details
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

$search      = trim($_GET['q'] ?? '');
$idCategorie = $_GET['id_categorie'] ?? null;

try {
    $sql = 'SELECT c.id_cours, c.titre_cours, c.niveau, c.description_cours,
                   c.id_categorie, c.xp_gagne, cat.nom_categorie,
                   (SELECT COUNT(*) FROM Lecon l WHERE l.id_cours = c.id_cours) AS nb_lecons
            FROM Cours c
            JOIN Categorie cat ON c.id_categorie = cat.id_categorie
            WHERE 1=1';
    $params = [];

    if ($search !== '') {
        $sql .= ' AND c.titre_cours LIKE ?';
        $params[] = '%' . $search . '%';
    }

    if ($idCategorie !== null && $idCategorie !== '' && ctype_digit((string) $idCategorie)) {
        $sql .= ' AND c.id_categorie = ?';
        $params[] = (int) $idCategorie;
    }

    $sql .= ' ORDER BY cat.nom_categorie ASC, c.titre_cours ASC';

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $courses = $stmt->fetchAll();

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'courses' => $courses,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
