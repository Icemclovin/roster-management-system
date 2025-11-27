<?php
// Simple PDO wrapper for SQLite (and optional MySQL later)
function get_db_path() {
    return __DIR__ . '/../data/db.sqlite';
}

function getPDO() {
    static $pdo = null;
    if ($pdo) return $pdo;

    $dbFile = get_db_path();
    $dir = dirname($dbFile);
    if (!is_dir($dir)) {
        mkdir($dir, 0755, true);
    }

    $dsn = 'sqlite:' . $dbFile;
    try {
        $pdo = new PDO($dsn);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->exec('PRAGMA foreign_keys = ON;');
        init_schema($pdo);
        return $pdo;
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'DB connection failed', 'message' => $e->getMessage()]);
        exit;
    }
}

function init_schema(PDO $pdo) {
    // Create companies table
    $pdo->exec("CREATE TABLE IF NOT EXISTS companies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        admin TEXT,
        email TEXT,
        employees INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now')),
        status TEXT DEFAULT 'active'
    );");

    // Create users table (basic)
    $pdo->exec("CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        company_id INTEGER,
        name TEXT,
        email TEXT UNIQUE,
        role TEXT,
        password TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY(company_id) REFERENCES companies(id) ON DELETE SET NULL
    );");
    
    // Migratie: voeg password column toe als deze nog niet bestaat
    try {
        $pdo->query("ALTER TABLE users ADD COLUMN password TEXT;");
    } catch (Exception $e) {
        // Column bestaat al, ignore
    }

    // Create invitations table
    $pdo->exec("CREATE TABLE IF NOT EXISTS invitations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        token TEXT UNIQUE NOT NULL,
        email TEXT NOT NULL,
        name TEXT,
        role TEXT DEFAULT 'Employee',
        company_id INTEGER,
        used BOOLEAN DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now')),
        used_at TEXT,
        FOREIGN KEY(company_id) REFERENCES companies(id) ON DELETE SET NULL
    );");
}

// helper to read JSON body
function get_json_body() {
    $raw = file_get_contents('php://input');
    return json_decode($raw, true) ?? [];
}

?>
