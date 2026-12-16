# 09: `inspect` : séparer logique et affichage

**What to build:**

Le chantier arch (tickets 03-07) a séparé chaque commande en logique pure + adaptateur CLI (`*-cli.ts`). `inspect.ts` a été laissé de côté exprès (ADR 0002). Il mélange encore `console.log` et `out()` dans la même fonction, donc ses lectures ne se testent qu'en lançant le CLI.

Correctif : même découpe que les autres commandes. La logique renvoie des données ; `inspect-cli.ts` les affiche (JSON, tableau, quiet).

Hors périmètre : les quelques `process.stderr.write` d'avertissement dans des fichiers domaine (`cascade-words.ts`, `create.ts`, `init-meta.ts`). Les noter ici si on veut un ticket plus tard.

**Acceptance criteria:**

- [ ] `inspect.ts` n'écrit plus sur stdout ; `inspect-cli.ts` fait tout l'affichage
- [ ] Au moins un test unitaire de la logique sans lancer de process
- [ ] Sorties identiques : golden-output identique pour toutes les captures `inspect`
- [ ] CI 15/15

**Status:** ready-for-agent

**Blocked by:** -

**Spec:** voir `00-spec-hygiene.md` (ce dossier)
