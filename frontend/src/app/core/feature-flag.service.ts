import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FeatureFlag, FlagCheckResult } from './models';

@Injectable({ providedIn: 'root' })
export class FeatureFlagService {
  private http = inject(HttpClient);
  private readonly apiBase = 'http://localhost:5000/api/flags';

  list(): Observable<FeatureFlag[]> {
    return this.http.get<FeatureFlag[]>(this.apiBase);
  }

  create(payload: { key: string; enabled: boolean; description?: string }): Observable<FeatureFlag> {
    return this.http.post<FeatureFlag>(this.apiBase, payload);
  }

  update(id: string, patch: Partial<Pick<FeatureFlag, 'enabled' | 'description'>>): Observable<FeatureFlag> {
    return this.http.patch<FeatureFlag>(`${this.apiBase}/${id}`, patch);
  }

  delete(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiBase}/${id}`);
  }

  check(key: string): Observable<FlagCheckResult> {
    return this.http.post<FlagCheckResult>(`${this.apiBase}/check`, { key });
  }
}
