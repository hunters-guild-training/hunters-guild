import {Component, OnInit, output, signal} from '@angular/core';
import {CommonModule, NgOptimizedImage} from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import {Quest, HunterType} from "../../../models/quest.model";
import {QuestService} from "../../../services/quest.service";

@Component({
  selector: 'app-quest-modal',
  standalone: true,
    imports: [CommonModule, FormsModule, RouterModule, NgOptimizedImage],
  templateUrl: './quest-modal.component.html',
  styleUrl: './quest-modal.component.scss'
})
export class QuestModalComponent implements OnInit {
  availableQuests = signal<Quest[]>([]);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string>('');

  closeDetail = output<void>();
  questAssigned = output<number>();
  selectedQuestId: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private questService: QuestService
  ) {}

  ngOnInit(): void {
    this.openQuestModal();
  }

    openQuestModal(): void {
        this.questService.getAvailableQuests().subscribe({
            next: (quests) => {
                this.availableQuests.set(quests);
            },
            error: (error) => {
                console.error('Error loading available quests:', error);
            }
        });
    }

    selectQuest(questId: number) {
        this.selectedQuestId = questId;
    }

    onAssign() {
        if (this.selectedQuestId) {
            this.questAssigned.emit(this.selectedQuestId);
            this.onClose();
        }
    }

    onClose() {
        this.closeDetail.emit();
    }
}
