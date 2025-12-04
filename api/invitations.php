<?php
require_once "db.php";

$pdo = getPDO();

// GET → invite info ophalen
if ($_SERVER["REQUEST_METHOD"] === "GET") {

    // Token verplicht
    if (!isset($_GET["token"])) {
        json_response([
            "success" => false,
            "error" => "Geen token opgegeven."
        ], 400);
    }

    $token = $_GET["token"];

    // Invite ophalen
    $stmt = $pdo->prepare("SELECT * FROM invitations WHERE token = :token LIMIT 1");
    $stmt->execute([":token" => $token]);
    $invite = $stmt->fetch();

    if (!$invite) {
        json_response([
            "success" => false,
            "error" => "Ongeldige uitnodiging."
        ], 404);
    }

    // Check: reeds gebruikt?
    if ($invite["used"] == 1) {
        json_response([
            "success" => false,
            "error" => "Deze uitnodiging is al gebruikt."
        ], 403);
    }

    // Check: verlopen?
    if ($invite["expires_at"] && strtotime($invite["expires_at"]) < time()) {
        json_response([
            "success" => false,
            "error" => "Deze uitnodiging is verlopen."
        ], 403);
    }

    // Alles ok → stuur data terug
    json_response([
        "success" => true,
        "email" => $invite["email"],
        "role" => $invite["role"],
        "company_id" => $invite["company_id"],
        "name" => "", // optioneel (kan later toegevoegd worden)
    ]);
}

// Als geen GET:
json_response([
    "success" => false,
    "error" => "Ongeldige request-methode."
], 405);
