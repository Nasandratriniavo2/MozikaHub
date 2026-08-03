<?php

/**
 * API : api/admin/marketplace/getannoncesadmin.php
 * Role : Lister toutes les annonces de la marketplace, avec l'email du
 * vendeur et le nom de la categorie, pour la moderation administrative.
 * Methode HTTP attendue : GET
 * Parametres optionnels (query string) :
 *   - q             : recherche sur le titre ou la description de l'annonce
 *   - statut        : filtre par statut_annonce (disponible|reserve|vendu|masquee)
 *   - id_categorie  : filtre par categorie
 * Donnees renvoyees :
 *   - success  : true
 *   - annonces : liste des annonces avec le vendeur et la categorie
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

// Statuts reellement presents dans la table Annonce : "disponible" et "vendu"
// sont geres par le parcours d'achat, "reserve" par le panier, et "masquee"
// est le statut de moderation ajoute par ce module d'administration.
$statutsAutorises = ['disponible', 'reserve', 'vendu', 'masquee'];

try {
    $sql = 'SELECT a.id_annonce, a.titre, a.description, a.image, a.prix,
                   a.statut_annonce, a.id_categorie, a.id_vendeur,
                   cat.nom_categorie, u.email AS email_vendeur
            FROM Annonce a
            JOIN Utilisateur u ON a.id_vendeur = u.id_utilisateur
            JOIN Categorie cat ON a.id_categorie = cat.id_categorie
            WHERE 1=1';
    $params = [];

    if ($search !== '') {
        $sql .= ' AND (a.titre LIKE ? OR a.description LIKE ?)';
        $params[] = '%' . $search . '%';
        $params[] = '%' . $search . '%';
    }

    if ($statut !== null && $statut !== '' && in_array($statut, $statutsAutorises, true)) {
        $sql .= ' AND a.statut_annonce = ?';
        $params[] = $statut;
    }

    if ($idCategorie !== null && $idCategorie !== '' && ctype_digit((string) $idCategorie)) {
        $sql .= ' AND a.id_categorie = ?';
        $params[] = (int) $idCategorie;
    }

    $sql .= ' ORDER BY a.id_annonce DESC';

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $annonces = $stmt->fetchAll();

    http_response_code(200);
    echo json_encode([
        'success'  => true,
        'annonces' => $annonces,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
