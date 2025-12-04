<?php
require_once "db.php";

$pdo = getPDO();
$method = $_SERVER["REQUEST_METHOD"];

// ================================
// GET → 2 modes
// 1) all companies (developer)
// 2) single company (employer)
// ================================
if ($method === "GET") {

    // 1) Developer → alle bedrijven
    if (isset($_GET["all"]) || !isset($_GET["id"])) {

        $stmt = $pdo->query("
            SELECT 
                c.*,
                (SELECT COUNT(*) FROM users u WHERE u.company_id = c.id) AS employees_count
            FROM companies c
            ORDER BY c.id DESC
        ");

        json_response($stmt->fetchAll());
    }

    // 2) Employer → specifiek bedrijf opvragen
    if (isset($_GET["id"])) {

        $stmt = $pdo->prepare("
            SELECT 
                c.*,
                (SELECT COUNT(*) FROM users u WHERE u.company_id = c.id) AS employees_count
            FROM companies c
            WHERE id = :id
            LIMIT 1
        ");

        $stmt->execute([":id" => intval($_GET["id"])]);
        json_response($stmt->fetch());
    }

    json_response(["error" => "Ongeldige GET request."], 400);
}



// ================================
// POST → nieuw bedrijf toevoegen
// ================================
if ($method === "POST") {

    $data = get_json_body();

    if (empty($data["name"])) {
        json_response(["error" => "Bedrijfsnaam is verplicht."], 400);
    }

    $stmt = $pdo->prepare("
        INSERT INTO companies (name, admin_name, admin_email, status)
        VALUES (:name, :admin_name, :admin_email, 'active')
    ");

    $stmt->execute([
        ":name"        => $data["name"],
        ":admin_name"  => $data["admin_name"] ?? "",
        ":admin_email" => $data["admin_email"] ?? ""
    ]);

    $newId = $pdo->lastInsertId();

    json_response([
        "success" => true,
        "company_id" => $newId
    ]);
}



// ================================
// PUT → bedrijf bijwerken
// ================================
if ($method === "PUT") {
    $data = get_json_body();

    if (empty($data["id"])) {
        json_response(["error" => "id verplicht."], 400);
    }

    $stmt = $pdo->prepare("
        UPDATE companies
        SET name = :name,
            admin_name = :admin_name,
            admin_email = :admin_email
        WHERE id = :id
    ");

    $stmt->execute([
        ":id" => $data["id"],
        ":name" => $data["name"],
        ":admin_name" => $data["admin_name"],
        ":admin_email" => $data["admin_email"]
    ]);

    json_response(["success" => true]);
}



// ================================
// DELETE → bedrijf verwijderen
// ================================
if ($method === "DELETE") {

    if (!isset($_GET["id"])) {
        json_response(["error" => "id ontbreekt."], 400);
    }

    $id = intval($_GET["id"]);

    // Verwijderen van bedrijf + users hoort afhankelijk van jouw logica te zijn
    // Voor nu: EERST users verwijderen
    $pdo->prepare("DELETE FROM users WHERE company_id = ?")->execute([$id]);

    // Daarna company
    $pdo->prepare("DELETE FROM companies WHERE id = ?")->execute([$id]);

    json_response(["success" => true]);
}



// ================================
// fallback
// ================================
json_response(["error" => "Ongeldige request-methode."], 405);
?>
