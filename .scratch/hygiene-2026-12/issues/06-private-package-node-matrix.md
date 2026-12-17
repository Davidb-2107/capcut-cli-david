# 06: paquet privé, CI Node 22/24

**What to build:**

**Décision (David, 2026-12-16) : le paquet doit être privé.** Aujourd'hui `capcut-cli-david` 2.7.0 est public sur npm (mainteneur : compte de David, dernière publication 2026-08-11), publié par `.github/workflows/release.yml` (Trusted Publishing, à chaque tag `v*`). Le README (ligne 42) dit "not published to npm".

Partie dépôt (ce ticket, une PR) :

- `package.json` : `"private": true` (npm refuse alors toute publication), retirer `prepublishOnly`.
- `release.yml` : supprimer l'étape `Publish to npm`, le `registry-url`, l'upgrade npm et la permission `id-token: write`. Garder build + test + GitHub Release sur tag. Remplacer la publication par un contrôle de paquet : `npm pack`, installer le tarball dans un dossier vide, lancer `capcut-david --help`.
- CI : matrice Node `[18, 20, 22]` -> `[22, 24]` (`ci.yml:70`), `engines.node` -> `>=22`, README mis à jour (lignes mentionnant Node 18).
- README : décrire l'installation depuis les sources et le fait que le paquet n'est pas sur npm (vrai après la partie externe).

Partie externe (**à faire seulement après un "oui" explicite de David**, action publique et irréversible en partie) :

- `npm deprecate capcut-cli-david "Private internal tool, no longer published"`.
- Retirer le Trusted Publisher dans les réglages du paquet sur npmjs.com.
- Note : `npm unpublish` n'est possible que dans les 72 h ou sous conditions ; la dépréciation est la voie normale.

**Acceptance criteria:**

- [x] ~~`npm publish --dry-run` échoue à cause de `"private": true`~~ critère irréalisable avec npm 11 : le dry-run
  n'appelle jamais `libpub` (`npm/lib/commands/publish.js:192`, `if (!dryRun)`), où vit le refus `EPRIVATE`
  (`libnpmpublish/lib/publish.js:15`, 1re ligne). Le dry-run lancé par David le 2026-12-16 ~20:39 a échoué sur
  « cannot publish over 2.7.0 ». Preuve retenue : `npm pkg get private` = `true` + toute vraie publication passe
  par `libpub` qui refuse avant tout envoi.
- [x] `release.yml` sans publication npm ; contrôle de paquet vert en CI sur la PR #20, run 49886053972
  (2026-12-16 : Build, Test, Package check = success ; tag guard et Release sautés sur PR). Aussi vert en local.
- [ ] ~~CI verte sur Node 22 et 24~~ **sorti du ticket** (David 2026-12-16 : la matrice Node fera un autre ticket).
  CI de la PR #20 : Ubuntu et Windows verts sur Node 18/20/22 ; les 6 jobs macOS annulés sans démarrer (pas de
  machine GitHub), comme sur #18 et #19.
- [x] README et RELEASE.md : pas sur npm. `engines` inchangé (>=18), suit la matrice dans l'autre ticket.
- [x] Partie externe (accord de David 2026-12-16) : `npm deprecate capcut-cli-david "Private internal tool, no
  longer published"` lancé par David dans son terminal (2FA web), toutes versions 0.0.1 → 2.7.0 ; vérifié par
  `npm view capcut-cli-david deprecated` (time.modified 2026-12-17T05:44:56Z). Trusted Publisher retiré à la main
  par David sur npmjs.com le 2026-12-17 (déclaré, non vérifiable par CLI).

**Status:** done. PR #20 fusionnée (master `e2d4b2d`, 2026-12-16). Matrice Node 22/24 : autre ticket, à créer.

**Blocked by:** -

**Spec:** voir `00-spec-hygiene.md` (ce dossier)
