# 02: `parseTimeInput` strict (NaN écrit dans le draft)

**What to build:**

`src/utils/time.ts` : les branches à suffixe `s` / `ms` n'ont aucun contrôle. Reproduit le 2026-12-16 :

| Entrée | Résultat actuel |
|---|---|
| `abcs`, `xms`, `s` | `NaN` |
| `2.5zz` | 2 500 000 (accepté) |
| `1x:2`, `1:2:3:4` | 62 000 000 (accepté) |
| `1:abc` | erreur (déjà corrigé) |

Aucun des appelants (environ 18) ne vérifie NaN : la valeur part dans les `timerange` du draft et CapCut échoue à l'ouverture.

Correctif : une regex stricte par format accepté, plus `Number.isFinite` sur le résultat ; toute autre entrée lève la même erreur `Invalid time: <entrée>` que la branche `:`.

**Acceptance criteria:**

- [ ] Tests table : chaque entrée ci-dessus, plus les formats valides documentés (`2.5s`, `500ms`, `1:02`, `1:02.5`, `hh:mm:ss`, nombre nu)
- [ ] Les tests invalides échouent avant le correctif
- [ ] Aucun format valide documenté ne change de valeur (golden-output identique)
- [ ] CI 15/15

**Status:** ready-for-agent

**Blocked by:** -

**Spec:** voir `00-spec-hygiene.md` (ce dossier)
