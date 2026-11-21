import {Component, input, OnInit, output, signal} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute, Router, RouterModule} from '@angular/router';
import {HunterService} from '../../../services/hunter.service';
import {QuestService} from '../../../services/quest.service';
import {AuthService} from '../../../services/auth.service';
import {Hunter, HunterStatus} from '../../../models/hunter.model';
import {Quest} from '../../../models/quest.model';
import {QuestModalComponent} from "../../quests/quest-modal/quest-modal.component";

@Component({
  selector: 'app-hunter-detail',
  standalone: true,
    imports: [CommonModule, RouterModule, QuestModalComponent],
  templateUrl: './hunter-detail-modal.component.html',
  styleUrl: './hunter-detail.component.css'
})
export class HunterDetailComponent implements OnInit {
  hunter = signal<Hunter | null>(null);
  currentQuest = signal<Quest | null>(null);
  availableQuests = signal<Quest[]>([]);
  isLoading = signal<boolean>(true);
  showQuestModal = signal<boolean>(false);
  isAdmin = this.authService.isAdmin();

  id = input.required<number>();
  closeDetail = output<void>();
  hunterUpdated = output<Hunter>();

  selectedHunterId = signal<number | null>(null);

  HunterStatus = HunterStatus;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private hunterService: HunterService,
    private questService: QuestService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadHunter(this.id());
  }

  loadHunter(id: number): void {
    this.isLoading.set(true);
    this.hunterService.getHunterById(id).subscribe({
      next: (hunter) => {
        this.hunter.set(hunter);
        if(this.hunter()?.quests != null){
            this.currentQuest.set(this.hunter()!.quests[0]);
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading hunter:', error);
        this.isLoading.set(false);
      }
    });
  }

    onClose() {
        this.closeDetail.emit();
    }

  openQuestModal(): void {
    this.questService.getAvailableQuests().subscribe({
      next: (quests) => {
        this.availableQuests.set(quests);
        this.showQuestModal.set(true);
      },
      error: (error) => {
        console.error('Error loading available quests:', error);
      }
    });
      this.openQuestAssignment(this.hunter()!.id);
  }

  completeQuest(questId: number): void {
    this.questService.completeQuest(questId).subscribe({
        next: (quest) => {
            this.hunter()!.status = HunterStatus.AVAILABLE;
            this.loadHunter(this.id());
            this.hunterUpdated.emit(this.hunter()!);
            this.currentQuest.set(null);
        }
    })
  }

  getStatusLabel(status: HunterStatus): string {
    switch (status) {
      case HunterStatus.AVAILABLE:
        return 'Disponible';
      case HunterStatus.BUSY:
        return 'En mission';
      case HunterStatus.INJURED:
        return 'Au repos';
      default:
        return status;
    }
  }

  getStatusClass(status: HunterStatus): string {
    switch (status) {
      case HunterStatus.AVAILABLE:
        return 'status-available';
      case HunterStatus.BUSY:
        return 'status-on-quest';
      case HunterStatus.INJURED:
        return 'status-INJURED';
      default:
        return '';
    }
  }

    openQuestAssignment(id: number) {
        this.selectedHunterId.set(id)
    }

    closeAssignQuest() {
        this.selectedHunterId.set(null);
    }

    onQuestAssigned(questId: number) {
        this.questService.assignQuest(this.selectedHunterId()!, questId).subscribe({
            next: (quest) => {
                this.hunter()!.status = HunterStatus.BUSY;
                this.loadHunter(this.id());
                this.currentQuest.set(quest);
                this.hunterUpdated.emit(this.hunter()!);
            }
        });
    }

}
