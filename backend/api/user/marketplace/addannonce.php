<?php

/**
 * API : api/user/addannonce.php
 * Role : Permettre a un utilisateur connecte de publier une nouvelle annonce
 * de vente, avec une photo de l'instrument.
 * Methode HTTP attendue : POST (envoi en multipart/form-data, a cause de l'image)
 * Donnees a envoyer :
 *   - titre, description, prix, idCategorie : les informations de l'annonce
 *   - image : le fichier photo de l'instrument (optionnel)
 * Donnees renvoyees :
 *   - success : true si l'annonce a bien ete creee
 */

require_once __DIR__ . '/../../../config/cors.php';

// Cette API ne repond qu'aux requetes POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

// Il faut etre connecte pour publier une annonce
if (empty($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Non connecte']);
    exit;
}

$titre       = $_POST['titre']       ?? '';
$description = $_POST['description'] ?? '';
$prix        = $_POST['prix']        ?? '';
$idCategorie = $_POST['idCategorie'] ?? '';
$idVendeur   = $_SESSION['userId'];

// On verifie que tous les champs obligatoires sont remplis
if (!$titre || !$description || !$prix || !$idCategorie) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Tous les champs sont requis']);
    exit;
}

// On verifie que le prix envoye est bien un nombre valide
if (!is_numeric($prix) || $prix < 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Le prix doit etre un nombre positif']);
    exit;
}

// Gestion de la photo envoyee avec l'annonce
$image = null;
if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
    // On n'accepte que des images, pour eviter qu'un fichier dangereux soit envoye sur le serveur
    $extensionsAutorisees = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    $ext = strtolower(pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION));

    if (!in_array($ext, $extensionsAutorisees, true)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Format d\'image non autorise']);
        exit;
    }

    $uploadDir = __DIR__ . '/../../../uploads/';

    // On cree le dossier d'upload s'il n'existe pas encore
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }

    // On genere un nom de fichier unique pour eviter d'ecraser une image existante
    $uniqueName = 'image-' . time() . '-' . random_int(100000000, 999999999) . '.' . $ext;
    $destination = $uploadDir . $uniqueName;

    if (move_uploaded_file($_FILES['image']['tmp_name'], $destination)) {
        $image = $uniqueName;
    }
}

try {
    $sql = 'INSERT INTO Annonce (id_vendeur, id_categorie, titre, description, image, prix) VALUES (?, ?, ?, ?, ?, ?)';
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$idVendeur, $idCategorie, $titre, $description, $image, $prix]);

    http_response_code(201);
    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur serveur : ' . $e->getMessage()]);
}
