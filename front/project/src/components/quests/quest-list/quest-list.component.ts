import { Component, OnInit, signal } from '@angular/core';
import {CommonModule, NgOptimizedImage} from '@angular/common';
import { RouterModule } from '@angular/router';
import { QuestService } from '../../../services/quest.service';
import { Quest } from '../../../models/quest.model';
import {HunterService} from "../../../services/hunter.service";
import {Hunter} from "../../../models/hunter.model";
import {forkJoin} from "rxjs";

@Component({
  selector: 'app-quest-list',
  standalone: true,
    imports: [CommonModule, RouterModule, NgOptimizedImage],
  templateUrl: './quest-list.component.html',
    styleUrl: '../../../style.scss'
})
export class QuestListComponent implements OnInit {
  quests = signal<Quest[]>([]);
  hunters : Hunter[] = [];

  isLoading = signal<boolean>(true);

  constructor(private questService: QuestService, private hunterService : HunterService) { }

  ngOnInit(): void {
    this.loadQuests();
  }

  loadQuests(): void {
      forkJoin({
          quests: this.questService.getAllQuests(),
          hunters: this.hunterService.getAllHunters()
      }).subscribe({
          next: ({ quests, hunters}) => {
              this.quests.set(quests);
              this.hunters = hunters;
              this.isLoading.set(false);
          },
          error: (error) => {
              console.error('Erreur lors du chargement des quetes :', error);
          }
      });
  }

    getHunterName(hunterId: number): string {
        return this.hunters.find(h => h.id === hunterId)?.name || 'Non assigné';
    }

  getDifficultyClass(difficulty: number): string {
      if (difficulty <= 5) {
          return 'difficulty-easy';
      } else if (difficulty <= 10) {
          return 'difficulty-medium';
      } else if (difficulty <= 15) {
          return 'difficulty-hard';
      } else {
          return 'difficulty-legendary';
      }
  }
}
