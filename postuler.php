<?php
require __DIR__ . '/formulaires.php';

const SUCCES = 'Votre candidature a été envoyée.';
const AGE_MINIMUM = 18;
const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

verifier_envoi('last_apply', SUCCES);

$candidature = [
    'first_name'  => lire_ligne('first_name', 80),
    'last_name'   => lire_ligne('last_name', 80),
    'birth_day'   => lire_ligne('birth_day', 2),
    'birth_month' => lire_ligne('birth_month', 20),
    'birth_year'  => lire_ligne('birth_year', 4),
    'language'    => lire_ligne('language', 40),
    'langue_chat' => lire_ligne('langue_chat', 40),
    'experience'  => lire_ligne('experience', 10),
    'about'       => lire_texte('about', 3000)
];

if (in_array('', $candidature, true)) {
    repondre(false, 'Veuillez remplir tous les champs obligatoires.');
}

if (empty($_POST['terms'])) {
    repondre(false, 'Vous devez accepter les termes et conditions.');
}

$jour  = (int) $candidature['birth_day'];
$mois  = (int) array_search($candidature['birth_month'], MOIS, true) + 1;
$annee = (int) $candidature['birth_year'];

if (!in_array($candidature['birth_month'], MOIS, true) || $annee < 1900 || !checkdate($mois, $jour, $annee)) {
    repondre(false, 'La date de naissance est invalide.');
}

if (new DateTimeImmutable("$annee-$mois-$jour") > new DateTimeImmutable('today -' . AGE_MINIMUM . ' years')) {
    repondre(false, 'Il faut avoir au moins ' . AGE_MINIMUM . ' ans pour postuler.');
}

$candidature['email'] = lire_email();
$candidature['phone'] = lire_ligne('phone', 40) ?: 'Non renseigné';

envoyer(
    'template_candidature.html',
    $candidature,
    "Nouvelle candidature – {$candidature['first_name']} {$candidature['last_name']}",
    $candidature['email'],
    'last_apply',
    SUCCES
);
