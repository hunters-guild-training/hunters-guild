#!/usr/bin/env bash
# Prépare un SonarQube local tout neuf pour le cours :
#   1. attend que Sonar réponde
#   2. remplace le mot de passe admin par défaut
#   3. charge le profil qualité "Guilde" et le définit par défaut pour Java
#   4. (optionnel) rattache un projet existant à ce profil
#   5. génère un jeton et l'affiche
#
# Usage : ./setup-sonar.sh [mot_de_passe_admin] [cle_projet_existant]
#   - mot_de_passe_admin : à choisir (12 caractères minimum). Par défaut : Guilde-Sonar-2026!
#   - cle_projet_existant : seulement si le projet a déjà été analysé avec un autre profil.
# Variable : SONAR_HOST (par défaut http://localhost:9000)
set -u
HOST="${SONAR_HOST:-http://localhost:9000}"
PASS="${1:-Guilde-Sonar-2026!}"
PROJECT="${2:-}"
cd "$(dirname "$0")" || exit 1

echo "1/5 Attente de SonarQube sur $HOST (1 à 2 minutes)..."
status=""
for i in $(seq 1 60); do
  status=$(curl -s "$HOST/api/system/status" | sed -n 's/.*"status":"\([A-Z_]*\)".*/\1/p')
  [ "$status" = "UP" ] && break
  sleep 5
done
if [ "$status" != "UP" ]; then echo "ERREUR : SonarQube ne répond pas (statut : '$status')."; exit 1; fi

echo "2/5 Mot de passe administrateur..."
if curl -s -u admin:admin "$HOST/api/authentication/validate" | grep -q '"valid":true'; then
  resp=$(curl -s -o /dev/null -w "%{http_code}" -u admin:admin -X POST "$HOST/api/users/change_password" \
    --data-urlencode "login=admin" --data-urlencode "previousPassword=admin" --data-urlencode "password=$PASS")
  if [ "$resp" != "204" ]; then echo "ERREUR : changement de mot de passe refusé (code $resp). Choisissez un mot de passe plus long ou plus complexe."; exit 1; fi
  echo "    Mot de passe admin changé."
elif curl -s -u "admin:$PASS" "$HOST/api/authentication/validate" | grep -q '"valid":true'; then
  echo "    Mot de passe déjà configuré."
else
  echo "ERREUR : connexion admin impossible. Passez le bon mot de passe en premier argument."; exit 1
fi

echo "3/5 Profil qualité Guilde..."
curl -s -u "admin:$PASS" -F "backup=@guilde-profile.xml" "$HOST/api/qualityprofiles/restore" > /dev/null
code=$(curl -s -o /dev/null -w "%{http_code}" -u "admin:$PASS" -X POST \
  "$HOST/api/qualityprofiles/set_default?language=java&qualityProfile=Guilde")
if [ "$code" != "204" ]; then echo "ERREUR : le profil Guilde n'a pas pu être défini par défaut (code $code)."; exit 1; fi

if [ -n "$PROJECT" ]; then
  echo "4/5 Rattachement du projet $PROJECT au profil Guilde..."
  curl -s -u "admin:$PASS" -X POST \
    "$HOST/api/qualityprofiles/add_project?language=java&project=$PROJECT&qualityProfile=Guilde" > /dev/null
else
  echo "4/5 (aucun projet existant à rattacher)"
fi

echo "5/5 Jeton d'analyse..."
TOKEN=$(curl -s -u "admin:$PASS" -X POST "$HOST/api/user_tokens/generate" \
  --data-urlencode "name=cours-$(date +%s)" | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')
if [ -z "$TOKEN" ]; then echo "ERREUR : jeton non créé."; exit 1; fi

echo
echo "============================================================"
echo " SonarQube est prêt. Profil par défaut : Guilde (614 règles)"
echo " Votre jeton (ne le commitez jamais) :"
echo "   $TOKEN"
echo "============================================================"
