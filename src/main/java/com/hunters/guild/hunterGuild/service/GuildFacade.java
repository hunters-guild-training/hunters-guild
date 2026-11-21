package com.hunters.guild.hunterGuild.service;

import com.hunters.guild.hunterGuild.domain.dto.AuditReport;
import com.hunters.guild.hunterGuild.domain.dto.Hunter;
import com.hunters.guild.hunterGuild.domain.dto.HunterStatus;
import com.hunters.guild.hunterGuild.domain.dto.Quest;
import com.hunters.guild.hunterGuild.domain.dto.QuestStatus;
import com.hunters.guild.hunterGuild.entity.HunterEntity;
import com.hunters.guild.hunterGuild.entity.QuestEntity;
import com.hunters.guild.hunterGuild.mapper.HunterMapper;
import com.hunters.guild.hunterGuild.mapper.QuestMapper;
import com.hunters.guild.hunterGuild.repository.HunterRepository;
import com.hunters.guild.hunterGuild.repository.QuestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class GuildFacade {

    private static final int MAX_HUNTERS = 30;

    @Autowired
    private HunterRepository hunterRepository;

    @Autowired
    private QuestRepository questRepository;

    @Autowired
    private HunterMapper hunterMapper;

    @Autowired
    private QuestMapper questMapper;

    @Autowired
    private GuildService guildService;

    @Autowired
    private QuestService questService;

    @Autowired
    private AuditService auditService;

    @Autowired
    private RankingService rankingService;

    private final String guildName = "Guilde des chasseurs";

    private final DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private int lastReportCount = 0;

    private String lastReport = "";

    public void recruitHunter(Hunter hunter) {
        if (isGuildFull()) {
            throw new IllegalStateException("La guilde est pleine");
        }
        guildService.recruit(hunter);
        notifyRecruitment(hunter);
    }

    public void dismissHunter(Long id) {
        guildService.dismiss(id);
        System.out.println("Chasseur " + id + " renvoyé");
    }

    public List<Hunter> listHunters() {
        return guildService.getHunters();
    }

    public Hunter findHunter(Long id) {
        return guildService.getHunterDetails(id);
    }

    public List<Quest> listQuests() {
        return questService.getQuests();
    }

    public List<Quest> availableQuests() {
        return questService.getAvailableQuests();
    }

    public Quest assign(Long hunterId, Long questId) {
        Quest quest = questService.assignQuest(hunterId, questId);
        notifyAssignment(hunterId, quest);
        return quest;
    }

    public void complete(Long questId) {
        questService.completeQuest(questId);
        notifyCompletion(questId);
    }

    public AuditReport auditReport() {
        return auditService.getAuditReport();
    }

    public String bestHunter() {
        return rankingService.getBestHunterLabel();
    }

    public Map<String, Long> countHuntersByClass() {
        return hunterRepository.findAll().stream()
                .collect(Collectors.groupingBy(HunterEntity::getHunterClass, Collectors.counting()));
    }

    public Map<QuestStatus, Long> countQuestsByStatus() {
        return questRepository.findAll().stream()
                .collect(Collectors.groupingBy(QuestEntity::getStatus, Collectors.counting()));
    }

    public double averageRank() {
        return hunterRepository.findAll().stream()
                .mapToInt(HunterEntity::getRank)
                .average()
                .orElse(0);
    }

    public int totalGoldPending() {
        int total = 0;
        for (QuestEntity quest : questRepository.findByStatus(QuestStatus.PENDING)) {
            total += quest.getGoldReward();
        }
        return total;
    }

    public int totalXpAvailable() {
        int total = 0;
        for (QuestEntity quest : questRepository.findByStatus(QuestStatus.TODO)) {
            total += quest.getXpReward();
        }
        return total;
    }

    public String exportHuntersCsv() {
        StringBuilder csv = new StringBuilder("id;nom;rang;experience;statut\n");
        for (HunterEntity hunter : hunterRepository.findAll()) {
            csv.append(hunter.getId()).append(";")
                    .append(hunter.getName()).append(";")
                    .append(hunter.getRank()).append(";")
                    .append(hunter.getExperience()).append(";")
                    .append(hunter.getStatus()).append("\n");
        }
        return csv.toString();
    }

    public String exportQuestsCsv() {
        StringBuilder csv = new StringBuilder("id;titre;danger;xp;or;statut\n");
        for (QuestEntity quest : questRepository.findAll()) {
            csv.append(quest.getId()).append(";")
                    .append(quest.getTitle()).append(";")
                    .append(quest.getDangerLevel()).append(";")
                    .append(quest.getXpReward()).append(";")
                    .append(quest.getGoldReward()).append(";")
                    .append(quest.getStatus()).append("\n");
        }
        return csv.toString();
    }

    public String buildSummary() {
        Map<String, Object> data = new HashMap<>();
        data.put("chasseurs", hunterRepository.count());
        data.put("quetes", questRepository.count());
        data.put("rangMoyen", averageRank());
        data.put("orEnAttente", totalGoldPending());
        data.put("xpDisponible", totalXpAvailable());
        lastReport = guildName + " - " + LocalDate.now().format(formatter) + " : " + data;
        lastReportCount++;
        return lastReport;
    }

    public String healthReport() {
        List<String> lines = new ArrayList<>();
        long available = hunterRepository.findAll().stream()
                .filter(hunter -> HunterStatus.AVAILABLE.name().equals(hunter.getStatus()))
                .count();
        lines.add("Chasseurs disponibles : " + available);
        lines.add("Chasseurs au total : " + hunterRepository.count());
        lines.add("Quêtes à faire : " + questRepository.findByStatus(QuestStatus.TODO).size());
        return String.join("\n", lines);
    }

    public boolean isGuildFull() {
        return hunterRepository.count() >= MAX_HUNTERS;
    }

    public boolean canRecruit(Hunter hunter) {
        return !isGuildFull() && hunter.getName() != null && hunter.getRank() >= 1;
    }

    private void notifyRecruitment(Hunter hunter) {
        System.out.println("Nouveau chasseur : " + hunter.getName());
    }

    private void notifyAssignment(Long hunterId, Quest quest) {
        System.out.println("Chasseur " + hunterId + " parti pour " + quest.getTitle());
    }

    private void notifyCompletion(Long questId) {
        System.out.println("Quête " + questId + " terminée");
    }

    public String getGuildName() {
        return guildName;
    }

    public String getLastReport() {
        return lastReport;
    }

    public int getLastReportCount() {
        return lastReportCount;
    }
}
