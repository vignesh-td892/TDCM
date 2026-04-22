import { Component , OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MenuService, MenuItem } from '../../service/menu.service';
import { MenumapService, MenuMapping, CreateMenuMappingRequest } from '../../service/menumap.service';
import { ToastrService } from 'ngx-toastr';
import { PageWrapperComponent } from '../../../shared/components/page-wrapper/page-wrapper.component';
import { ProCardComponent } from '../../../shared/components/pro-card/pro-card.component';

@Component({
  selector: 'app-menumapping',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, PageWrapperComponent, ProCardComponent],
  templateUrl: './menumapping.component.html',
  styleUrl: './menumapping.component.scss'
})
export class MenumappingComponent implements OnInit {

   mappings: MenuMapping[] = [];
  filteredMappings: MenuMapping[] = [];
  menus: MenuItem[] = [];
  roles: any[] = [];
  
  selectedModule = 'Admin';
  selectedRole = '';
  searchText = '';
  isModalOpen = false;
  isLoading = false;
  editingMappingId: number | null = null;

  // Form
  mappingForm!: FormGroup;

  constructor(
    private menuService: MenuService,
    private mappingService: MenumapService,
    private fb: FormBuilder,
    private toastr: ToastrService
  ) {
    this.initializeForm();
  }

  ngOnInit() {
    this.loadMenus();
    this.loadMappings();
    this.loadRoles();
  }

  initializeForm() {
    this.mappingForm = this.fb.group({
      menuId: ['', Validators.required],
      roleId: ['', Validators.required]
    });
  }

  loadMenus() {
    this.menuService.getMenus().subscribe(
      (menus) => {
        this.menus = menus;
      },
      (error) => {
        console.error('Error loading menus:', error);
      }
    );
  }

  loadMappings() {
    this.isLoading = true;
    this.mappingService.getMappings().subscribe(
      (mappings) => {
        this.mappings = mappings;
        this.filterMappings();
        this.isLoading = false;
      },
      (error) => {
        console.error('Error loading mappings:', error);
        this.toastr.error('Failed to load menu mappings', 'Error');
        this.isLoading = false;
      }
    );
  }

  loadRoles() {
    // In a real application, this would come from a role service
    // For now, we'll use sample roles
    this.roles = [
      { id: 1, name: 'Admin' },
      { id: 2, name: 'Manager' },
      { id: 3, name: 'User' },
      { id: 4, name: 'SuperAdmin' }
    ];
  }

  filterMappings() {
    let filtered = this.mappings;

    if (this.selectedRole) {
      filtered = filtered.filter(m => m.roleId === parseInt(this.selectedRole));
    }

    if (this.searchText) {
      filtered = filtered.filter(m => 
        m.menuName?.toLowerCase().includes(this.searchText.toLowerCase()) ||
        m.roleName?.toLowerCase().includes(this.searchText.toLowerCase())
      );
    }

    this.filteredMappings = filtered;
  }

  onSearch(value: string) {
    this.searchText = value;
    this.filterMappings();
  }

  onRoleChange() {
    this.filterMappings();
  }

  clearFilters() {
    this.searchText = '';
    this.selectedRole = '';
    this.filterMappings();
  }

  openAddMappingModal() {
    this.editingMappingId = null;
    this.mappingForm.reset();
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
    this.mappingForm.reset();
    this.editingMappingId = null;
  }

  saveMapping() {
    if (!this.mappingForm.valid) {
      this.toastr.warning('Please select both menu and role', 'Validation Error');
      return;
    }

    const formValue = this.mappingForm.value;
    this.isLoading = true;

    const createRequest: CreateMenuMappingRequest = {
      menuId: formValue.menuId,
      roleId: formValue.roleId
    };

    this.mappingService.createMapping(createRequest).subscribe(
      (response) => {
        this.toastr.success('Menu mapping created successfully', 'Success');
        this.closeModal();
        this.loadMappings();
        this.isLoading = false;
      },
      (error) => {
        console.error('Error creating menu mapping:', error);
        this.toastr.error('Failed to create menu mapping', 'Error');
        this.isLoading = false;
      }
    );
  }

  deleteMapping(id: number | undefined) {
    if (!id) return;
    
    if (!confirm('Are you sure you want to delete this menu mapping?')) {
      return;
    }

    this.isLoading = true;
    this.mappingService.deleteMapping(id).subscribe(
      (response) => {
        this.toastr.success('Menu mapping deleted successfully', 'Success');
        this.loadMappings();
        this.isLoading = false;
      },
      (error) => {
        console.error('Error deleting menu mapping:', error);
        this.toastr.error('Failed to delete menu mapping', 'Error');
        this.isLoading = false;
      }
    );
  }

  getMenuName(menuId: number): string {
    const menu = this.menus.find(m => m.id === menuId);
    return menu?.name || '';
  }

  getRoleName(roleId: number): string {
    const role = this.roles.find(r => r.id === roleId);
    return role?.name || '';
  }
}

