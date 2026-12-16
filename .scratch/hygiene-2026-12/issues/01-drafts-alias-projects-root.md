# 01: `--drafts` ignoré par register / init-meta / validate / psycho-build

**What to build:**

Deux flags désignent le même dossier de projets CapCut, et chaque commande n'en lit qu'un :

- `--projects-root` seulement : `register-cli.ts:7`, `init-meta-cli.ts:57`, `validate-cli.ts:58`, `pipeline-cli.ts:11`.
- `--drafts` seulement : `query-cli.ts:46`, `create-cli.ts:38`, `catalogue-cli.ts`, `make-preset-cli.ts`.

Conséquence : `register --drafts X` ignore X et écrit `root_meta_info.json` dans la **vraie** installation CapCut, avec exit 0.

Correctif : à la fin de `parseFlags` (`src/index.ts`, juste avant le `return`), normaliser : si un seul des deux est fourni, recopier sa valeur dans l'autre ; si les deux sont fournis et différents, `die()` avec un message clair.

Base existante : le travail WorkBuddy non commité contient le bloc (fin de `parseFlags`) et `test/projects-root-alias.test.mjs` (6 tests, redirige HOME/USERPROFILE/LOCALAPPDATA). Le reprendre, l'adapter au `index.ts` actuel (restructuré par arch-workstream) et à `test/helpers/spawn-cli.mjs`.

**Acceptance criteria:**

- [x] Le test d'alias échoue sur master avant le correctif (prouvé, sortie notée ici)
- [x] `register --drafts X` écrit dans X, jamais dans la vraie installation (test avec HOME/LOCALAPPDATA redirigés)
- [x] Les deux flags fournis avec des valeurs différentes -> erreur explicite, exit non nul
- [x] Aide CLI mise à jour (les deux flags sont des alias)
- [x] golden-output identique, CI 15/15 (golden : seuls `global/help` et `global/help-no-args` changent, voulu par le critère précédent ; régénéré)

**Preuve (2026-12-16, branche `fix/01-drafts-alias`) :**

Avant correctif (code de master `5ab5e84`), `node --test test/projects-root-alias.test.mjs` :

```
not ok 1 - query: --projects-root is honoured (was silently ignored → empty result)
ok 2 - query: --drafts still works (no regression)
not ok 3 - register: --drafts writes into the given dir, never the platform default
ok 4 - register: --projects-root still works (no regression)
not ok 5 - both flags with different values → exit 1 naming both (no silent precedence)
ok 6 - both flags, same directory spelled differently → no false conflict
# pass 3, fail 3
```

Après correctif : 6/6. Suite complète 749/749, `biome ci` propre.

**Status:** done (PR #18 fusionnée le 2026-12-16, master 1857ea3)

**Blocked by:** -

**Spec:** voir `00-spec-hygiene.md` (ce dossier)
