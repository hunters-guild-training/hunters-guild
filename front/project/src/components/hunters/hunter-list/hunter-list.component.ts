import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HunterService } from '../../../services/hunter.service';
import { AuthService } from '../../../services/auth.service';
import { Hunter, HunterStatus } from '../../../models/hunter.model';
import {HunterDetailComponent} from "../hunter-detail/hunter-detail.component";

@Component({
  selector: 'app-hunter-list',
  standalone: true,
    imports: [CommonModule, RouterModule, HunterDetailComponent],
  templateUrl: './hunter-list.component.html',
  styleUrl: '../../../style.scss'
})
export class HunterListComponent implements OnInit {
  hunters = signal<Hunter[]>([]);
  isLoading = signal<boolean>(true);
  isAdmin = this.authService.isAdmin();

  HunterStatus = HunterStatus;

  selectedHunterId = signal<number | null>(null);

  constructor(
    private hunterService: HunterService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadHunters();
  }

  loadHunters(): void {
    this.isLoading.set(true);
    this.hunterService.getAllHunters().subscribe({
      next: (hunters) => {
        this.hunters.set(hunters);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading hunters:', error);
        this.isLoading.set(false);
      }
    });
  }

    deleteHunter(id: number | undefined): void {

        if (confirm('Êtes-vous sûr de vouloir retirer cet aventurier de la guilde?') && id != null) {
            this.hunterService.deleteHunter(id).subscribe({
                next: () => {
                    this.loadHunters();
                },
                error: (error) => {
                    console.error('Error deleting hunter:', error);
                    alert('Erreur lors de la suppression');
                }
            });
        }
    }

  getStatusLabel(status: HunterStatus): string {
    switch (status) {
      case HunterStatus.AVAILABLE:
        return 'Disponible';
      case HunterStatus.BUSY:
        return 'En mission';
      case HunterStatus.INJURED:
        return 'Blessé';
      default:
        return status;
    }
  }

    openDetail(id: number) {
        this.selectedHunterId.set(id)
    }

    closeDetail() {
        this.selectedHunterId.set(null);console.log("rr");
    }

    onHunterUpdated(updatedHunter: Hunter) {
        // Mettre à jour le signal avec le nouveau tableau
        this.hunters.update(currentHunters =>
            currentHunters.map(h =>
                h.id === updatedHunter.id ? updatedHunter : h
            )
        );
    }
}
