# 08: seuil de couverture des branches

**What to build:**

`scripts/coverage-gate.mjs` vérifie lignes et fonctions (>= 80 %), pas les branches. Mesure du 2026-12-16 sur master : 95,24 % lignes, 80,40 % branches, 98,49 % fonctions.

Correctif : ajouter un seuil sur les branches, fixé juste sous la valeur mesurée au moment du ticket (re-mesurer, ne pas reprendre le 77 % de WorkBuddy mesuré sur l'ancien code). Mettre à jour le nom du job CI (`Coverage (≥80% lines + functions)`).

**Acceptance criteria:**

- [ ] Seuil branches dans `coverage-gate.mjs`, valeur et mesure notées ici
- [ ] Le gate échoue si on remonte artificiellement le seuil au-dessus de la mesure (vérifié une fois en local)
- [ ] Nom du job CI à jour, CI verte

**Status:** ready-for-agent

**Blocked by:** 07 (les tests ajoutés ou reformatés peuvent bouger la mesure)

**Spec:** voir `00-spec-hygiene.md` (ce dossier)
