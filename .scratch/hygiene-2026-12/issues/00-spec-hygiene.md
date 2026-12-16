# 00 - Spec : chantier hygiène 2026-12

**Ouvert :** 2026-12-16. **Base :** master `3b02878` (après PR #16, fins de ligne LF).

**EN PAUSE depuis le 2026-12-16** (décision de David) : après un essai concluant, WeftCut devient l'outil de montage et capcut-cli est mis en pause. Ticket 01 fait (PR #18). Tickets 02 à 10 non commencés, à reprendre seulement si capcut-cli redevient actif.

## Pourquoi

Reprise du projet après deux mois sans activité. Inventaire complet le 2026-12-16 : le cœur est sain (743 tests, golden, couverture 95 % lignes, CI 15/15), mais quatre sources d'audit restaient non traitées. Ce chantier garde ce qui est encore vrai aujourd'hui et utile **quel que soit le rôle futur de capcut-cli**.

## Décisions qui cadrent ce chantier

- **Rôle SaaS de capcut-cli : non décidé** (David, 2026-12-16). Outil opérateur sur le poste, ou moteur côté serveur. On ne fait que le travail utile dans les deux cas. Le modèle SaaS confirmé (vault `.scratch/saas-v1/spec.md` s.0/0.1) ne couvre que voice-calibration.
- **Paquet npm : doit être privé** (David, 2026-12-16). `capcut-cli-david` 2.7.0 est public sur npm (publié le 2026-08-11) alors que le README dit le contraire. Voir ticket 06.

## Sources triées (2026-12-16)

Chaque constat a été revérifié sur le code de `3b02878` ; les bugs des tickets 01-04 ont été reproduits ou relus à la main.

| Source | Où | Résultat |
|---|---|---|
| Audit architecture (2026-09-20) | `.scratch/audit-findings-architecture.md` (non versionné) | 2 corrigés, 3 en grande partie corrigés par arch-workstream, reste -> 05, 09, 10, 11 |
| Audit robustesse/sécurité (2026-09-20) | `.scratch/audit-findings-robustesse-securite.md` (non versionné) | 10 corrigés, 3 encore vrais -> 02, 03, 04 |
| Audit SaaS-readiness (2026-09-20) | `.scratch/audit-findings-saas-readiness.md` (non versionné) | 1 corrigé, 4 serveur seulement |
| Travail WorkBuddy non commité (2026-09-16..20) | worktree `~/WorkBuddy/Worktrees/capcut-cli-david/master-be44587d`, sauvegarde `~/.claude/backups/capcut-cli-20261216/` | à porter : 01, 06, 07, 08, 10 ; reste obsolète ou déjà sur master |

## Tickets

| # | Titre | Taille | Bloqué par |
|---|---|---|---|
| 01 | `--drafts` ignoré par register/init-meta/validate/psycho-build | S | - |
| 02 | `parseTimeInput` strict (NaN écrit dans le draft) | S | - |
| 03 | Écritures atomiques partout + un seul helper | S | - |
| 04 | `catalogue --sync` signale les drafts illisibles | S | - |
| 05 | `utils/font-resolver` ne dépend plus de `commands/` | S | - |
| 06 | Paquet privé, CI Node 22/24 | S | - |
| 07 | Biome couvre les tests `.mjs` | S-M | 01-05 (gros diff de formatage, à faire quand le reste est fusionné) |
| 08 | Seuil de couverture des branches | S | 07 |
| 09 | `inspect` : séparer logique et affichage | S | - |
| 10 | Aide CLI : une seule source + tests de verrouillage des options | M | 09 |

**En attente (pas de ticket) :** découpe de `psycho-build` (`pipeline.ts`, 782 lignes), déjà reportée en "lot ARCH-B5" par l'ADR 0002.

## Mis de côté : seulement si capcut-cli devient un moteur serveur

Ne pas en faire des tickets tant que la décision n'est pas prise.

- Isolation des chemins par tenant (`findDraft`, `resolveAsset` acceptent tout chemin : voulu pour un CLI).
- Pas d'API, pas d'auth, pas de tenants ni de facturation.
- Le livrable est un draft CapCut : il faut CapCut desktop (question produit, pas de code).
- `uuidProvider` global (`utils/companion.ts:5`), UUID déterministes par seed.
- Garde "CapCut ouvert" fail-open, regex large.
- Parseur YAML maison (taille déjà plafonnée).
- I/O synchrones, chemins absolus dans les messages d'erreur, catalogue dans le CWD hors vault.
- Verrou autour de la lecture-fusion-écriture du catalogue.

## Incertain

- Chemins `\\Resources\\` codés en dur (`create.ts:360,456`) : à tester sur un Mac avant d'agir.

## Règles du chantier

- Une PR par ticket, CI verte (15/15), golden-output identique sauf changement voulu et documenté.
- Chaque bug corrigé arrive avec un test qui échoue avant le correctif.
