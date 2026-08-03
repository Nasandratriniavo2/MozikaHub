<?php

/**
 * Fichier : config/session_handler.php
 * Role : Dire a PHP comment stocker les sessions dans la base de donnees
 * (table Sessions) au lieu de les stocker dans des fichiers sur le serveur.
 * Ce fichier definit seulement une classe, il n'est jamais appele directement
 * par le navigateur.
 */

require_once __DIR__ . '/db.php';

class MySqlSessionHandler implements SessionHandlerInterface
{
    private $pdo;

    public function __construct($pdo)
    {
        $this->pdo = $pdo;
    }

    // Ouvrir la session (rien de special a faire ici)
    public function open($savePath, $sessionName): bool
    {
        return true;
    }

    // Fermer la session (rien de special a faire ici)
    public function close(): bool
    {
        return true;
    }

    // Lire les donnees d'une session a partir de son identifiant
    public function read($id): string
    {
        $stmt = $this->pdo->prepare('SELECT data FROM Sessions WHERE id = ?');
        $stmt->execute([$id]);

        if ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            return (string) $row['data'];
        }

        return '';
    }

    // Ecrire ou mettre a jour les donnees d'une session
    public function write($id, $data): bool
    {
        // On essaie de retrouver l'utilisateur connecte, pour le lier a la session
        $id_utilisateur = null;
        if (isset($_SESSION['userId'])) {
            $id_utilisateur = $_SESSION['userId'];
        } elseif (preg_match('/userId\|i:(\d+);/', $data, $matches)) {
            $id_utilisateur = (int) $matches[1];
        }

        $sql = 'INSERT INTO Sessions (id, id_utilisateur, data) VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE
                id_utilisateur = VALUES(id_utilisateur),
                data = VALUES(data),
                dernier_acces = CURRENT_TIMESTAMP';

        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([$id, $id_utilisateur, $data]);
    }

    // Supprimer une session (utilise notamment lors de la deconnexion)
    public function destroy($id): bool
    {
        $stmt = $this->pdo->prepare('DELETE FROM Sessions WHERE id = ?');
        return $stmt->execute([$id]);
    }

    // Nettoyer les sessions trop vieilles (ramasse-miettes automatique de PHP)
    public function gc($maxLifetime): int|false
    {
        // Date en dessous de laquelle une session est consideree comme expiree
        $dateLimite = date('Y-m-d H:i:s', time() - $maxLifetime);

        $stmt = $this->pdo->prepare('DELETE FROM Sessions WHERE dernier_acces < ?');
        if ($stmt->execute([$dateLimite])) {
            return $stmt->rowCount();
        }

        return false;
    }
}
