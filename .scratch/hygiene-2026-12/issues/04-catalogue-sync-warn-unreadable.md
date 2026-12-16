# 04: `catalogue --sync` signale les drafts illisibles

**What to build:**

`src/commands/catalogue-cli.ts` (boucle de scan, `catch { continue; // draft illisible : on saute }`) : un draft corrompu disparaît du catalogue sans aucun message.

Correctif : une ligne d'avertissement sur stderr par draft sauté (nom du draft + raison courte). Le JSON de sortie peut aussi lister les drafts sautés, si c'est cohérent avec le contrat de sortie de `catalogue`.

**Acceptance criteria:**

- [ ] Test : un dossier de drafts contenant un draft au JSON invalide -> sync réussit pour les autres, un avertissement nomme le draft illisible
- [ ] Le test échoue avant le correctif
- [ ] stdout (sortie JSON) inchangé pour les cas existants ; golden-output identique, ou différence voulue et documentée ici
- [ ] CI 15/15

**Status:** ready-for-agent

**Blocked by:** -

**Spec:** voir `00-spec-hygiene.md` (ce dossier)
