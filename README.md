# Flair Nest

**FR** · [English below](#english)

Flair Nest t'aide à chercher un logement en location en France. Tu donnes tes critères, tu copies un texte dans ton IA, elle cherche les annonces et remplit ton tableau. Sans compte, sans pub, sans traceur : tes réponses restent dans ton navigateur.

**Le but principal : tu peux le modifier comme tu veux avec ton IA.** Ouvre le dossier de Flair Nest avec une IA comme Claude et dis-lui ce que tu veux changer, ajouter ou retirer. Garde une copie du dossier avant : c'est ton retour en arrière.

Ce qu'il sait faire au départ :
- Te poser 5 questions : la ville, les quartiers, le budget, la taille, meublé ou vide
- Chercher dans 1 à 3 villes à la fois, avec les quartiers de chacune, et dans un seul tableau
- Chercher un logement entier ou une chambre en colocation
- Te laisser affiner si tu veux : endroits à éviter, qui emménage, frais à l'entrée, cuisine, étage, énergie, refus, envies, ancienneté et photos des annonces, filtre à toi
- Préparer un seul texte à copier pour la recherche, avec tes réponses dedans : ton IA avance en 5 étapes et tu réponds « ok » après chacune
- Ajouter à ce texte des repères chiffrés sur ta ville (loyers, encadrement, DPE, vie quotidienne)
- Faire créer ton tableau, lancer la recherche et programmer un passage chaque matin, si ton IA sait le faire
- T'aider pour les visites, sans IA : modèle Word de dossier, message à l'annonceur, liste à cocher, signes d'arnaque, points avant de signer
- Te donner deux textes à copier pour l'IA : quand on te demande de l'argent ou un document, et quand ton dossier est refusé
- Sauvegarder ta recherche dans un fichier et la rouvrir ailleurs

La page n'affiche et ne copie aucune annonce : c'est ton IA qui fait la recherche, sur ton compte. Il faut une IA capable d'ouvrir des sites et de modifier un tableau. Testé avec Claude, forfait Pro.

Interface en français ou en anglais. Les textes à copier et le message à l'annonceur sont en français, comme les annonces.

## Installer

1. Clique sur le bouton vert « Code », puis « Download ZIP ».
2. Clic droit sur le zip, « Extraire tout ».
3. Double-clique sur `index.html`. La page s'ouvre dans ton navigateur.

## Sources

- Quartiers : Insee (Iris 2015, complété avec 2026), découpage officiel de Marseille et Wikipédia pour les noms courants de dix villes
- Communes : Insee, Code officiel géographique 2026, classées par population avec geo.api.gouv.fr
- Codes postaux et anciennes communes : geo.api.gouv.fr (décembre 2026)
- Police : Figtree, licence SIL Open Font (`polices/OFL.txt`)

Repères des villes (`js/reperes`) :
- Loyers : estimations ANIL, à partir des données du Groupe SeLoger et de leboncoin (2025)
- Zone tendue : ministère du Logement (décret du 22/12/2025)
- Loyers payés : observatoires locaux des loyers (2024 ou 2025)
- DPE : Ademe (données au 23/12/2026)
- Frais d'agence et préavis : Service Public (2026)
- Zone APL : ministère du Logement
- Fibre : Arcep (3e trimestre 2026)
- Équipements 2025, trajets et logements 2023 : Insee
- Délinquance enregistrée 2025 : SSMSI, ministère de l'Intérieur

La licence MIT couvre le code, pas ces données : elles restent sous Licence Ouverte.

---

<a id="english"></a>
**EN**

Flair Nest helps you look for a home to rent in France. You give your criteria, copy a text into your AI, and it searches the listings and fills in your spreadsheet. No account, no ads, no trackers: your answers stay in your browser.

**The main point: you can change it however you like with your AI.** Open the Flair Nest folder with an AI such as Claude and tell it what you want to change, add or remove. Keep a copy of the folder first, so you can go back.

What it does out of the box:
- Ask you 5 questions: city, areas, budget, size, furnished or not
- Search in 1 to 3 cities at once, with the areas of each, in a single spreadsheet
- Look for a whole home or a room in a flat share
- Let you fine-tune if you want: places to avoid, who is moving in, upfront fees, kitchen, floor, energy rating, deal breakers, wishes, listing age and photos, your own filter
- Prepare a single text to copy for the search, with your answers in it: your AI works in 5 steps and you reply "ok" after each one
- Add key figures about your city to that text (rents, rent control, energy ratings, everyday surroundings)
- Have your AI create the spreadsheet, run the search and schedule a run every morning, if it can
- Help with visits, without AI: Word template for your application, message to the advertiser, checklist, scam signs, points to check before signing
- Give you two texts to copy into your AI: when you are asked for money or a document, and when your application is turned down
- Save your search to a file and open it elsewhere

The page never shows or copies listings: your AI does the search, on your own account. You need an AI that can open websites and edit a spreadsheet. Tested with Claude, Pro plan.

French or English interface. The texts to copy and the message to the advertiser are in French, like the listings.

## Install

1. Click the green "Code" button, then "Download ZIP".
2. Right-click the zip, "Extract All".
3. Double-click `index.html`. The page opens in your browser.

## Sources

- Areas: Insee (Iris 2015, completed with 2026), Marseille's official division and Wikipedia for common names in ten cities
- Towns: Insee, Code officiel géographique 2026, sorted by population with geo.api.gouv.fr
- Postcodes and former towns: geo.api.gouv.fr (December 2026)
- Font: Figtree, SIL Open Font License (`polices/OFL.txt`)

City figures (`js/reperes`):
- Rents: ANIL estimates based on SeLoger Group and leboncoin data (2025)
- High-demand areas: Ministry of Housing (decree of 22/12/2025)
- Rents paid: local rent observatories (2024 or 2025)
- Energy ratings: Ademe (data as of 23/12/2026)
- Agency fees and notice periods: Service Public (2026)
- Housing benefit zone: Ministry of Housing
- Fibre: Arcep (3rd quarter 2026)
- Amenities 2025, commuting and housing 2023: Insee
- Recorded crime 2025: SSMSI, Ministry of the Interior

The MIT license covers the code, not this data, which stays under the French Open Licence (Licence Ouverte).

## License

MIT · LeightNash
