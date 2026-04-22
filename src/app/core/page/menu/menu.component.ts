import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { MenuService } from '../../service/menu.service';


interface MenuItem {
  id?: number;
  name: string;
  icon?: string;
  route?: string | null;
  orderNo?: number;
  parentId?: number | null;
  isActive?: boolean;
  children?: MenuItem[];
}

interface MenuUIModel extends MenuItem {
  childCount?: number;
  isExpanded?: boolean;
}

interface RoleOption {
  id: number;
  name: string;
}


@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.scss'
})
export class MenuComponent {

 
  // Data
  menus: MenuUIModel[] = [];
  roleOptions: RoleOption[] = [];
  availableIcons = [
    'bi-house', 'bi-gear', 'bi-person', 'bi-file', 'bi-graph-up', 'bi-shield', 
    'bi-database', 'bi-bell', 'bi-envelope', 'bi-chat', 'bi-settings', 'bi-user-circle',
    'bi-bookmark', 'bi-calendar', 'bi-download', 'bi-upload', 'bi-trash', 'bi-edit'
  ];
  
  // UI State
  isModalOpen = false;
  modalTitle = '';
  modalModule = 'Admin';
  editingMenuId: number | null = null;
  parentMenuId: number | null = null;
  isChildMode = false;
  searchText = '';
  selectedRoleId: number | null = null;
  isLoading = false;
  iconSearchText = '';
  
  // Form
  menuForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private toastr: ToastrService,
    private menuService: MenuService
  ) {
    this.initForm();
  }

  ngOnInit() {
    this.loadRoles();
  }

  // Initialize form
  initForm() {
    this.menuForm = this.fb.group({
      moduleName: ['', Validators.required],
      mainMenu: ['', [Validators.required, Validators.minLength(3)]],
      subMenu: ['', [Validators.required, Validators.minLength(3)]],
      routerLink: ['', Validators.required],
      icon: [''],
      menuOrder: [1, Validators.required],
      isActive: [true],
      deleteMenu: [false]
    });
  }

  // Load menus by role
  loadMenus(roleId: number) {
    if (!roleId) {
      this.toastr.warning('Please select a role', 'Warning');
      return;
    }

    this.isLoading = true;
    this.menuService.getMenusByRole(roleId).subscribe(
      (menus) => {
        // Build hierarchy with UI model properties
        this.menus = menus.map(menu => ({
          ...menu,
          isActive: menu.isActive ?? true,
          childCount: menu.children?.length || 0,
          isExpanded: false
        })) as MenuUIModel[];
        this.isLoading = false;
      },
      (error) => {
        console.error('Error loading menus:', error);
        this.isLoading = false;
        this.toastr.error('Failed to load menus', 'Error');
      }
    );
  }

  // Load roles from API
  loadRoles() {
    this.menuService.getRoles().subscribe(
      (roles: RoleOption[]) => {
        this.roleOptions = roles;
        if (roles.length > 0) {
          this.selectedRoleId = roles[0].id;
          this.modalModule = roles[0].name;
          this.loadMenus(roles[0].id);
        }
      },
      (error) => {
        console.error('Error loading roles:', error);
        this.toastr.error('Failed to load roles', 'Error');
      }
    );
  }

  // Handle role change
  onRoleChange(roleId: number | null) {
    if (!roleId) {
      this.toastr.warning('Please select a valid role', 'Warning');
      return;
    }
    this.selectedRoleId = roleId;
    const selectedRole = this.roleOptions.find(r => r.id === roleId);
    if (selectedRole) {
      this.modalModule = selectedRole.name;
    }
    this.loadMenus(roleId);
  }

  // Open add menu modal
  openAddMenuModal() {
    this.editingMenuId = null;
    this.parentMenuId = null;
    this.isChildMode = false;
    this.modalTitle = `Menu Creation`;
    this.menuForm.reset({ moduleName: this.modalModule });
    this.isModalOpen = true;
  }

  // Open add child menu modal
  openAddChildMenuModal(parentMenu: MenuUIModel) {
    this.editingMenuId = null;
    this.parentMenuId = parentMenu.id || null;
    this.isChildMode = true;
    this.modalTitle = `${this.modalModule} SubMenu Creation`;
    this.menuForm.reset({ moduleName: this.modalModule });
    this.isModalOpen = true;
  }

  // Open edit menu modal
  openEditMenuModal(menu: MenuUIModel) {
    this.editingMenuId = menu.id || null;
    
    if (!this.editingMenuId) {
      this.toastr.error('Invalid menu ID', 'Error');
      return;
    }

    // Determine if this is a child menu (has parentId)
    this.isChildMode = !!menu.parentId;
    this.parentMenuId = menu.parentId || null;

    // Fetch full menu details from API
    this.menuService.getMenuById(this.editingMenuId).subscribe(
      (menuData) => {
        this.modalTitle = `Edit Menu - ${menuData.name?.toUpperCase()}`;
        this.menuForm.patchValue({
          moduleName: this.modalModule,
          mainMenu: this.isChildMode ? '' : menuData.name,
          subMenu: this.isChildMode ? menuData.name : '',
          routerLink: menuData.route,
          menuOrder: menuData.orderNo || 1,
          icon: menuData.icon,
          isActive: menuData.isActive ?? true
        });
        this.isModalOpen = true;
      },
      (error) => {
        console.error('Error fetching menu details:', error);
        this.toastr.error('Failed to load menu details', 'Error');
      }
    );
  }

  // Save menu
  saveMenu() {
    // if (!this.menuForm.valid) {
    //   this.toastr.warning('Please fill all required fields', 'Validation Error');
    //   return;
    // }

    // // For child menus, icon is required
    // if (this.isChildMode && !this.menuForm.get('icon')?.value) {
    //   this.toastr.warning('Icon is required for child menus', 'Validation Error');
    //   return;
    // }

    const formValue = this.menuForm.value;
    this.isLoading = true;

    if (this.editingMenuId) {
      // Update existing menu - API expects only: id, name, icon, route, isActive
      const updateRequest = {
        id: this.editingMenuId,
        name: this.isChildMode ? formValue.subMenu : formValue.mainMenu,
        icon: formValue.icon || 'bi-file',
        route: formValue.routerLink,
        isActive: formValue.isActive
      };
      
      this.menuService.updateMenu(updateRequest).subscribe(
        (response) => {
          this.isLoading = false;
          this.toastr.success('Menu updated successfully', 'Success');
          this.closeModal();
          if (this.selectedRoleId) {
            this.loadMenus(this.selectedRoleId);
          }
        },
        (error) => {
          this.isLoading = false;
          console.error('Error updating menu:', error);
          this.toastr.error('Failed to update menu', 'Error');
        }
      );
    } else {
      // Create new menu - API expects: name, icon, route, orderNo, parentId
      const menuData = {
        name: this.isChildMode ? formValue.subMenu : formValue.mainMenu,
        route: formValue.routerLink,
        icon: formValue.icon || 'bi-file',
        orderNo: formValue.menuOrder || 1,
        parentId: 0 // API will treat 0 as null for parentId, meaning it's a main menu
      };
      
      this.menuService.createMenu(menuData).subscribe(
        (response) => {
          this.isLoading = false;
          this.toastr.success(this.isChildMode ? 'SubMenu created successfully' : 'Menu created successfully', 'Success');
          this.closeModal();
          if (this.selectedRoleId) {
            this.loadMenus(this.selectedRoleId);
          }
        },
        (error) => {
          this.isLoading = false;
          console.error('Error creating menu:', error);
          this.toastr.error('Failed to create menu', 'Error');
        }
      );
    }
  }

  // Delete menu
  deleteMenu(menu: MenuUIModel) {
    if (confirm(`Are you sure you want to delete "${menu.name}"?`)) {
      if (!menu.id) {
        this.toastr.error('Invalid menu ID', 'Error');
        return;
      }

      this.menuService.deleteMenu(menu.id).subscribe(
        (response) => {
          this.menus = this.menus.filter(m => m.id !== menu.id);
          this.toastr.success('Menu deleted successfully', 'Success');
          if (this.selectedRoleId) {
            this.loadMenus(this.selectedRoleId);
          }
        },
        (error) => {
          console.error('Error deleting menu:', error);
          this.toastr.error('Failed to delete menu', 'Error');
        }
      );
    }
  }

  // Toggle menu expansion
  toggleMenuExpand(index: number) {
    if (this.menus[index]) {
      this.menus[index].isExpanded = !this.menus[index].isExpanded;
    }
  }

  // Get filtered menus
  getFilteredMenus(): MenuUIModel[] {
    return this.menus.filter(menu => 
      menu.name.toLowerCase().includes(this.searchText.toLowerCase())
    );
  }

  // Clear search
  clearSearch() {
    this.searchText = '';
  }

  // Close modal
  closeModal() {
    this.isModalOpen = false;
    this.menuForm.reset();
    this.editingMenuId = null;
    this.parentMenuId = null;
    this.isChildMode = false;
    this.iconSearchText = '';
  }

  // Handle module change
  onModuleChange(event: any) {
    this.modalModule = event.target.value;
  }

  // Get filtered icons
  getFilteredIcons(): string[] {
    return this.availableIcons.filter(icon => 
      icon.toLowerCase().includes(this.iconSearchText.toLowerCase())
    );
  }

  // Select icon
  selectIcon(icon: string) {
    this.menuForm.patchValue({ icon });
  }
}

