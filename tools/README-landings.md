# Mettre à jour les pages « Acheter à Koh Samui »

Les prix, surfaces et statuts sont écrits dans le HTML des 10 pages (FR + EN).
Après un changement (prix, bien vendu, nouveau bien, programme lancé) :

1. Modifier le bien concerné dans `CATALOG` (en haut de `tools/gen-landings.mjs`), ou me demander de le faire.
2. Depuis la racine du dépôt :  `node tools/gen-landings.mjs`
   (Node.js requis. Pour un NOUVEAU bien avec une nouvelle photo : `npm i sharp` d'abord.)
3. Vérifier le message « Sanity : catalogue cohérent » (sinon, il liste les écarts).
4. Publier : `git add -A public tools`, `git commit`, `git push origin HEAD:main` (Netlify publie tout seul).
