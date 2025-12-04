<?php
require_once "db.php";

$pdo = getPDO();
$data = get_json_body();

// ------------------------------
// VALIDATIE: TOKEN EN WACHTWOORD
// ------------------------------
if (!isset($data["token"]) || empty($data["token"])) {
    json_response([
        "success" => false,
        "error" => "Geen token opgegeven."
    ], 400);
}

if (!isset($data["password"]) || strlen($data["password"]) < 6) {
    json_response([
        "success" => false,
        "error" => "Wachtwoord moet minimaal 6 tekens zijn."
    ], 400);
}

$token = $data["token"];
$password = $data["password"];

// ------------------------------
// 1) INVITE OPHALEN
// ------------------------------
$stmt = $pdo->prepare("
    SELECT * FROM invitations 
    WHERE token = :token 
    LIMIT 1
");
$stmt->execute([":token" => $token]);
$invite = $stmt->fetch();

if (!$invite) {
    json_response([
        "success" => false,
        "error" => "Ongeldige uitnodiging."
    ], 404);
}

// Invite al gebruikt?
if ($invite["used"] == 1) {
    json_response([
        "success" => false,
        "error" => "Deze uitnodiging is al gebruikt."
    ], 403);
}

// Invite verlopen?
if ($invite["expires_at"] && strtotime($invite["expires_at"]) < time()) {
    json_response([
        "success" => false,
        "error" => "Deze uitnodiging is verlopen."
    ], 403);
}

// ------------------------------
// 2) GEBRUIKER TOEVOEGEN
// ------------------------------
$passwordHash = password_hash($password, PASSWORD_DEFAULT);

$stmt = $pdo->prepare("
    INSERT INTO users (company_id, name, email, role, password_hash, status)
    VALUES (:company_id, :name, :email, :role, :password_hash, 'active')
");

$stmt->execute([
    ":company_id" => $invite["company_id"],
    ":name"       => $invite["email"],   // invite bevat geen naam, dus email als naam
    ":email"      => $invite["email"],
    ":role"       => $invite["role"],
    ":password_hash" => $passwordHash
]);

$newUserId = $pdo->lastInsertId();

// ------------------------------
// 3) INVITE MARKEREN ALS GEBRUIKT
// ------------------------------
$pdo->prepare("UPDATE invitations SET used = 1, used_at = NOW() WHERE id = :id")
    ->execute([":id" => $invite["id"]]);

// ------------------------------
// 4) SUCCES
// ------------------------------
json_response([
    "success" => true,
    "message" => "Account succesvol aangemaakt.",
    "user_id" => $newUserId
]);
?>
