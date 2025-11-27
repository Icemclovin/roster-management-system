<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/db.php';

$pdo = getPDO();
$action = $_GET['action'] ?? 'list';

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        if ($action === 'recent') {
            $stmt = $pdo->prepare('SELECT id, name, admin, email, employees, created_at, status FROM companies ORDER BY datetime(created_at) DESC LIMIT 5');
            $stmt->execute();
            $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode(['data' => $rows]);
            exit;
        }

        // default: list all
        $stmt = $pdo->prepare('SELECT id, name, admin, email, employees, created_at, status FROM companies ORDER BY name');
        $stmt->execute();
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(['data' => $rows]);
        exit;
    }

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        // create new company
        $body = get_json_body();
        $name = $body['name'] ?? null;
        if (!$name) {
            http_response_code(400);
            echo json_encode(['error' => 'Name is required']);
            exit;
        }

        $admin = $body['admin'] ?? null;
        $email = $body['email'] ?? null;
        $employees = isset($body['employees']) ? (int)$body['employees'] : 0;

        $stmt = $pdo->prepare('INSERT INTO companies (name, admin, email, employees, created_at, status) VALUES (:name, :admin, :email, :employees, datetime("now"), :status)');
        $stmt->execute([
            ':name' => $name,
            ':admin' => $admin,
            ':email' => $email,
            ':employees' => $employees,
            ':status' => 'active'
        ]);

        $id = $pdo->lastInsertId();
        $stmt = $pdo->prepare('SELECT id, name, admin, email, employees, created_at, status FROM companies WHERE id = :id');
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        http_response_code(201);
        echo json_encode(['data' => $row]);
        exit;
    }

    // Method not allowed
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Server error', 'message' => $e->getMessage()]);
}

?>
