package com.hunters.guild.hunterGuild.repository;

import com.hunters.guild.hunterGuild.domain.dto.QuestStatus;
import com.hunters.guild.hunterGuild.entity.QuestEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuestRepository extends JpaRepository<QuestEntity, Long>  {

    List<QuestEntity> findByStatus(QuestStatus status);
}
