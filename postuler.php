<?php
header('Content-Type: application/json');

$response = ['success' => false, 'message' => ''];

// ── Rate limiting basique (1 soumission / 60s par IP) ──────────────────────
session_start();
$now = time();
if (isset($_SESSION['last_apply']) && ($now - $_SESSION['last_apply']) < 60) {
    $response['message'] = "Veuillez patienter avant de soumettre à nouveau.";
    echo json_encode($response);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    $response['message'] = "Méthode non autorisée.";
    echo json_encode($response);
    exit;
}

// ── Anti-spam honeypot (champ caché dans le formulaire) ───────────────────
if (!empty($_POST['website'])) {
    // Bot détecté : on fait semblant d'accepter
    $response['success'] = true;
    $response['message'] = "Votre candidature a été envoyée avec succès !";
    echo json_encode($response);
    exit;
}

// ── Champs obligatoires ───────────────────────────────────────────────────
$required_fields = [
    'first_name', 'last_name', 'email',
    'birth_day', 'birth_month', 'birth_year',
    'language', 'langue_chat', 'experience', 'about'
];

foreach ($required_fields as $field) {
    if (!isset($_POST[$field]) || empty(trim($_POST[$field]))) {
        $response['message'] = "Le champ « $field » est manquant ou vide.";
        echo json_encode($response);
        exit;
    }
}

// ── Vérification de la case CGU côté serveur ─────────────────────────────
if (empty($_POST['terms'])) {
    $response['message'] = "Vous devez accepter les termes et conditions.";
    echo json_encode($response);
    exit;
}

// ── Nettoyage des données ─────────────────────────────────────────────────
$first_name  = htmlspecialchars(trim($_POST['first_name']),  ENT_QUOTES, 'UTF-8');
$last_name   = htmlspecialchars(trim($_POST['last_name']),   ENT_QUOTES, 'UTF-8');
$email       = filter_var(trim($_POST['email']), FILTER_SANITIZE_EMAIL);
$birth_day   = htmlspecialchars(trim($_POST['birth_day']),   ENT_QUOTES, 'UTF-8');
$birth_month = htmlspecialchars(trim($_POST['birth_month']), ENT_QUOTES, 'UTF-8');
$birth_year  = htmlspecialchars(trim($_POST['birth_year']),  ENT_QUOTES, 'UTF-8');
$phone       = htmlspecialchars(trim($_POST['phone'] ?? ''), ENT_QUOTES, 'UTF-8');
$language    = htmlspecialchars(trim($_POST['language']),    ENT_QUOTES, 'UTF-8');
$langue_chat = htmlspecialchars(trim($_POST['langue_chat']), ENT_QUOTES, 'UTF-8');
$experience  = htmlspecialchars(trim($_POST['experience']),  ENT_QUOTES, 'UTF-8');
$about       = htmlspecialchars(trim($_POST['about']),       ENT_QUOTES, 'UTF-8');

// ── Validation email ──────────────────────────────────────────────────────
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $response['message'] = "L'adresse email est invalide.";
    echo json_encode($response);
    exit;
}

// ── Chargement du template ────────────────────────────────────────────────
$template_path = __DIR__ . '/template_candidature.html';
if (!file_exists($template_path)) {
    $response['message'] = "Le template HTML est introuvable.";
    echo json_encode($response);
    exit;
}

$message = file_get_contents($template_path);

$message = str_replace(
    ['$first_name', '$last_name', '$email', '$birth_day',
     '$birth_month', '$birth_year', '$phone', '$language',
     '$langue_chat', '$experience', '$about'],
    [$first_name, $last_name, $email, $birth_day,
     $birth_month, $birth_year, $phone ?: 'Non renseigné', $language,
     $langue_chat, $experience, nl2br($about)],
    $message
);

// ── Envoi de l'email ──────────────────────────────────────────────────────
$to      = "contacts@cloudexpertremote.com";
$subject = "Nouvelle candidature – $first_name $last_name";

$headers  = "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/html; charset=UTF-8\r\n";
$headers .= "From: Cloud Expert Remote <no-reply@cloudexpertremote.com>\r\n";
$headers .= "Reply-To: $first_name $last_name <$email>\r\n";
$headers .= "X-Mailer: PHP/" . phpversion() . "\r\n";

if (mail($to, $subject, $message, $headers)) {
    $_SESSION['last_apply'] = $now;
    $response['success'] = true;
    $response['message'] = "Votre candidature a été envoyée avec succès !";
} else {
    $response['message'] = "Erreur lors de l'envoi. Veuillez réessayer.";
}

echo json_encode($response);
exit;
?>
