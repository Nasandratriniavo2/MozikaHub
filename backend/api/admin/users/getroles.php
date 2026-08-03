<?php

/**
 * API : api/admin/getroles.php
 * Role : Lister tous les roles disponibles (pour les selecteurs admin).
 * Methode HTTP attendue : GET
 * Donnees renvoyees :
 *   - success : true
 *   - roles   : liste des roles (id_role, libelle_role)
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

try {
    $stmt = $pdo->query('SELECT id_role, libelle_role FROM Role ORDER BY id_role ASC');
    $roles = $stmt->fetchAll();

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'roles'   => $roles,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
