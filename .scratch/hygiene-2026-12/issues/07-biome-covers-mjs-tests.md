# 07: Biome couvre les tests `.mjs`

**What to build:**

`biome.json` inclut `test/**/*.ts`, mais tous les tests sont en `.mjs` : ils ne sont ni lintés ni formatés (seul `test/golden-output.test.mjs` est listé à la main). Même chose pour `scripts/*.mjs` hors les deux listés.

Correctif : remplacer les entrées à la main par `test/**/*.mjs` et `scripts/**/*.mjs`, lancer `npm run lint:fix` sur master, corriger à la main ce qui reste.

Ne pas reprendre le reformatage du worktree WorkBuddy : il est basé sur un master vieux de 87 commits.

Le diff sera gros (formatage seulement). D'où : PR à part, faite quand les tickets 01-05 sont fusionnés, pour ne pas créer de conflits.

**Acceptance criteria:**

- [ ] `biome.json` couvre tous les `.mjs` de `test/` et `scripts/`
- [ ] PR en deux commits : (1) config, (2) formatage automatique seul, pour que le reviewer puisse ignorer le 2
- [ ] Les corrections de lint manuelles (pas de formatage) sont listées ici
- [ ] Nombre de tests identique avant/après (743 au 2026-12-16, ou le chiffre courant), golden-output identique, CI 15/15

**Status:** ready-for-agent

**Blocked by:** 01, 02, 03, 04, 05 (éviter les conflits avec un diff de formatage)

**Spec:** voir `00-spec-hygiene.md` (ce dossier)
