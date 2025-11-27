<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/db.php';

$pdo = getPDO();

try {
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $body = get_json_body();
        $email = $body['email'] ?? null;
        $password = $body['password'] ?? null;

        if (!$email || !$password) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Email and password are required']);
            exit;
        }

        // Find user by email
        $stmt = $pdo->prepare('SELECT id, name, email, role, password FROM users WHERE email = :email');
        $stmt->execute([':email' => $email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user) {
            http_response_code(401);
            echo json_encode(['success' => false, 'error' => 'Invalid email or password']);
            exit;
        }

        // Verify password
        if (!password_verify($password, $user['password'])) {
            http_response_code(401);
            echo json_encode(['success' => false, 'error' => 'Invalid email or password']);
            exit;
        }

        // Login successful - determine redirect role
        $redirectRole = $user['role'];
        if ($redirectRole === 'Admin') {
            $redirectRole = 'Developer';
        } elseif (!in_array($redirectRole, ['Developer', 'Employer', 'Employee'])) {
            $redirectRole = 'Employee';
        }

        http_response_code(200);
        echo json_encode([
            'success' => true,
            'message' => 'Login successful',
            'user' => [
                'id' => $user['id'],
                'name' => $user['name'],
                'email' => $user['email'],
                'role' => $user['role']
            ],
            'redirect' => $redirectRole === 'Developer' ? 'developer-dashboard.html' : ($redirectRole === 'Employer' ? 'employer-dashboard.html' : 'employee-dashboard.html')
        ]);
        exit;
    }

    // Method not allowed
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Server error', 'message' => $e->getMessage()]);
}

?>
