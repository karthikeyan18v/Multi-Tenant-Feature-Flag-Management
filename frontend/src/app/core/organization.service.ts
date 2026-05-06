import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Organization, PublicOrganization } from './models';

@Injectable({ providedIn: 'root' })
export class OrganizationService {
  private http = inject(HttpClient);
  private readonly apiBase = 'http://localhost:5000/api/organizations';

  list(): Observable<Organization[]> {
    return this.http.get<Organization[]>(this.apiBase);
  }

  listPublic(): Observable<PublicOrganization[]> {
    return this.http.get<PublicOrganization[]>(`${this.apiBase}/public`);
  }

  create(name: string, slug: string): Observable<Organization> {
    return this.http.post<Organization>(this.apiBase, { name, slug });
  }
}
