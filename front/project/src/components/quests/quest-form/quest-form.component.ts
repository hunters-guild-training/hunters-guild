import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import {Quest, HunterType} from "../../../models/quest.model";
import {QuestService} from "../../../services/quest.service";

@Component({
  selector: 'app-quest-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './quest-form.component.html',
  styleUrl: './quest-form.component.scss'
})
export class QuestFormComponent implements OnInit {
  isEditMode = signal<boolean>(false);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string>('');


    quest: Partial<Quest> = {
    title: '',
    description: '',
    dangerLevel: 1,
    hunterType : HunterType.MIXTE,
    status: "TODO",
    experienceReward: 0,
    goldReward: 0,
    hunterId: undefined,
  };

  hunterClasses = Object.values(HunterType);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private questService: QuestService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.loadQuest(Number(id));
    }
  }

  loadQuest(id: number): void {
    this.questService.getQuestById(id).subscribe({
      next: (quest) => {
        this.quest = quest;
      },
      error: (error) => {
        console.error('Error loading quest:', error);
        this.errorMessage.set('Erreur lors du chargement de la quete');
      }
    });
  }

  onSubmit(): void {
    if (!this.validateForm()) {
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    const operation = this.isEditMode()
      ? this.questService.updateQuest(this.quest.id!, this.quest as Quest)
      : this.questService.createQuest(this.quest);

    operation.subscribe({
      next: () => {
        this.router.navigate(['/quests']);
      },
      error: (error) => {
        console.error('Error saving hunter:', error);
        this.errorMessage.set('Erreur lors de l\'enregistrement');
        this.isLoading.set(false);
      }
    });
  }

  validateForm(): boolean {
    if (this.quest.title != undefined && !this.quest.title.trim()) {
      this.errorMessage.set('Le nom est requis');
      return false;
    }
    if (this.quest.dangerLevel != undefined && this.quest.dangerLevel < 1) {
      this.errorMessage.set('Le niveau doit être supérieur à 0');
      return false;
    }
    return true;
  }
}
