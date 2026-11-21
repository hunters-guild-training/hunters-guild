import { Component, signal } from '@angular/core';
import {CommonModule} from '@angular/common';
import { FormsModule } from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import { AuthService } from '../../services/auth.service';
import {HttpClient, HttpParams} from "@angular/common/http";

@Component({
  selector: 'app-login',
  standalone: true,
    imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
    styleUrl: '../../style.scss'
})
export class LoginComponent {
  username = '';
  password = '';
  errorMessage = signal<string>('');
  isLoading = signal<boolean>(false);

  constructor(
    private authService: AuthService,
    private router: Router,
    private http: HttpClient
  ) {}



    login() {
        const body = new HttpParams()
            .set('username', this.username)
            .set('password', this.password);

        this.http.post('http://localhost:8080/login', body, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            withCredentials: true,
            observe: 'response'
        }).subscribe({
            next: () => this.router.navigate(['/quests']),
            error: () => alert('Identifiants incorrects')
        });
    }
}
