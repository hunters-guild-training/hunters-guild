import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Quest } from '../models/quest.model';
import {Hunter} from "../models/hunter.model";

@Injectable({
  providedIn: 'root'
})
export class QuestService {
  private readonly API_URL = 'http://localhost:8080/api/quests';

  constructor(private http: HttpClient) {}

  getAllQuests(): Observable<Quest[]> {
    return this.http.get<Quest[]>(this.API_URL);
  }

  getAvailableQuests(): Observable<Quest[]> {
    return this.http.get<Quest[]>(`${this.API_URL}/available`);
  }

  getQuestById(id: number): Observable<Quest> {
    return this.http.get<Quest>(`${this.API_URL}/${id}`);
  }

  createQuest(quest: Partial<Quest>): Observable<Quest> {
    return this.http.post<Quest>(this.API_URL, quest);
  }

  updateQuest(id: number, quest: Quest): Observable<Quest> {
    return this.http.patch<Quest>(`${this.API_URL}/${id}`, quest);
  }

  assignQuest(hunterId: number, questId: number): Observable<Quest> {
    return this.http.post<Quest>(`${this.API_URL}/assign/`, {"questId" : questId, "hunterId" : hunterId});
  }

  completeQuest(questId : number): Observable<Quest> {
     return this.http.patch<Quest>(`${this.API_URL}/${questId}/complete`, {});
  }
}
