#!/bin/bash
# Décide si Netlify doit remettre le site en ligne (exit 1) ou non (exit 0 = pas de déploiement, aucun crédit).
# - Nouvelles, messages, lettres, presse, photos de l'admin : lus directement sur GitHub -> pas de déploiement.
# - Création ou suppression d'une fiche course : déploiement (sa page Google doit exister).
# - Toute modification du site lui-même (code, pages) : déploiement.
[ -z "$CACHED_COMMIT_REF" ] || [ "$CACHED_COMMIT_REF" = "$COMMIT_REF" ] && exit 1
git diff --quiet "$CACHED_COMMIT_REF" "$COMMIT_REF" -- . ':(exclude)content' ':(exclude)carnet-data.json' ':(exclude)img/carnet' ':(exclude)README.md' ':(exclude).github' || exit 1
if git diff --name-status "$CACHED_COMMIT_REF" "$COMMIT_REF" -- content/courses | grep -qE '^[ADR]'; then exit 1; fi
exit 0
