# 03: écritures atomiques partout + un seul helper

**What to build:**

`src/utils/atomic-write.ts` (fichier temporaire puis renommage) protège déjà la sauvegarde du draft, `root_meta_info` et les miroirs. Restent en `writeFileSync` direct (relevé du 2026-12-16) :

- `src/commands/register.ts:163,175` : `draft_meta_info.json` (CapCut le lit).
- `src/utils/timelines.ts:76,90,94` : copies Timelines du draft.
- `src/commands/pipeline.ts:747,755` : `draft_meta_info.json` et `draft_info.json` d'un draft neuf.
- `src/commands/create.ts:43` : draft neuf.
- `src/commands/template.ts:59` : fichier template.

Un plantage pendant l'écriture laisse un fichier tronqué que CapCut refuse.

Par ailleurs, `writeCatalogueAtomic` (`src/commands/catalogue-cli.ts:40-63`) est une deuxième copie de la même logique. La remplacer par l'appel au helper commun.

**Acceptance criteria:**

- [ ] Plus aucun `writeFileSync` vers un fichier de draft, de meta ou de catalogue hors `atomic-write.ts` (une recherche dans `src/` le prouve, résultat noté ici)
- [ ] `catalogue-cli.ts` utilise le helper commun ; le comportement de retry et le message d'erreur sont conservés
- [ ] Tests existants verts sans modification de comportement ; golden-output identique
- [ ] CI 15/15

**Status:** ready-for-agent

**Blocked by:** -

**Spec:** voir `00-spec-hygiene.md` (ce dossier)
