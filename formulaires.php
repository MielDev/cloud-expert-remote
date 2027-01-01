<?php
// Outils communs à postuler.php et sendMail.php. N'affiche rien s'il est ouvert directement.

const DESTINATAIRE = 'contacts@cloudexpertremote.com';
const DELAI_ENTRE_ENVOIS = 60; // secondes

function repondre(bool $success, string $message): never
{
    header('Content-Type: application/json; charset=UTF-8');
    echo json_encode(['success' => $success, 'message' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

/** Refuse les robots et les envois trop rapprochés. */
function verifier_envoi(string $cle, string $succes): void
{
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        repondre(false, 'Méthode non autorisée.');
    }

    session_start();
    if (time() - ($_SESSION[$cle] ?? 0) < DELAI_ENTRE_ENVOIS) {
        repondre(false, 'Vous venez déjà d\'envoyer un message. Patientez une minute.');
    }

    // Champ caché, invisible pour une personne : on fait semblant d'accepter.
    if (!empty($_POST['website'])) {
        repondre(true, $succes);
    }
}

/** Texte d'une ligne : aucun retour à la ligne, qui permettrait d'ajouter des en-têtes à l'e-mail. */
function lire_ligne(string $champ, int $max): string
{
    $valeur = $_POST[$champ] ?? '';
    $valeur = is_string($valeur) ? preg_replace('/[\p{C}\s]+/u', ' ', mb_scrub($valeur)) : '';
    return mb_substr(trim((string) $valeur), 0, $max);
}

function lire_texte(string $champ, int $max): string
{
    $valeur = $_POST[$champ] ?? '';
    return is_string($valeur) ? mb_substr(trim(mb_scrub($valeur)), 0, $max) : '';
}

function lire_email(): string
{
    $email = lire_ligne('email', 190);
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        repondre(false, 'L\'adresse e-mail est invalide.');
    }
    return $email;
}

/** Remplit le modèle avec des valeurs échappées, puis envoie l'e-mail. */
function envoyer(string $modele, array $valeurs, string $sujet, string $email, string $cle, string $succes): never
{
    $html = file_get_contents(__DIR__ . '/' . $modele);
    if ($html === false) {
        repondre(false, 'L\'envoi a échoué. Réessayez plus tard.');
    }

    $remplacements = [];
    foreach ($valeurs as $nom => $valeur) {
        $remplacements['$' . $nom] = nl2br(htmlspecialchars((string) $valeur, ENT_QUOTES, 'UTF-8'));
    }

    $headers = implode("\r\n", [
        'MIME-Version: 1.0',
        'Content-Type: text/html; charset=UTF-8',
        'From: Cloud Expert Remote <no-reply@cloudexpertremote.com>',
        "Reply-To: $email"
    ]);

    // strtr remplace tout en une fois : une réponse qui contient « $email » reste telle quelle.
    if (!mail(DESTINATAIRE, mb_encode_mimeheader($sujet, 'UTF-8'), strtr($html, $remplacements), $headers)) {
        repondre(false, 'L\'envoi a échoué. Réessayez, ou écrivez-nous à ' . DESTINATAIRE . '.');
    }

    $_SESSION[$cle] = time();
    repondre(true, $succes);
}
