# 10: aide CLI : une seule source + tests de verrouillage des options

**What to build:**

Le texte d'aide existe en deux exemplaires : le littéral `HELP` de `src/index.ts` (environ lignes 50-286) et le registre `src/capabilities.ts` (qui alimente aussi la page UI). Ils ont déjà divergé : `--all` manque dans `HELP` (ligne ~240). `index.ts` fait 753 lignes, dont environ 180 pour `parseFlags`.

Correctif :

1. Générer l'aide depuis `capabilities.ts` (une seule source), ou à défaut un test qui échoue dès que les deux divergent. Choisir la plus petite solution qui garantit l'absence de dérive.
2. Sortir `parseFlags` de `index.ts` dans son propre module.
3. Tests de verrouillage (idée reprise de WorkBuddy, à réécrire sur le code actuel) : chaque flag accepté par le parseur est déclaré dans le registre ; chaque option du registre est acceptée par le parseur ; aucune carte UI sans verbe réel.

**Acceptance criteria:**

- [ ] Plus de texte d'aide écrit à la main en double (ou test anti-dérive en place)
- [ ] `--all` présent dans l'aide
- [ ] `parseFlags` dans son propre module, `index.ts` nettement plus court (taille notée ici)
- [ ] Tests de verrouillage parseur <-> registre, qui échouent si on retire une option d'un côté
- [ ] `capcut-david --help` : différence avec avant limitée aux corrections voulues (diff noté ici) ; golden-output identique ; CI 15/15

**Status:** ready-for-agent

**Blocked by:** 09 (touche aussi le registre et les adaptateurs CLI)

**Spec:** voir `00-spec-hygiene.md` (ce dossier)
