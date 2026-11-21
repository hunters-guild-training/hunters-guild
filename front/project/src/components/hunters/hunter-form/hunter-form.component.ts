import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { HunterService } from '../../../services/hunter.service';
import { Hunter, HunterClass, HunterStatus } from '../../../models/hunter.model';

@Component({
  selector: 'app-hunter-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './hunter-form.component.html',
  styleUrl: './hunter-form.component.scss'
})
export class HunterFormComponent implements OnInit {
  isEditMode = signal<boolean>(false);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string>('');

    hunter: Partial<Hunter> = {
    name: '',
    hunterClass: HunterClass.WARRIOR,
    rank: 1,
    status: HunterStatus.AVAILABLE,
    strength: 0,
    mana: 0,
    experience: 0
  };

  hunterClasses = Object.values(HunterClass);
  hunterStatuses = Object.values(HunterStatus);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private hunterService: HunterService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.loadHunter(Number(id));
    }
  }

  loadHunter(id: number): void {
    this.hunterService.getHunterById(id).subscribe({
      next: (hunter) => {
        this.hunter = hunter;
      },
      error: (error) => {
        console.error('Error loading hunter:', error);
        this.errorMessage.set('Erreur lors du chargement de l\'aventurier');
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
      ? this.hunterService.updateHunter(this.hunter.id!, this.hunter as Hunter)
      : this.hunterService.createHunter(this.hunter);

    operation.subscribe({
      next: () => {
        this.router.navigate(['/hunters']);
      },
      error: (error) => {
        console.error('Error saving hunter:', error);
        this.errorMessage.set('Erreur lors de l\'enregistrement');
        this.isLoading.set(false);
      }
    });
  }

  validateForm(): boolean {
    if (this.hunter.name != undefined && !this.hunter.name.trim()) {
      this.errorMessage.set('Le nom est requis');
      return false;
    }
    if (this.hunter.rank != undefined && this.hunter.rank < 1) {
      this.errorMessage.set('Le niveau doit être supérieur à 0');
      return false;
    }
    return true;
  }
}
