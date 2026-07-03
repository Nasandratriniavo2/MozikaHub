<?php
// config/session_handler.php

require_once __DIR__ . '/db.php';

class MySqlSessionHandler implements SessionHandlerInterface {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function open($savePath, $sessionName): bool {
        return true;
    }

    public function close(): bool {
        return true;
    }

    // Lire la session
    public function read($id): string {
        $stmt = $this->pdo->prepare("SELECT data FROM Sessions WHERE id = ?");
        $stmt->execute([$id]);
        if ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            return $row['data'];
        }
        return '';
    }

    // Écrire ou mettre à jour la session
    public function write($id, $data): bool {
        $access = time();
        // Insert de la session ou mise à jour si l'id existe déjà
        $sql = "INSERT INTO Sessions (id, data, access) VALUES (?, ?, ?) 
                ON DUPLICATE KEY UPDATE data = VALUES(data), access = VALUES(access)";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([$id, $data, $access]);
    }

    // Supprimer la session (Déconnexion)
    public function destroy($id): bool {
        $stmt = $this->pdo->prepare("DELETE FROM Sessions WHERE id = ?");
        return $stmt->execute([$id]);
    }

    // Nettoyer les sessions expirées
    public function gc($maxLifetime): int|false {
        $old = time() - $maxLifetime;
        $stmt = $this->pdo->prepare("DELETE FROM Sessions WHERE access < ?");
        if ($stmt->execute([$old])) {
            return $stmt->rowCount();
        }
        return false;
    }
}

// Activer le gestionnaire de session personnalisé
//$handler = new MySqlSessionHandler($pdo);
//session_set_save_handler($handler, true);