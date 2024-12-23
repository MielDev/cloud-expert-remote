<?php
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $name = htmlspecialchars(trim($_POST['name']));
    $email = htmlspecialchars(trim($_POST['email']));
    $subject = htmlspecialchars(trim($_POST['subject']));
    $message = htmlspecialchars(trim($_POST['message']));

    if (!empty($name) && filter_var($email, FILTER_VALIDATE_EMAIL) && !empty($subject) && !empty($message)) {
        $to = "contacts@cloudexpertremote.com";
        
        // Chargez le template HTML
        $htmlContent = file_get_contents('template_email.html');
        
        // Remplacez les placeholders
        $htmlContent = str_replace(
            ['{nom}', '{email}', '{sujet}', '{message_contenu}'],
            [$name, $email, $subject, $message],
            $htmlContent
        );

        $headers = "From: $email\r\n";
        $headers .= "Reply-To: $email\r\n";
        $headers .= "MIME-Version: 1.0\r\n";
        $headers .= "Content-Type: text/html; charset=UTF-8\r\n";

        if (mail($to, $subject, $htmlContent, $headers)) {
            echo json_encode(["success" => true, "message" => "Message envoyé avec succès."]);
        } else {
            echo json_encode(["success" => false, "message" => "Une erreur est survenue. Veuillez réessayer."]);
        }
    } else {
        echo json_encode(["success" => false, "message" => "Veuillez remplir correctement tous les champs."]);
    }
} else {
    echo json_encode(["success" => false, "message" => "Méthode non autorisée."]);
}
?>