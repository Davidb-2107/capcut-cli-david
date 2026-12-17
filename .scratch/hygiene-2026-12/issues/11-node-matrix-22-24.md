# 11: CI Node 22/24, engines >= 22

**What to build:**

Sorti du ticket 06 (décision David, 2026-12-16). La matrice CI teste Node 18/20/22 sur Ubuntu, macOS et Windows.
Les jobs macOS sont souvent annulés faute de machines GitHub (PR #18, #19, #20 : 6 jobs macOS annulés sur #20), et
Node 18 n'est plus maintenu. Passer à Node 22 et 24.

- `.github/workflows/ci.yml:70` : `node: [18, 20, 22]` -> `[22, 24]`.
- `ci.yml:60` : commentaire « engines.node>=18 » -> `>=22`.
- `ci.yml:92` : commentaire « Node 18 lacks --experimental-test-coverage » à revoir (le job coverage pourrait alors
  tourner sur toute la matrice, ou rester sur un seul slot : choisir le plus simple).
- `package.json:68` : `engines.node` `>=18` -> `>=22`.
- `README.md:33` et `README.md:147` : Node 18/20/22 -> 22/24, `≥ 18` -> `≥ 22`.
- Vérifier les tests qui dépendent de la version Node (grep `process.version`, `node:test` options récentes).

**Acceptance criteria:**

- [ ] CI verte sur Node 22 et 24, Ubuntu et Windows ; macOS vert ou annulé faute de machines (dit clairement)
- [ ] `engines.node` = `>=22`, README et commentaires CI cohérents (plus aucune mention de Node 18)
- [ ] `release.yml` reste sur Node 22 (rien à changer, à confirmer)

**Status:** ready-for-agent (mais capcut-cli est en pause : à traiter seulement si David le relance)

**Blocked by:** -

**Spec:** voir `00-spec-hygiene.md` (ce dossier) ; origine : ticket 06
