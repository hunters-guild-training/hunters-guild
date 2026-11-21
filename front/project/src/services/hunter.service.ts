import { Injectable } from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import { Observable } from 'rxjs';
import { Hunter } from '../models/hunter.model';

@Injectable({
  providedIn: 'root'
})
export class HunterService {
  private readonly API_URL = 'http://localhost:8080/api/hunters';

  constructor(private http: HttpClient) {}

  getAllHunters(): Observable<Hunter[]> {
    return this.http.get<Hunter[]>(this.API_URL);
  }

  getHunterById(id: number): Observable<Hunter> {
    return this.http.get<Hunter>(`${this.API_URL}/${id}`);
  }

  createHunter(hunter: Partial<Hunter>): Observable<Hunter> {
    return this.http.post<Hunter>(this.API_URL, hunter);
  }

  updateHunter(id: number, hunter: Hunter): Observable<Hunter> {
    return this.http.patch<Hunter>(`${this.API_URL}/${id}`, hunter);
  }

  deleteHunter(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/dismiss?id=${id}`);
  }

  unassignQuest(hunterId: number): Observable<Hunter> {
    return this.http.post<Hunter>(`${this.API_URL}/${hunterId}/unassign-quest`, {});
  }
}
