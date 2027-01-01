<?php
require __DIR__ . '/formulaires.php';

const SUCCES = 'Votre message a été envoyé.';

verifier_envoi('last_contact', SUCCES);

$nom     = lire_ligne('name', 120);
$sujet   = lire_ligne('subject', 150);
$message = lire_texte('message', 5000);

if ($nom === '' || $sujet === '' || $message === '') {
    repondre(false, 'Veuillez remplir tous les champs.');
}

$email = lire_email();

envoyer('template_email.html', [
    'nom' => $nom,
    'email' => $email,
    'sujet' => $sujet,
    'message_contenu' => $message
], $sujet, $email, 'last_contact', SUCCES);
