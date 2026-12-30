<?php
header('Content-Type: application/json');

$response = ['success' => false, 'message' => ''];

// ── Rate limiting (1 message / 60s par session) ───────────────────────────
session_start();
$now = time();
if (isset($_SESSION['last_contact']) && ($now - $_SESSION['last_contact']) < 60) {
    $response['message'] = "Veuillez patienter avant d'envoyer un nouveau message.";
    echo json_encode($response);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    $response['message'] = "Méthode non autorisée.";
    echo json_encode($response);
    exit;
}

// ── Anti-spam honeypot ────────────────────────────────────────────────────
if (!empty($_POST['website'])) {
    $response['success'] = true;
    $response['message'] = "Message envoyé avec succès.";
    echo json_encode($response);
    exit;
}

// ── Nettoyage & validation ────────────────────────────────────────────────
$name    = htmlspecialchars(trim($_POST['name']    ?? ''), ENT_QUOTES, 'UTF-8');
$email   = filter_var(trim($_POST['email'] ?? ''), FILTER_SANITIZE_EMAIL);
$subject = htmlspecialchars(trim($_POST['subject'] ?? ''), ENT_QUOTES, 'UTF-8');
$message = htmlspecialchars(trim($_POST['message'] ?? ''), ENT_QUOTES, 'UTF-8');

// Bloquer l'injection d'en-tête : supprimer les retours à la ligne du sujet
$subject = str_replace(["\r", "\n", "%0a", "%0d"], '', $subject);

if (empty($name) || empty($subject) || empty($message)) {
    $response['message'] = "Veuillez remplir tous les champs obligatoires.";
    echo json_encode($response);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $response['message'] = "L'adresse email est invalide.";
    echo json_encode($response);
    exit;
}

// ── Chargement du template ────────────────────────────────────────────────
$template_path = __DIR__ . '/template_email.html';
if (!file_exists($template_path)) {
    $response['message'] = "Le template est introuvable.";
    echo json_encode($response);
    exit;
}

$htmlContent = file_get_contents($template_path);

$htmlContent = str_replace(
    ['$nom', '$email', '$sujet', '$message_contenu'],
    [$name, $email, $subject, nl2br($message)],
    $htmlContent
);

// ── Envoi ─────────────────────────────────────────────────────────────────
$to = "contacts@cloudexpertremote.com";

$headers  = "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/html; charset=UTF-8\r\n";
$headers .= "From: Cloud Expert Remote <no-reply@cloudexpertremote.com>\r\n";
$headers .= "Reply-To: $name <$email>\r\n";
$headers .= "X-Mailer: PHP/" . phpversion() . "\r\n";

if (mail($to, $subject, $htmlContent, $headers)) {
    $_SESSION['last_contact'] = $now;
    $response['success'] = true;
    $response['message'] = "Message envoyé avec succès.";
} else {
    $response['message'] = "Erreur lors de l'envoi. Veuillez réessayer.";
}

echo json_encode($response);
exit;
?>
