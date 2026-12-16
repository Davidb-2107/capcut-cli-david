# 05: `utils/font-resolver` ne dépend plus de `commands/`

**What to build:**

`src/utils/font-resolver.ts:3` importe `CatalogueEntry` et `parseCatalogue` depuis `../commands/catalogue.js`. C'est le seul import `utils -> commands` du dépôt (vérifié le 2026-12-16) : il inverse le sens des dépendances.

Correctif : déplacer `CatalogueEntry` et `parseCatalogue` (logique pure) vers un module sous `src/utils/` (ou un module domaine, selon la convention de l'ADR 0002), et faire importer `commands/catalogue.ts` depuis là. Pas de changement de comportement.

Bonus si facile : un test qui échoue si un fichier de `src/utils/` importe `../commands/` (un simple scan des imports suffit), pour que la régression ne revienne pas.

**Acceptance criteria:**

- [ ] Aucun import `../commands/` dans `src/utils/`
- [ ] Test de garde du sens des dépendances (scan des imports), qui échoue si on remet l'ancien import
- [ ] Tests existants verts, golden-output identique, CI 15/15

**Status:** ready-for-agent

**Blocked by:** -

**Spec:** voir `00-spec-hygiene.md` (ce dossier)
