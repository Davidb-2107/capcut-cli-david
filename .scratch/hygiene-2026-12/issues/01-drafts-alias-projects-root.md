# 01: `--drafts` ignoré par register / init-meta / validate / psycho-build

**What to build:**

Deux flags désignent le même dossier de projets CapCut, et chaque commande n'en lit qu'un :

- `--projects-root` seulement : `register-cli.ts:7`, `init-meta-cli.ts:57`, `validate-cli.ts:58`, `pipeline-cli.ts:11`.
- `--drafts` seulement : `query-cli.ts:46`, `create-cli.ts:38`, `catalogue-cli.ts`, `make-preset-cli.ts`.

Conséquence : `register --drafts X` ignore X et écrit `root_meta_info.json` dans la **vraie** installation CapCut, avec exit 0.

Correctif : à la fin de `parseFlags` (`src/index.ts`, juste avant le `return`), normaliser : si un seul des deux est fourni, recopier sa valeur dans l'autre ; si les deux sont fournis et différents, `die()` avec un message clair.

Base existante : le travail WorkBuddy non commité contient le bloc (fin de `parseFlags`) et `test/projects-root-alias.test.mjs` (6 tests, redirige HOME/USERPROFILE/LOCALAPPDATA). Le reprendre, l'adapter au `index.ts` actuel (restructuré par arch-workstream) et à `test/helpers/spawn-cli.mjs`.

**Acceptance criteria:**

- [ ] Le test d'alias échoue sur master avant le correctif (prouvé, sortie notée ici)
- [ ] `register --drafts X` écrit dans X, jamais dans la vraie installation (test avec HOME/LOCALAPPDATA redirigés)
- [ ] Les deux flags fournis avec des valeurs différentes -> erreur explicite, exit non nul
- [ ] Aide CLI mise à jour (les deux flags sont des alias)
- [ ] golden-output identique, CI 15/15

**Status:** ready-for-agent

**Blocked by:** -

**Spec:** voir `00-spec-hygiene.md` (ce dossier)
