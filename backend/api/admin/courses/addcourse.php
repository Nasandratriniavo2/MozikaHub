<?php

/**
 * API : api/admin/courses/addcourse.php
 * Role : Creer un cours et, optionnellement, ses lecons.
 * Methode : POST (JSON)
 * Corps attendu :
 *   - titre_cours (string, obligatoire)
 *   - id_categorie (int, obligatoire)
 *   - niveau (string, optionnel)
 *   - description_cours (string, optionnel)
 *   - xp_gagne (int, optionnel, defaut 50)
 *   - lecons (array optionnel) : [ { titre_lecon, contenu_lecon, ordre_lecon? }, ... ]
 */

require_once __DIR__ . '/../../../config/cors.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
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

$data = json_decode(file_get_contents('php://input'), true) ?? [];

$titre       = trim($data['titre_cours'] ?? '');
$idCategorie = $data['id_categorie'] ?? null;
$niveau      = trim($data['niveau'] ?? '');
$description = trim($data['description_cours'] ?? '');
$xp          = $data['xp_gagne'] ?? 50;
$lecons      = $data['lecons'] ?? [];

if ($titre === '') {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Le titre du cours est obligatoire']);
    exit;
}

if (!$idCategorie || !ctype_digit((string) $idCategorie)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Categorie invalide']);
    exit;
}

if (!is_numeric($xp) || (int) $xp < 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'XP invalide']);
    exit;
}

$xp = (int) $xp;

try {
    $stmtCat = $pdo->prepare('SELECT id_categorie FROM Categorie WHERE id_categorie = ?');
    $stmtCat->execute([(int) $idCategorie]);
    if (!$stmtCat->fetch()) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Categorie introuvable']);
        exit;
    }

    $pdo->beginTransaction();

    $stmt = $pdo->prepare(
        'INSERT INTO Cours (titre_cours, niveau, description_cours, id_categorie, xp_gagne)
         VALUES (?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        $titre,
        $niveau !== '' ? $niveau : null,
        $description !== '' ? $description : null,
        (int) $idCategorie,
        $xp,
    ]);

    $idCours = (int) $pdo->lastInsertId();

    if (is_array($lecons) && count($lecons) > 0) {
        $stmtLecon = $pdo->prepare(
            'INSERT INTO Lecon (id_cours, titre_lecon, contenu_lecon, ordre_lecon)
             VALUES (?, ?, ?, ?)'
        );
        $ordre = 1;
        foreach ($lecons as $lecon) {
            $titreLecon   = trim($lecon['titre_lecon'] ?? '');
            $contenuLecon = trim($lecon['contenu_lecon'] ?? '');
            if ($titreLecon === '' || $contenuLecon === '') {
                continue;
            }
            $ordreLecon = isset($lecon['ordre_lecon']) && ctype_digit((string) $lecon['ordre_lecon'])
                ? (int) $lecon['ordre_lecon']
                : $ordre;
            $stmtLecon->execute([$idCours, $titreLecon, $contenuLecon, $ordreLecon]);
            $ordre++;
        }
    }

    $pdo->commit();

    http_response_code(201);
    echo json_encode([
        'success'  => true,
        'message'  => 'Cours cree avec succes',
        'id_cours' => $idCours,
    ]);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}