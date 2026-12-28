#!/usr/bin/env bash
# E7 : lance 3 analyses Sonar (une par zone) depuis la racine du projet.
# Usage (depuis la racine du projet) : sonar/scan-zones.sh <jeton> <version>
#   <version> : changez-la a chaque rescan (1.0, 2.0...) pour que "nouveau code" ait une reference.
# Prerequis : ./mvnw verify deja lance (rapport JaCoCo). Variable : SONAR_HOST (defaut http://localhost:9000)
set -u
HOST="${SONAR_HOST:-http://localhost:9000}"
TOKEN="${1:?Usage : sonar/scan-zones.sh <jeton> <version>}"
VER="${2:?indiquez une version, par exemple 1.0}"
[ -f target/site/jacoco/jacoco.xml ] || { echo "ERREUR : lancez d'abord ./mvnw verify (pas de rapport JaCoCo)."; exit 1; }
P='**/'
scan() {
  ./mvnw -B -q org.sonarsource.scanner.maven:sonar-maven-plugin:sonar -Dsonar.host.url="$HOST" -Dsonar.token="$TOKEN" \
    -Dsonar.projectKey="guilde-$1" -Dsonar.projectName="guilde-$1" -Dsonar.projectVersion="$VER" \
    -Dsonar.inclusions="$2" -Dsonar.coverage.jacoco.xmlReportPaths=target/site/jacoco/jacoco.xml \
    && echo "guilde-$1 : analyse envoyee" || echo "ERREUR sur guilde-$1"
}
scan auth  "${P}SecurityConfig.java,${P}login/**,${P}MyUserDetailsService.java,${P}UserRepository.java"
scan coeur "${P}QuestService.java,${P}QuestController.java,${P}QuestMapper.java,${P}QuestRepository.java,${P}QuestEntity.java"
scan crud  "${P}HunterController.java,${P}AuditController.java,${P}AuditService.java,${P}HunterRepository.java,${P}HunterEntity.java,${P}HunterMapper.java,${P}RankingService.java"
echo "Resultats : $HOST/projects"
