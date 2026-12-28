package com.hunters.guild.hunterGuild.service;

import com.hunters.guild.hunterGuild.domain.dto.HunterStatus;
import com.hunters.guild.hunterGuild.domain.dto.Quest;
import com.hunters.guild.hunterGuild.domain.dto.QuestStatus;
import com.hunters.guild.hunterGuild.entity.HunterEntity;
import com.hunters.guild.hunterGuild.entity.QuestEntity;
import com.hunters.guild.hunterGuild.mapper.QuestMapper;
import com.hunters.guild.hunterGuild.repository.HunterRepository;
import com.hunters.guild.hunterGuild.repository.QuestRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Tests unitaires de référence sur les règles d'affectation d'une quête.
 * Ils décrivent le comportement ACTUEL qu'on veut conserver pendant un refactoring.
 * Ils ne couvrent volontairement pas tout : à vous de dire ce qui manque.
 */
@ExtendWith(MockitoExtension.class)
class QuestServiceTest {

    private static final long HUNTER_ID = 1L;
    private static final long QUEST_ID = 10L;

    @InjectMocks
    private QuestService questService;

    @Mock
    private QuestRepository questRepository;

    @Mock
    private HunterRepository hunterRepository;

    @Mock
    private QuestMapper questMapper;

    // ---------- outils de construction ----------

    private HunterEntity hunter(String hunterClass, int rank, int experience) {
        HunterEntity hunter = new HunterEntity();
        hunter.setId(HUNTER_ID);
        hunter.setName("Geralt");
        hunter.setHunterClass(hunterClass);
        hunter.setRank(rank);
        hunter.setExperience(experience);
        hunter.setStatus(HunterStatus.AVAILABLE.name());
        return hunter;
    }

    private QuestEntity quest(int dangerLevel) {
        QuestEntity quest = new QuestEntity();
        quest.setId(QUEST_ID);
        quest.setTitle("Noyeurs du marais");
        quest.setDangerLevel(dangerLevel);
        quest.setStatus(QuestStatus.TODO);
        return quest;
    }

    private void givenHunterAndQuest(HunterEntity hunter, QuestEntity quest) {
        when(hunterRepository.findById(HUNTER_ID)).thenReturn(Optional.of(hunter));
        when(questRepository.findById(QUEST_ID)).thenReturn(Optional.of(quest));
    }

    // ---------- existence et état ----------

    @Test
    void assignQuest_chasseurInconnu_lanceEntityNotFound() {
        when(hunterRepository.findById(HUNTER_ID)).thenReturn(Optional.empty());

        assertThrows(EntityNotFoundException.class, () -> questService.assignQuest(HUNTER_ID, QUEST_ID));
    }

    @Test
    void assignQuest_queteInconnue_lanceEntityNotFound() {
        when(hunterRepository.findById(HUNTER_ID)).thenReturn(Optional.of(hunter("Warrior", 3, 0)));
        when(questRepository.findById(QUEST_ID)).thenReturn(Optional.empty());

        assertThrows(EntityNotFoundException.class, () -> questService.assignQuest(HUNTER_ID, QUEST_ID));
    }

    @Test
    void assignQuest_chasseurOccupe_estRefuse() {
        HunterEntity busy = hunter("Warrior", 3, 0);
        busy.setStatus(HunterStatus.BUSY.name());
        givenHunterAndQuest(busy, quest(1));

        assertThrows(IllegalStateException.class, () -> questService.assignQuest(HUNTER_ID, QUEST_ID));
        verify(questRepository, never()).save(any());
    }

    @Test
    void assignQuest_queteDejaPriseEnCharge_estRefusee() {
        QuestEntity taken = quest(1);
        taken.setStatus(QuestStatus.PENDING);
        givenHunterAndQuest(hunter("Warrior", 3, 0), taken);

        assertThrows(IllegalStateException.class, () -> questService.assignQuest(HUNTER_ID, QUEST_ID));
        verify(questRepository, never()).save(any());
    }

    // ---------- chasseur trop faible : rang + 2 < danger ----------

    @Test
    void isHunterTooWeak_limiteExacte_nEstPasTropFaible() {
        // rang 3 + 2 = 5 : une quête de danger 5 reste accessible
        assertFalse(questService.isHunterTooWeak(hunter("Warrior", 3, 0), quest(5)));
    }

    @Test
    void isHunterTooWeak_unCranAuDessus_estTropFaible() {
        assertTrue(questService.isHunterTooWeak(hunter("Warrior", 3, 0), quest(6)));
    }

    @Test
    void assignQuest_chasseurTropFaible_estRefuseSansRienSauver() {
        givenHunterAndQuest(hunter("Warrior", 1, 0), quest(5));

        assertThrows(IllegalArgumentException.class, () -> questService.assignQuest(HUNTER_ID, QUEST_ID));
        verify(hunterRepository, never()).save(any());
        verify(questRepository, never()).save(any());
    }

    // ---------- exigences des quêtes dangereuses ----------

    @Test
    void assignQuest_queteElite_experienceInsuffisante_estRefusee() {
        // rang 8 : assez fort pour le danger 10, mais XP < 20
        givenHunterAndQuest(hunter("Warrior", 8, 19), quest(10));

        assertThrows(IllegalArgumentException.class, () -> questService.assignQuest(HUNTER_ID, QUEST_ID));
    }

    @Test
    void assignQuest_queteElite_experienceSuffisante_estAcceptee() {
        QuestEntity elite = quest(10);
        givenHunterAndQuest(hunter("Warrior", 8, 20), elite);
        when(questRepository.save(elite)).thenReturn(elite);

        questService.assignQuest(HUNTER_ID, QUEST_ID);

        assertEquals(QuestStatus.PENDING, elite.getStatus());
    }

    @Test
    void assignQuest_queteDangereuse_mageSansAssezDeMana_estRefuse() {
        HunterEntity mage = hunter("Mage", 5, 0);
        mage.setMana(9);
        givenHunterAndQuest(mage, quest(6));

        assertThrows(IllegalArgumentException.class, () -> questService.assignQuest(HUNTER_ID, QUEST_ID));
    }

    @Test
    void assignQuest_queteDangereuse_mageSansManaRenseigne_estRefuse() {
        givenHunterAndQuest(hunter("Mage", 5, 0), quest(6));

        assertThrows(IllegalArgumentException.class, () -> questService.assignQuest(HUNTER_ID, QUEST_ID));
    }

    @Test
    void assignQuest_queteDangereuse_mageAvecAssezDeMana_estAccepte() {
        HunterEntity mage = hunter("Mage", 5, 0);
        mage.setMana(10);
        QuestEntity dangerous = quest(6);
        givenHunterAndQuest(mage, dangerous);
        when(questRepository.save(dangerous)).thenReturn(dangerous);

        questService.assignQuest(HUNTER_ID, QUEST_ID);

        assertEquals(QuestStatus.PENDING, dangerous.getStatus());
    }

    @Test
    void assignQuest_queteDangereuse_guerrierSansAssezDeForce_estRefuse() {
        HunterEntity warrior = hunter("Warrior", 5, 0);
        warrior.setStrength(4);
        givenHunterAndQuest(warrior, quest(6));

        assertThrows(IllegalArgumentException.class, () -> questService.assignQuest(HUNTER_ID, QUEST_ID));
    }

    @Test
    void assignQuest_queteDangereuse_guerrierAvecAssezDeForce_estAccepte() {
        HunterEntity warrior = hunter("Warrior", 5, 0);
        warrior.setStrength(5);
        QuestEntity dangerous = quest(6);
        givenHunterAndQuest(warrior, dangerous);
        when(questRepository.save(dangerous)).thenReturn(dangerous);

        questService.assignQuest(HUNTER_ID, QUEST_ID);

        assertEquals(QuestStatus.PENDING, dangerous.getStatus());
    }

    // ---------- cas nominal ----------

    @Test
    void assignQuest_casNominal_occupeLeChasseurEtPassePuisLaQueteEnPending() {
        HunterEntity warrior = hunter("Warrior", 3, 0);
        QuestEntity easy = quest(2);
        givenHunterAndQuest(warrior, easy);
        when(questRepository.save(easy)).thenReturn(easy);
        Quest expected = org.mockito.Mockito.mock(Quest.class);
        when(questMapper.toDomain(easy)).thenReturn(expected);

        Quest result = questService.assignQuest(HUNTER_ID, QUEST_ID);

        assertSame(expected, result);
        assertEquals(HunterStatus.BUSY.name(), warrior.getStatus());
        assertSame(warrior, easy.getHunter());
        assertEquals(QuestStatus.PENDING, easy.getStatus());
        verify(hunterRepository).save(warrior);
        verify(questRepository).save(easy);
    }

    // ---------- fin de quête ----------

    @Test
    void completeQuest_libereLeChasseurEtLuiDonneSonExperience() {
        HunterEntity warrior = hunter("Warrior", 3, 10);
        warrior.setStatus(HunterStatus.BUSY.name());
        QuestEntity done = quest(2);
        done.setXpReward(30);
        done.setHunter(warrior);
        when(questRepository.findById(QUEST_ID)).thenReturn(Optional.of(done));
        when(hunterRepository.findById(HUNTER_ID)).thenReturn(Optional.of(warrior));

        questService.completeQuest(QUEST_ID);

        assertEquals(QuestStatus.DONE, done.getStatus());
        assertEquals(HunterStatus.AVAILABLE.name(), warrior.getStatus());
        assertEquals(40, warrior.getExperience());
        assertEquals(3, warrior.getRank());
    }

    @Test
    void completeQuest_atteindre100Xp_faitMonterDeRang() {
        HunterEntity warrior = hunter("Warrior", 3, 90);
        QuestEntity done = quest(2);
        done.setXpReward(10);
        done.setHunter(warrior);
        when(questRepository.findById(QUEST_ID)).thenReturn(Optional.of(done));
        when(hunterRepository.findById(HUNTER_ID)).thenReturn(Optional.of(warrior));

        questService.completeQuest(QUEST_ID);

        assertEquals(4, warrior.getRank());
        assertEquals(0, warrior.getExperience());
    }
}
