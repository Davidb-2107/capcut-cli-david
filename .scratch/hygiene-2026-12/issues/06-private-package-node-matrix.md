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

- [ ] `npm publish --dry-run` échoue à cause de `"private": true`
- [ ] `release.yml` ne contient plus aucune étape de publication npm ; le contrôle de paquet passe en CI sur une branche de test (run noté ici)
- [ ] CI verte sur Node 22 et 24, Ubuntu/macOS/Windows
- [ ] README et `engines` cohérents (Node >= 22, pas sur npm)
- [ ] Partie externe : faite après accord, commande et date notées ici (ou "refusée" / "reportée")

**Status:** ready-for-agent (partie dépôt) ; partie externe needs-info (accord de David)

**Blocked by:** -

**Spec:** voir `00-spec-hygiene.md` (ce dossier)
