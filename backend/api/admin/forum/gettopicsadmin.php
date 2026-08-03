<?php

/**
 * API : api/admin/forum/gettopicsadmin.php
 * Role : Lister tous les sujets du forum, avec l'email de l'auteur, le nom
 * de la categorie et le nombre de reponses, pour la moderation administrative.
 * Methode HTTP attendue : GET
 * Parametres optionnels (query string) :
 *   - q             : recherche sur le titre du sujet
 *   - statut        : filtre par statut_topic (actif|epingle|verrouille)
 *   - id_categorie  : filtre par categorie
 * Donnees renvoyees :
 *   - success : true
 *   - topics  : liste des sujets avec l'auteur, la categorie et le nombre
 *               de reponses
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
$statut      = $_GET['statut'] ?? null;
$idCategorie = $_GET['id_categorie'] ?? null;

$statutsAutorises = ['actif', 'epingle', 'verrouille'];

try {
    $sql = 'SELECT t.id_topic, t.titre_topic, t.id_createur, t.date_creation,
                   t.id_categorie, t.statut_topic,
                   u.email AS email_auteur, cat.nom_categorie,
                   (SELECT COUNT(*) FROM Message m WHERE m.id_topic = t.id_topic) AS nb_reponses
            FROM Topic t
            JOIN Utilisateur u ON t.id_createur = u.id_utilisateur
            LEFT JOIN Categorie cat ON t.id_categorie = cat.id_categorie
            WHERE 1=1';
    $params = [];

    if ($search !== '') {
        $sql .= ' AND t.titre_topic LIKE ?';
        $params[] = '%' . $search . '%';
    }

    if ($statut !== null && $statut !== '' && in_array($statut, $statutsAutorises, true)) {
        $sql .= ' AND t.statut_topic = ?';
        $params[] = $statut;
    }

    if ($idCategorie !== null && $idCategorie !== '' && ctype_digit((string) $idCategorie)) {
        $sql .= ' AND t.id_categorie = ?';
        $params[] = (int) $idCategorie;
    }

    $sql .= ' ORDER BY t.date_creation DESC';

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $topics = $stmt->fetchAll();

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'topics'  => $topics,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
