import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, map } from 'rxjs';


export interface MenuItem {
  id?: number;
  name: string;
  icon: string;
  route: string;
  orderNo: number;
  parentId?: number;
  isActive?: boolean;
  children?: MenuItem[];
  isExpanded?: boolean;
}

export interface CreateMenuRequest {
  name: string;
  icon: string;
  route: string;
  orderNo: number;
  parentId?: number | null;
}

export interface UpdateMenuRequest {
  id: number;
  name: string;
  icon: string;
  route: string;
  isActive: boolean;
}

export interface Role {
  id: number;
  name: string;
}

export interface ApiResponse<T> {
  status: number;
  isSuccess: boolean;
  isLogout: boolean;
  statusText: string;
  error: any;
  body: T;
}

@Injectable({
  providedIn: 'root'
})
export class MenuService {

 private apiUrl = 'http://10.0.2.69:5005/api/Menu';
  private menusSubject = new BehaviorSubject<MenuItem[]>([]);
  public menus$ = this.menusSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadMenus();
  }

  /**
   * Load all menus
   */
  loadMenus(): void {
    this.getMenus().subscribe(
      (menus) => {
        this.menusSubject.next(menus);
      },
      (error) => {
        console.error('Error loading menus:', error);
      }
    );
  }

  /**
   * Get all menus
   */
  getMenus(): Observable<MenuItem[]> {
    return this.http.get<MenuItem[]>(`${this.apiUrl}/GetMenus`);
  }

  /**
   * Create a new menu (parent or child)
   */
  createMenu(menu: CreateMenuRequest): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    return this.http.post<any>(`${this.apiUrl}/CreateMenu`, menu, { headers });
  }

  /**
   * Create multiple menus
   */
  createMenus(menus: CreateMenuRequest[]): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    return this.http.post<any>(`${this.apiUrl}/CreateMenu`, menus, { headers });
  }

  /**
   * Update menu details
   */
  updateMenu(menu: UpdateMenuRequest): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    // Wrap single menu in array as API expects array format
    return this.http.post<any>(`${this.apiUrl}/UpdateMenus`, [menu], { headers });
  }

  /**
   * Update multiple menus
   */
  updateMenus(menus: UpdateMenuRequest[]): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    return this.http.post<any>(`${this.apiUrl}/UpdateMenus`, menus, { headers });
  }

  /**
   * Delete a menu
   */
  deleteMenu(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/DeleteMenu/${id}`);
  }

  /**
   * Get menu by ID
   */
  getMenuById(id: number): Observable<MenuItem> {
    return this.http.get<ApiResponse<MenuItem>>(`${this.apiUrl}/GetMenuById?id=${id}`).pipe(
      map(response => {
        if (response.isSuccess && response.body) {
          return response.body;
        }
        throw new Error('Failed to fetch menu');
      })
    );
  }

  /**
   * Get parent menus
   */
  getParentMenus(): Observable<MenuItem[]> {
    return this.http.get<MenuItem[]>(`${this.apiUrl}/GetParentMenus`);
  }

  /**
   * Get child menus for a parent
   */
  getChildMenus(parentId: number): Observable<MenuItem[]> {
    return this.http.get<MenuItem[]>(`${this.apiUrl}/GetChildMenus/${parentId}`);
  }

  /**
   * Refresh menus in the service
   */
  refreshMenus(): void {
    this.loadMenus();
  }

  /**
   * Get current menus from subject
   */
  getCurrentMenus(): MenuItem[] {
    return this.menusSubject.value;
  }

  /**
   * Get roles for menu management
   */
  getRoles(): Observable<Role[]> {
    return this.http.get<ApiResponse<Role[]>>(`${this.apiUrl}/GetRoles`).pipe(
      map(response => {
        if (response.isSuccess && response.body) {
          return response.body;
        }
        return [];
      })
    );
  }

  /**
   * Get menus by role ID
   */
  getMenusByRole(roleId: number): Observable<MenuItem[]> {
    return this.http.get<ApiResponse<MenuItem[]>>(`${this.apiUrl}/GetMenuByRole?roleId=${roleId}`).pipe(
      map(response => {
        if (response.isSuccess && response.body) {
          return response.body;
        }
        return [];
      })
    );
  }
}

