# Narwal

Pilotez vos aspirateurs-laveurs robots Narwal depuis Gladys, via le cloud Narwal.

## Installation

Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes, cherchez **Narwal** et cliquez sur **Installer**.

## Configuration

Renseignez l'e-mail et le mot de passe de votre compte de l'application Narwal et l'adresse HTTPS de l'API du cloud Narwal, puis utilisez **Tester la connexion**. Les robots du compte sont publiés comme appareils : ajoutez-les depuis l'onglet de découverte.

## Appareils

Chaque robot a quatre fonctionnalités : batterie (%), état (en attente, nettoyage, pause, retour à la base, sur la base, erreur), nettoyage (1 démarrer / 0 pause) et retour à la base. Les robots sont rafraîchis chaque minute.

## Scènes et tableaux de bord

Déclencheurs : **Nettoyage terminé** et **Erreur du robot** (avec le texte de l'erreur). Actions : **Démarrer le nettoyage**, **Retour à la base**, **Localiser le robot**, chacune renvoyant `done`. Widget **Robot Narwal** : batterie en direct, état et boutons Démarrer / Base / Localiser pour le robot choisi dans ses réglages.

## Limites

Seul le cloud est utilisé : Narwal ne publie pas d'API publique et le contrôle local n'est pas implémenté. L'adresse du cloud est donc un réglage, et les échanges doivent être vérifiés face au vrai service. L'intégration fonctionne dans le monde entier.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-narwal/issues).
