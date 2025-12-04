<?php
require_once "db.php";

$pdo = getPDO();
$data = get_json_body();

// ----------------------------------------------
// VALIDATIE
// ----------------------------------------------
if (!isset($data["email"]) || !isset($data["password"])) {
    json_response([
        "success" => false,
        "error" => "Email en wachtwoord zijn verplicht."
    ], 400);
}

$email = trim($data["email"]);
$password = trim($data["password"]);

// ----------------------------------------------
// 1) USER OPHALEN
// ----------------------------------------------
$stmt = $pdo->prepare("
    SELECT id, company_id, name, email, role, password_hash, status
    FROM users
    WHERE email = :email
    LIMIT 1
");

$stmt->execute([":email" => $email]);
$user = $stmt->fetch();

if (!$user) {
    json_response([
        "success" => false,
        "error" => "Onjuiste email of wachtwoord."
    ], 401);
}

// ----------------------------------------------
// 2) ACTIEF ACCOUNT?
// ----------------------------------------------
if ($user["status"] !== "active") {
    json_response([
        "success" => false,
        "error" => "Account is niet actief."
    ], 403);
}

// ----------------------------------------------
// 3) PASSWORD CHECK
// ----------------------------------------------
if (!password_verify($password, $user["password_hash"])) {
    json_response([
        "success" => false,
        "error" => "Onjuiste email of wachtwoord."
    ], 401);
}

// ----------------------------------------------
// 4) SUCCES → USER OBJECT TERUGSTUREN
// (Nooit password_hash meesturen)
// ----------------------------------------------
json_response([
    "success" => true,
    "user" => [
        "id"         => $user["id"],
        "name"       => $user["name"],
        "email"      => $user["email"],
        "role"       => $user["role"],
        "company_id" => $user["company_id"]
    ]
]);
