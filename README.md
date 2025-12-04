# Roster Management (lokale test)

Deze repository bevat een eenvoudige roster-management demo (PHP + SQLite). Dit README legt uit hoe je lokaal kunt testen, hoe uitnodigingen worden aangemaakt en waar je ze kunt bekijken.

**Belangrijkste bestanden**
- `api/send-invite.php` - API endpoint om uitnodigingen te maken (POST: `email`, `name`, `role`, `company_id`).
- `debug-list-invitations.php` - Simpel script dat alle records uit de `invitations` tabel toont.
- `data/emails/` - Map waarin e-mail "logs" worden weggeschreven (tekstbestanden met de uitnodigingslink).
- `api/db.php` - PDO wrapper en schema-initialisatie; DB-bestand is `data/db.sqlite`.
 
**Lokale server starten**
Open PowerShell in de projectroot (waar dit bestand staat) en run:

```powershell
cd "C:\Users\Gebruiker\Downloads\roster-management-system-main\roster-management-system-main"
php -S localhost:8000
```

- Open daarna de webpagina's in je browser op `http://localhost:8000/`.
- Veelgebruikte pagina's: `register.html`, `login.html`, `employer-dashboard.html`, `employee-dashboard.html`.

**Uitnodiging versturen (via API)**
Je kunt uitnodigingen via de UI versturen als die aanwezig is, of rechtstreeks naar het API-endpoint posten.

Voorbeeld PowerShell (Invoke-RestMethod):

```powershell
$body = @{ email = "test@example.com"; name = "Test Gebruiker"; role = "Employee"; company_id = 1 } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "http://localhost:8000/api/send-invite.php" -Body $body -ContentType "application/json"
```

Of met `curl`:

```powershell
curl -X POST "http://localhost:8000/api/send-invite.php" -H "Content-Type: application/json" -d '{"email":"test@example.com","name":"Test Gebruiker","role":"Employee","company_id":1}'
```

Response bevat o.a. de registratie-link (voorbeeld):

```
http://localhost:8000/register.html?token=<token>
```

**Uitnodiging bekijken (e-mail log)**
- De API schrijft een tekstbestand met de e-mailinhoud naar `data/emails/` (bestandsnaam start met datum en het e-mailadres).
- Open dat bestand in je editor of met Notepad om de registratie-link en inhoud te lezen.

Voorbeeld (PowerShell):

```powershell
notepad "C:\Users\Gebruiker\Downloads\roster-management-system-main\roster-management-system-main\data\emails\2025-11-25_23-38-10_taha_alatrash26_gmail_com.txt"
```

**Uitnodigingen bekijken via database**
- Open in de browser: `http://localhost:8000/debug-list-invitations.php` — het script toont alle uitnodigingen uit de `invitations` tabel met tokens en status.
- DB-bestand: `data/db.sqlite` (SQLite). Je kunt ook een SQLite viewer gebruiken om het bestand te openen.

**Extra tips**
- Tokens verlopen niet automatisch in deze demo; `send-invite.php` vermeldt dat links 7 dagen geldig zijn, maar de code controleert dat niet automatisch bij registratie.
- Als je de echte e-mail wilt testen, pas `api/send-invite.php` aan om een echte SMTP-server of een tool zoals MailHog te gebruiken.

Als je wilt, kan ik nu:
- Een test-uitnodiging aanmaken en het gegenereerde e-mailbestand tonen, of
- De instructies aanpassen (meer technische details, of Engels vertaling).

---
Made for local testing — quick start guide.
