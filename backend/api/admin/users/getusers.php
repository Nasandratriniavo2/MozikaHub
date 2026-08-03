<?php

/**
 * API : api/admin/getusers.php
 * Role : Lister tous les utilisateurs avec recherche par email et filtre par role.
 * Methode HTTP attendue : GET
 * Parametres optionnels (query string) :
 *   - q        : terme de recherche (email)
 *   - id_role  : filtre par identifiant de role
 *   - statut   : filtre par statut_compte (actif|suspendu|banni)
 * Donnees renvoyees :
 *   - success : true
 *   - users   : liste des utilisateurs (sans le mot de passe)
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

$search = trim($_GET['q'] ?? '');
$idRole = $_GET['id_role'] ?? null;
$statut = $_GET['statut'] ?? null;

$allowedStatuts = ['actif', 'suspendu', 'banni'];

try {
    $sql = 'SELECT u.id_utilisateur, u.email, u.total_xp, u.id_role, u.statut_compte,
                   r.libelle_role
            FROM Utilisateur u
            JOIN Role r ON u.id_role = r.id_role
            WHERE 1=1';
    $params = [];

    if ($search !== '') {
        $sql .= ' AND u.email LIKE ?';
        $params[] = '%' . $search . '%';
    }

    if ($idRole !== null && $idRole !== '' && ctype_digit((string) $idRole)) {
        $sql .= ' AND u.id_role = ?';
        $params[] = (int) $idRole;
    }

    if ($statut !== null && $statut !== '' && in_array($statut, $allowedStatuts, true)) {
        $sql .= ' AND u.statut_compte = ?';
        $params[] = $statut;
    }

    $sql .= ' ORDER BY u.email ASC';

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $users = $stmt->fetchAll();

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'users'   => $users,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
