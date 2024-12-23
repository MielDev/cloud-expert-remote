<?php
header('Content-Type: application/json');

$response = [
    'success' => false,
    'message' => ''
];

// Si le formulaire est soumis
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // Vérification si les données POST existent
    $required_fields = [
        'first_name', 'last_name', 'email', 
        'birth_day', 'birth_month', 'birth_year', 
        'langue_chat', 'experience', 'about'
    ];

    // Vérifier si tous les champs requis sont présents
    foreach ($required_fields as $field) {
        if (!isset($_POST[$field]) || empty(trim($_POST[$field]))) {
            $response['message'] = "Le champ $field est manquant ou vide.";
            echo json_encode($response);
            exit;
        }
    }

    // Récupérer et nettoyer les données du formulaire
    $first_name = htmlspecialchars($_POST['first_name']);
    $last_name = htmlspecialchars($_POST['last_name']);
    $email = htmlspecialchars($_POST['email']);
    $birth_day = htmlspecialchars($_POST['birth_day']);
    $birth_month = htmlspecialchars($_POST['birth_month']);
    $birth_year = htmlspecialchars($_POST['birth_year']);
    $phone = isset($_POST['phone']) ? htmlspecialchars($_POST['phone']) : '';
    $language = htmlspecialchars($_POST['language']);
    $langue_chat = htmlspecialchars($_POST['langue_chat']);
    $experience = htmlspecialchars($_POST['experience']);
    $about = htmlspecialchars($_POST['about']);

    // Validation de l'email
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $response['message'] = "L'adresse email est invalide.";
        echo json_encode($response);
        exit;
    }

    // Chemin vers le template HTML
    $template_path = 'template_candidature.html';

    // Lire le contenu du template
    if (!file_exists($template_path)) {
        $response['message'] = "Le template HTML est introuvable.";
        echo json_encode($response);
        exit;
    }

    $message = file_get_contents($template_path);

    // Remplacer les placeholders par les valeurs du formulaire
    $message = str_replace([
        '$first_name', '$last_name', '$email', '$birth_day',
        '$birth_month', '$birth_year', '$phone', '$language',
        '$langue_chat', '$experience', '$about'
    ], [
        $first_name, $last_name, $email, $birth_day,
        $birth_month, $birth_year, $phone, $language,
        $langue_chat, $experience, $about
    ], $message);

    // Paramètres pour l'envoi d'email
    $to = "contacts@cloudexpertremote.com";
    $subject = "Nouvelle candidature de $first_name $last_name";

    // En-têtes pour un email HTML
    $headers = "MIME-Version: 1.0" . "\r\n";
    $headers .= "Content-type: text/html; charset=UTF-8" . "\r\n";
    $headers .= "From: no-reply@cloudexpertremote.com" . "\r\n";
    $headers .= "Reply-To: $email" . "\r\n";
    $headers .= "X-Mailer: PHP/" . phpversion();

    // Envoi du mail
    if (mail($to, $subject, $message, $headers)) {
        $response['success'] = true;
        $response['message'] = "Votre candidature a été envoyée avec succès !";
    } else {
        $response['message'] = "Erreur lors de l'envoi de votre candidature. Veuillez réessayer.";
    }
}

// Toujours renvoyer une réponse JSON
echo json_encode($response);
exit;
?>