import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';

export interface MenuMapping {
  id?: number;
  menuId: number;
  menuName?: string;
  roleId: number;
  roleName?: string;
  moduleName?: string;
  isActive?: boolean;
}

export interface CreateMenuMappingRequest {
  menuId: number;
  roleId: number;
}

@Injectable({
  providedIn: 'root'
})
export class MenumapService {
  private apiUrl = 'http://10.0.2.69:5005/api/MenuMapping';
  private mappingsSubject = new BehaviorSubject<MenuMapping[]>([]);
  public mappings$ = this.mappingsSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadMappings();
  }

  /**
   * Load all menu mappings
   */
  loadMappings(): void {
    this.getMappings().subscribe(
      (mappings) => {
        this.mappingsSubject.next(mappings);
      },
      (error) => {
        console.error('Error loading menu mappings:', error);
      }
    );
  }

  /**
   * Get all menu mappings
   */
  getMappings(): Observable<MenuMapping[]> {
    return this.http.get<MenuMapping[]>(`${this.apiUrl}/GetMenuMappings`);
  }

  /**
   * Create a new menu mapping
   */
  createMapping(mapping: CreateMenuMappingRequest): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    return this.http.post<any>(`${this.apiUrl}/CreateMenuMapping`, mapping, { headers });
  }

  /**
   * Create multiple menu mappings
   */
  createMappings(mappings: CreateMenuMappingRequest[]): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    return this.http.post<any>(`${this.apiUrl}/CreateMenuMapping`, mappings, { headers });
  }

  /**
   * Delete a menu mapping
   */
  deleteMapping(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/DeleteMenuMapping/${id}`);
  }

  /**
   * Get menu mappings by role
   */
  getMappingsByRole(roleId: number): Observable<MenuMapping[]> {
    return this.http.get<MenuMapping[]>(`${this.apiUrl}/GetMenuMappingsByRole/${roleId}`);
  }

  /**
   * Get menu mappings by menu
   */
  getMappingsByMenu(menuId: number): Observable<MenuMapping[]> {
    return this.http.get<MenuMapping[]>(`${this.apiUrl}/GetMenuMappingsByMenu/${menuId}`);
  }

  /**
   * Refresh mappings in the service
   */
  refreshMappings(): void {
    this.loadMappings();
  }

  /**
   * Get current mappings from subject
   */
  getCurrentMappings(): MenuMapping[] {
    return this.mappingsSubject.value;
  }
}
