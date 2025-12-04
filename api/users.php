<?php
require_once "db.php";

$pdo = getPDO();
$method = $_SERVER["REQUEST_METHOD"];

// Zorg dat PUT & DELETE JSON kunnen lezen
parse_str($_SERVER['QUERY_STRING'] ?? '', $query);

// ---------------------------------------------------
// GET → DRIE MODES
// 1) Developer:  users.php?all=true
// 2) Employer:   users.php?company_id=ID
// 3) Employee:   users.php?id=ID
// ---------------------------------------------------
if ($method === "GET") {

    // MODE 1 → Developer vraagt ALLE gebruikers op
    if (isset($_GET["all"]) && $_GET["all"] == "true") {
        $stmt = $pdo->query("
            SELECT id, company_id, name, email, role, status, created_at
            FROM users
            ORDER BY id DESC
        ");
        json_response($stmt->fetchAll());
    }

    // MODE 2 → Employer vraagt ALLE gebruikers binnen company op
    if (isset($_GET["company_id"])) {
        $cid = intval($_GET["company_id"]);
        $stmt = $pdo->prepare("
            SELECT id, name, email, role, status
            FROM users
            WHERE company_id = ?
            ORDER BY id DESC
        ");
        $stmt->execute([$cid]);
        json_response($stmt->fetchAll());
    }

    // MODE 3 → Employee vraagt EIGEN gegevens op
    if (isset($_GET["id"])) {
        $id = intval($_GET["id"]);
        $stmt = $pdo->prepare("
            SELECT id, company_id, name, email, role, status, created_at
            FROM users
            WHERE id = ?
            LIMIT 1
        ");
        $stmt->execute([$id]);
        json_response($stmt->fetch());
    }

    json_response(["error" => "Ongeldige GET parameters."], 400);
}


// ---------------------------------------------------
// POST → User aanmaken (developer of employer)
// ---------------------------------------------------
if ($method === "POST") {

    $data = get_json_body();

    // Vereiste velden
    if (empty($data["company_id"]) || empty($data["email"]) || empty($data["role"])) {
        json_response(["error" => "company_id, email en role zijn verplicht."], 400);
    }

    // Email moet uniek zijn
    $exists = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $exists->execute([$data["email"]]);
    if ($exists->fetch()) {
        json_response(["error" => "Email bestaat al."], 409);
    }

    $name = $data["name"] ?? $data["email"];
    $password = $data["password"] ?? bin2hex(random_bytes(4));

    $stmt = $pdo->prepare("
        INSERT INTO users (company_id, name, email, role, password_hash, status)
        VALUES (:cid, :name, :email, :role, :pass, 'active')
    ");

    $stmt->execute([
        ":cid" => $data["company_id"],
        ":name" => $name,
        ":email" => $data["email"],
        ":role" => $data["role"],
        ":pass" => password_hash($password, PASSWORD_DEFAULT)
    ]);

    json_response([
        "success" => true,
        "user_id" => $pdo->lastInsertId(),
        "generated_password" => $password
    ]);
}


// ---------------------------------------------------
// PUT → User wijzigen (naam, email, role, status)
// ---------------------------------------------------
if ($method === "PUT") {

    $data = get_json_body();

    if (empty($data["id"])) {
        json_response(["error" => "id ontbreekt."], 400);
    }

    $id = intval($data["id"]);

    // Email uniek houden
    if (!empty($data["email"])) {
        $check = $pdo->prepare("SELECT id FROM users WHERE email = ? AND id != ?");
        $check->execute([$data["email"], $id]);

        if ($check->fetch()) {
            json_response(["error" => "Email bestaat al bij andere gebruiker."], 409);
        }
    }

    // Bouw dynamische query
    $fields = [];
    $params = [":id" => $id];

    if (!empty($data["name"])) {
        $fields[] = "name = :name";
        $params[":name"] = $data["name"];
    }

    if (!empty($data["email"])) {
        $fields[] = "email = :email";
        $params[":email"] = $data["email"];
    }

    if (!empty($data["role"])) {
        $fields[] = "role = :role";
        $params[":role"] = $data["role"];
    }

    if (!empty($data["status"])) {
        $fields[] = "status = :status";
        $params[":status"] = $data["status"];
    }

    if (empty($fields)) {
        json_response(["error" => "Geen velden om bij te werken."], 400);
    }

    $sql = "UPDATE users SET " . implode(", ", $fields) . " WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    json_response(["success" => true, "updated_fields" => $fields]);
}


// ---------------------------------------------------
// DELETE → User verwijderen
// ---------------------------------------------------
if ($method === "DELETE") {

    $id = $_GET["id"] ?? null;

    if (!$id) {
        json_response(["error" => "id ontbreekt."], 400);
    }

    $stmt = $pdo->prepare("DELETE FROM users WHERE id = ?");
    $stmt->execute([$id]);

    json_response(["success" => true, "deleted_id" => $id]);
}


// ---------------------------------------------------
// Onbekende method
// ---------------------------------------------------
json_response(["error" => "Ongeldige request-methode."], 405);
?>
