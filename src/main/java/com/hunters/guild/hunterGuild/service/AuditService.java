package com.hunters.guild.hunterGuild.service;

import com.hunters.guild.hunterGuild.domain.dto.AuditReport;
import com.hunters.guild.hunterGuild.domain.dto.QuestStatus;
import com.hunters.guild.hunterGuild.entity.QuestEntity;
import com.hunters.guild.hunterGuild.repository.QuestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AuditService {

    @Autowired
    private QuestRepository questRepository;

    public AuditReport getAuditReport() {
        Map<String, Integer> goldByHunter = new HashMap<>();
        List<QuestEntity> doneQuests = questRepository.findByStatus(QuestStatus.DONE);

        for (QuestEntity quest : doneQuests) {
            String name = quest.getHunter().getName();
            if (goldByHunter.containsKey(name)) {
                goldByHunter.put(name, goldByHunter.get(name) + quest.getGoldReward());
            } else {
                goldByHunter.put(name, quest.getGoldReward());
            }
        }

        Map.Entry<String, Integer> best = goldByHunter.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .orElse(null);

        int totalGold = 0;
        for (Integer gold : goldByHunter.values()) {
            totalGold += gold;
        }
        double averageGold = goldByHunter.isEmpty() ? 0 : (double) totalGold / goldByHunter.size();

        AuditReport report = new AuditReport();
        report.setBestHunterName(best.getKey());
        report.setTotalGoldEarned(best.getValue());
        return report;
    }
}
