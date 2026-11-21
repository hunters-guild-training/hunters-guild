import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss'
})
export class LayoutComponent {
  user = this.authService.currentUser;
  isAdmin = computed(() => this.authService.isAdmin());

  constructor(public authService: AuthService) {}

  logout(): void {
    this.authService.logout();
  }
}
