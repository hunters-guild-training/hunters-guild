#!/usr/bin/env bash
# E7 : cree 3 projets Sonar (un par zone) et un quality gate par zone, puis rattache chaque gate a son projet.
# Les gates sont crees AVEC LEURS SEULES CONDITIONS PAR DEFAUT (nouveau code). A vous de les remplir (E7).
#
# Usage : sonar/create-gates.sh <mot_de_passe_admin>
# Variable : SONAR_HOST (par defaut http://localhost:9000)
set -u
HOST="${SONAR_HOST:-http://localhost:9000}"
PASS="${1:?Usage : ./create-gates.sh <mot_de_passe_admin>}"
api() { curl -s -u "admin:$PASS" -X POST "$HOST/api/$1" "${@:2}"; }

curl -s -u "admin:$PASS" "$HOST/api/authentication/validate" | grep -q '"valid":true' \
  || { echo "ERREUR : connexion admin impossible sur $HOST (mot de passe ?)."; exit 1; }

for zone in auth coeur crud; do
  gate="$(echo "$zone" | sed 's/^./\U&/')"; [ "$zone" = crud ] && gate=CRUD
  api projects/create --data-urlencode "project=guilde-$zone" --data-urlencode "name=guilde-$zone" > /dev/null
  api qualitygates/create --data-urlencode "name=$gate" > /dev/null
  code=$(api qualitygates/select --data-urlencode "projectKey=guilde-$zone" --data-urlencode "gateName=$gate" \
    -o /dev/null -w "%{http_code}")
  [ "$code" = "204" ] && echo "guilde-$zone <- gate $gate" || echo "ERREUR : gate $gate non rattache (code $code)"
done

echo "Projets et gates prets. Scannez avec sonar/scan-zones.sh <jeton> <version>."
