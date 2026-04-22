import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { NgSelectModule } from '@ng-select/ng-select';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { UserService } from '../services/user.service';
import { Observable } from 'rxjs';
import { SharedService } from '../services/shared.service';
import { ToastrService } from 'ngx-toastr';
import { LoadingService } from '../loading.service';
import { DprService } from '../services/dpr.service';
import { an } from '@fullcalendar/core/internal-common';
interface Employee {
  id: number;
  personNumberTdc: string;
  recordNo: string;
  isActive: boolean;
  engFullNameTdc: string;
  departmentManpower: string;
  positionEmd: string;
  actualPosition: any;
  gradeManpower: string;
  roleId: number;
  profile: string;
  roleName: string;
  // assignedAt:any;
  assignedAt?: Date;
  name: string;
  selected: boolean;  // Add the selected field
  updatedDate: any;
  category: any;
  type: any;
  [key: string]: any;
}

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, CommonModule, NgSelectModule],
  templateUrl: './admin-panel.component.html',
  styleUrl: './admin-panel.component.scss'
})


export class AdminPanelComponent {
  adminForm!: FormGroup;
  selectedEmployeeType: any = '';
  selectedProject: any;
  selectedProjectId: any;
  projectTypes: string[] = ['Internal', 'External', 'Client', 'Research'];
  ModuleTypes: string[] = ['DPR', 'MIR', 'FIR'];
  noEmp: boolean = false;
  projects: any[] = [];
  searchQuery = '';
  selectAll: boolean = false;
  isEmployeeSelected: boolean = false;
  userRole: any;
  personNumber: any;
  isSuperAdmin: boolean = false;
  sortColumn: string = 'personNumberTdc';
  sortDirection: 'asc' | 'desc' = 'asc';
  roleName: any;
  filters: any = {
    empId: '',
    empName: '',
    department: '',
    position: '',
    category: '',
    type: '',
    roleName: '',
    assignedAt: ''
  };
  isFiltering: boolean = false;
  displayFilter: boolean = false;
  showDropdown: boolean = false;

  employeeTypes = [
    { id: 2, name: 'Project-Manager', selected: false, disables: false },
    { id: 3, name: 'Construction-Manager', selected: false, disables: false },
    { id: 4, name: 'QAQC-Manager', selected: false, disabled: false },
    { id: 7, name: 'QS-Engineer', selected: false, disabled: true },
    { id: 6, name: 'QAQC-Engineer', selected: false, disabled: true },
    { id: 5, name: 'Site-Engineer', selected: false, disabled: true },

  ].map(employeeType => ({
    ...employeeType,
    disabled: employeeType.disabled === undefined ? false : employeeType.disabled
  }));
  assignedEmployees: Employee[] = [
    // { id: '600102', name: 'Ahmed, Adel Salama Hassan', profile: 'profile1.jpg', Department: 'Contruction', position: '1350310025 - 0 - Electrical Supervisor', GradeManPower: 'Technician', role: 'Employee', project: 'Project X', shift: 'Day' ,selected:false},
    // { id: '600103', name: 'Abdallah, Gamal Abdelmawla Ali', profile: 'profile2.jpg', Department: 'Construction', position: '1350310025 - 0 - Electrical Supervisor', GradeManPower: 'Driver', role: 'Employee', project: 'Project Y', shift: 'Night',selected:false },
    // Add more entries as needed
  ];

  currentTab: string = 'unassigned';
  statusCode: any;
  pageSizes = [10, 25, 50, 100]; // Options for dropdown
  pageSize = 10; // Default page size
  currentPage = 1;
  disciplineList: any = [];
  selectedType: string = '';
  selectedDiscipline: string = '';
  constructor(private fb: FormBuilder, private adminService: AdminService,
    private commonService: CommonService, private userService: UserService,
    private sharedService: SharedService, private toastr: ToastrService,
    private cdr: ChangeDetectorRef,
    private loadingServise: LoadingService, private dprService: DprService
  ) {
    this.adminForm = this.fb.group({
      id: [''],
      role: [''],
      module: [''],
      projectType: [''],
      screen: [''],
      report: [''],
      enable: [false],
      disable: [false],
    });

  }

  ngOnInit(): void {
    this.roleName = sessionStorage.getItem('roleName');
    this.getAllProjects();
    this.fetchDisciplines();
    if (this.roleName == 'Super Admin') {
      this.getAllEmployees();

    } else {
      this.getEmpforcm();
    }
    this.getUserType();
    const project = sessionStorage.getItem('projectName');
    const Id = sessionStorage.getItem('projectNumber');
    if (this.roleName !== 'Super Admin') {
      this.selectedProject = project;
    }
    this.selectedProjectId = Id ? Id : 0;
    if (this.userRole == 'Project Manager') {
      this.employeeTypes = [
        { id: 3, name: 'Construction Manager', selected: false, disabled: false },
        { id: 4, name: 'QAQC-Manager', selected: false, disabled: false },
        // { id: 4, name: 'QS-Manager', selected: false, disabled: false },
        // { id: 5, name: 'Site-Engineer', selected: false, disabled: false },
        // { id: 2, name: 'Project-Manager', selected: false },
      ].map(employeeType => ({
        ...employeeType,
        disabled: employeeType.disabled === undefined ? false : employeeType.disabled
      }));
      //console.log('projectId',this.selectedProjectId);
    } else if (this.userRole == 'Construction Manager') {
      this.employeeTypes = [
        // { id: 4, name: 'QAQC-Manager', selected: false, disabled: false },
        { id: 5, name: 'Site-Engineer', selected: false, disabled: false },
        { id: 6, name: 'QAQC-Engineer', selected: false, disabled: false },
        { id: 7, name: 'QS-Engineer', selected: false, disabled: false },
      ].map(employeeType => ({
        ...employeeType,
        disabled: employeeType.disabled === undefined ? false : employeeType.disabled
      }));
      const project = sessionStorage.getItem('projectName');
      this.selectedProject = project;
    } else if (this.userRole == 'QAQC Manager') {
      this.employeeTypes = [
        { id: 6, name: 'QAQC-Engineer', selected: false, disabled: false },
      ].map(employeeType => ({
        ...employeeType,
        disabled: employeeType.disabled === undefined ? false : employeeType.disabled
      }));
      const project = sessionStorage.getItem('projectName');
      this.selectedProject = project;
    } else {
      this.isSuperAdmin = true;
    }
    // Select the first project by its id
    //console.log('end',this.currentTab)

  }
  ngAfterViewInit() {
    this.cdr.detectChanges();
  }
  fetchDisciplines() {

    this.commonService.getAllmaterial2(Apiendpoint.GetEmployeesDiscipline).subscribe({
      next: (response) => {
        console.log('loddd', response)
        if (response?.isSuccess && response?.body?.details) {
          this.disciplineList = Array.from(
            new Set(
              response.body.details
                .map((item: any) => item.departmentManpower)
                .filter((val: string) => val && val.trim() !== '')
            )
          );
        } else {
          this.disciplineList = [];
        }
      },
      error: (err) => {
        console.error('Failed to load disciplines', err);
        this.disciplineList = [];
      }
    });
  }
  getUserType() {
    this.userService.user$.subscribe(user => {
      this.userRole = user.userRole;
      this.personNumber = user.personNumber
    })
  }
  get filteredColumnEmployees() {
    return this.filteredEmployees.filter(emp =>
      (!this.filters.empId || emp.personNumberTdc?.toLowerCase().includes(this.filters.empId.toLowerCase())) &&
      (!this.filters.empName || emp.name?.toLowerCase().includes(this.filters.empName.toLowerCase())) &&
      (!this.filters.department || emp.departmentManpower?.toLowerCase().includes(this.filters.department.toLowerCase())) &&
      (!this.filters.position || emp.positionEmd?.toLowerCase().includes(this.filters.position.toLowerCase())) &&
      (!this.filters.actualPosition || emp.actualPosition?.toLowerCase().includes(this.filters.actualPosition.toLowerCase())) &&
      (!this.filters.category || emp.category?.toLowerCase().includes(this.filters.category.toLowerCase())) &&
      (!this.filters.type || emp.type?.toLowerCase().includes(this.filters.type.toLowerCase())) &&
      (!this.filters.roleName || emp.roleName?.toLowerCase().includes(this.filters.roleName.toLowerCase())) &&
      (!this.filters.assignedAt || emp.assignedAt?.toString().includes(this.filters.assignedAt.toLowerCase()))
    );
  }

  toggleFilter() {
    this.displayFilter = !this.displayFilter;
  }

  get filteredEmployees() {
    // //console.log("Search Query:", this.searchQuery);
    // //console.log("Assigned Employees:", this.assignedEmployees);

    if (!this.searchQuery) {
      // //console.log("Returning all assigned employees as no search query is provided.");
      return this.assignedEmployees; // Return full list when no search query
    }

    const query = this.searchQuery.toLowerCase();

    return this.assignedEmployees.filter(emp =>
      emp.personNumberTdc?.toLowerCase().includes(query) ||
      emp.positionEmd?.toLowerCase().includes(query) ||
      emp.actualPosition?.toLowerCase().includes(query) ||
      emp.name?.toLowerCase().includes(query) ||
      emp.gradeManpower?.toLowerCase().includes(query) ||
      emp.category?.toLowerCase().includes(query) ||
      emp.type?.toLowerCase().includes(query) ||
      emp.departmentManpower?.toLowerCase().includes(query) ||
      emp.roleName?.toLowerCase().includes(query)
    );
  }

  // filterEmployees() {
  //   //debugger;
  //   if (!this.searchQuery) {
  //     this.assignedEmployees = this.assignedEmployees; // Reset if search is empty
  //   } else {
  //   const emp = this.assignedEmployees;
  //     this.assignedEmployees = emp.filter(emp =>
  //       emp.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
  //       emp.personNumberTdc.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
  //       emp.positionEmd.toLowerCase().includes(this.searchQuery.toLowerCase())
  //     );
  //     //console.log('this.assignedEmployees0',this.assignedEmployees);
  //   }

  // }
  toggleCheckbox(selectedId: number) {
    this.employeeTypes.forEach(employeeType => {
      employeeType.selected = employeeType.id === selectedId;
    });
  }
  onCheckboxChange(type: 'enable' | 'disable') {
    const enableControl = this.adminForm.get('enable');
    const disableControl = this.adminForm.get('disable');

    if (type === 'enable') {
      if (enableControl?.value) {
        disableControl?.setValue(false);
      }
    } else if (type === 'disable') {
      if (disableControl?.value) {
        enableControl?.setValue(false);
      }
    }
  }
  sortData(column: string) {
    if (this.isFiltering) return;
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
  }
  // paginatedEmployees() {
  //   const startIndex = (this.currentPage - 1) * this.pageSize;
  //   const endIndex = startIndex + this.pageSize;

  //   // Get only the paginated data first
  //   const paginatedData = this.filteredEmployees.slice(startIndex, startIndex + this.pageSize);

  //   // Sorting logic (only for the paginated data)
  //   this.filteredEmployees.sort((a: any, b: any) => {
  //     let valueA, valueB;

  //     if (this.sortColumn === 'personNumberTdc') {
  //       valueA = startIndex + this.filteredEmployees.indexOf(a) - startIndex + 1; // Correct S.No sorting
  //       valueB = startIndex + this.filteredEmployees.indexOf(b) - startIndex + 1;
  //     } else {
  //       valueA = a[this.sortColumn] ?? '';
  //       valueB = b[this.sortColumn] ?? '';

  //       if (typeof valueA === 'string') {
  //         valueA = valueA.toLowerCase();
  //         valueB = valueB.toLowerCase();
  //       }
  //     }

  //     if (valueA < valueB) return this.sortDirection === 'asc' ? -1 : 1;
  //     if (valueA > valueB) return this.sortDirection === 'asc' ? 1 : -1;
  //     return 0;
  //   });

  //   return this.filteredEmployees;
  // }

  paginatedEmployees() {
    const data = [...this.filteredColumnEmployees];

    // const data = [...this.filteredEmployees];

    data.sort((a, b) => {
      const valueA = a[this.sortColumn] ?? '';
      const valueB = b[this.sortColumn] ?? '';


      if (typeof valueA === 'string' && typeof valueB === 'string') {
        return this.sortDirection === 'asc'
          ? valueA.localeCompare(valueB)
          : valueB.localeCompare(valueA);
      } else if (typeof valueA === 'number' && typeof valueB === 'number') {
        return this.sortDirection === 'asc'
          ? valueA - valueB
          : valueB - valueA;
      } else {
        return 0;
      }
    });

    const startIndex = (this.currentPage - 1) * this.pageSize;
    return data.slice(startIndex, startIndex + this.pageSize);
  }




  totalPages() {
    return Math.ceil(this.filteredEmployees.length / this.pageSize);
  }

  setPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage = page;
    }
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
    }
  }

  updatePageSize() {
    this.currentPage = 1; // Reset to first page when page size changes
  }
  toggleSelectAll() {
    this.filteredEmployees.forEach(emp => emp.selected = this.selectAll);
  }
  checkSelection() {
    this.selectAll = this.filteredEmployees.every(emp => emp.selected);
    this.isEmployeeSelected = this.filteredEmployees.some(emp => emp.selected);
  }
  // changeTab(tab: string) {
  //   //console.log('tab',tab);
  //   this.currentTab = tab;
  //   if(this.currentTab == 'unassigned'){
  //     this.getAllEmployees();
  //   }else{
  //     this.onProjectChange(this.selectedProjectId);
  //   }
  //   this.employeeTypes.forEach(empType => empType.selected = false);
  //   // this.selectAll = this.filteredEmployees.every(emp => emp.selected = false);
  // }

  changeTab(tab: string) {
    //console.log('tab', tab);
    this.currentTab = tab;
    if (this.currentTab == 'unassigned') {
      if (this.roleName == 'Super Admin') {
        this.getAllEmployees();

      } else {
        this.getEmpforcm();
      }
    } else {
      if (this.roleName == 'Super Admin') {
        this.onProjectChange(this.selectedProjectId);

      } else {
        this.getEmpforcm();
      }
    }
    this.employeeTypes.forEach(empType => empType.selected = false);
    // Call getAllEmployees() when switching to unassigned tab
    // if (this.currentTab === 'unassigned') {
    //   this.getAllEmployees();  // Get employees with StatusCode = 0
    // } else {
    //   // Call getAllEmployees() for assigned tab with StatusCode = 1
    //   this.getAllEmployees();  // Get employees with StatusCode = 1
    // }
  }

  onEmployeeTypeChange(selectedEmployee: any, event: Event) {
    const inputElement = event.target as HTMLInputElement;
    const isChecked = inputElement.checked;

    // Show dropdown only if Site Engineer (id=5) is checked
    this.showDropdown = isChecked && selectedEmployee.id === 5;

    // Unselect other employees if this one is checked
    if (isChecked) {
      this.employeeTypes.forEach(employee => {
        if (employee !== selectedEmployee) {
          employee.selected = false;
        }
      });
    }
  }



  onSubmit() {
    //console.log('Form Values:', this.adminForm.value);
  }
  fetchEmployeesByRole(): void {
    //console.log('eeee', this.employeeTypes);
    this.adminService.getEmployeesByRole(this.selectedEmployeeType, this.selectedProject).subscribe(
      (data) => {
        // this.assignedEmployees = data; // Store the response data
      },
      (error) => {
        //console.error('Error fetching employees data:', error);
      }
    );
  }
  processSelected() {
    //debugger;
    const selectedEmployeeTypes = this.employeeTypes
      .filter(type => type.selected)
      .map(type => type.id);
    const selectedProject = this.selectedProject;
    //console.log('selecrdd emo,femfem', selectedEmployeeTypes, selectedProject);
    const selectedEmployees = this.filteredEmployees.filter(emp => emp.selected).map(emp => emp.personNumberTdc);
    //console.log('selec emp', selectedEmployees)
    //console.log('person emp', this.personNumber)

    if (this.currentTab === 'assigned') {
      // this.loadingServise.show();
      //console.log('UnAssigning:', selectedEmployees);
      const body = {
        roleId: 0,
        status: '0',
        projectId: this.userRole == 'Super Admin' ? this.selectedProject : this.selectedProjectId,
        assignedEmpId: this.personNumber,
        empId: selectedEmployees.join(',')
      };
      // const params = {roleId:selectedEmployeeTypes.toString(),status:'0',projectId:this.selectedProject,assignedEmpId:this.personNumber,empId:selectedEmployees.join(',')}
      //console.log('selected param', body);
      this.adminService.UpdateRole(body, Apiendpoint.RoleUpdateToUsers).subscribe((res) => {
        //console.log('res assign', res);
        if (res.isSuccess) {
          this.toastr.success('UnAssigned Successfully', 'Success', {
            timeOut: 1000,
            extendedTimeOut: 1000,
          });
          this.getAllEmployees();
          // this.selectAll = false;
        }
      })
      this.selectAll = false;
      // Call your API or process unassignment logic here

    } else {
      const body = {
        roleId: selectedEmployeeTypes.toString(),
        status: '1',
        projectId: this.userRole == 'Super Admin' ? this.selectedProject : this.selectedProjectId,
        assignedEmpId: this.personNumber,
        discipline: this.selectedDiscipline ? this.selectedDiscipline : '',
        selectedType: this.selectedType ? this.selectedType : '',
        empId: selectedEmployees.join(',')
      };
      // const params = {roleId:selectedEmployeeTypes.toString(),status:'1',projectId:this.selectedProject,assignedEmpId:this.personNumber,empId:selectedEmployees.join(',')}
      //console.log('Assigning:', selectedEmployees);
      this.adminService.UpdateRole(body, Apiendpoint.RoleUpdateToUsers).subscribe((res) => {
        //console.log('res assign', res);
        if (res.isSuccess) {
          this.toastr.success('Assigned Successfully', 'Success', {
            timeOut: 1000,
            extendedTimeOut: 1000,
          });
          this.employeeTypes.forEach(empType => empType.selected = false);
          this.getAllEmployees();

        }

      })
      this.selectAll = false;
      // Call your API or process assignment logic here

    }
  }

  isButtonDisabled(): boolean {
    if (this.currentTab === 'assigned') {
      // Button should be enabled if currentTab is 'assigned' and isEmployeeSelected is true.
      return !this.isEmployeeSelected;
    } else if (this.currentTab === 'unassigned') {
      // Button should be enabled if currentTab is 'unassigned' and an employee type is selected.
      return !this.isEmployeeSelected || !this.employeeTypes.some(emp => emp.selected);
    }
    return true; // Disabled by default if none of the conditions match.
  }



  getAllProjects() {
    this.commonService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      //console.log('projects', res.body.details)
      this.projects = res.body?.details;
      // if(this.userRole == 'Super Admin'){
      //   this.selectedProject = this.projects[0].id;
      // }
      //console.log('prrr', this.projects)
    })
  }
  onProjectChange(value: any) {
    this.selectedProjectId = value;
    // if (value) {
    //console.log('selec', value)
    // Call your API here
    const user = sessionStorage.getItem('loggedInUser');
    const projectId = value;
    const param = { userId: user, status: this.currentTab == 'assigned' ? '1' : '2', projectId: projectId ? projectId : 0 }
    // this.commonService.getAll(param, Apiendpoint.getAllEmployees).subscribe((res) => {
    //   //console.log('status', res);
    //   this.assignedEmployees = res.body.details.map((emp: any) => ({
    //     ...emp,
    //     selected: false  // Initially, set all as not selected
    //   }));
    // })
    // const statusCode = this.currentTab == 'assigned' ? '3' :'2';
    // const statusCode = this.currentTab === 'assigned'
    // ? this.roleName === 'Super Admin' ? '3'
    //   : this.roleName === 'Project Manager' ? '2' : '1'
    // : this.roleName === 'Super Admin'?'5':'4';
    const statusCode =
      this.currentTab === 'assigned'
        ? this.roleName === 'Super Admin'
          ? '3'
          : this.roleName === 'Project Manager'
            ? '2'
            : '1'
        : ['Super Admin', 'Project Manager'].includes(this.roleName)
          ? '5'
          : '4';
    const proNum = this.selectedProjectId ? this.selectedProjectId : 0;
    // const endpoint = this.roleName == 'Super Admin'? Apiendpoint.getAllEmployees:Apiendpoint.EmployeeGetAssignedEmployees;
    this.dprService.getAllunassignedEmp(statusCode, proNum, Apiendpoint.ProjectGetRoleAssignedEmployees,).subscribe((res) => {
      //console.log('status', res);
      this.assignedEmployees = res.result.body.details.map((emp: any) => ({
        ...emp,
        selected: false  // Initially, set all as not selected
      }));
    })
    this.sharedService.setEmployees(this.assignedEmployees);
    // }
  }
  getAllEmployees() {
    //debugger;
    //console.log('this.selected', this.selectedProjectId);
    const user = sessionStorage.getItem('loggedInUser');
    const projectId = (user == '9000901' && this.selectedProjectId) ? this.selectedProjectId : (user == '9000901' && !this.selectedProjectId) ? '0' : sessionStorage.getItem('projectId');
    const param = { userId: user, status: this.currentTab == 'assigned' ? '1' : '2', projectId: projectId ? projectId : 0 }
    // const statusCode = this.currentTab == 'assigned' ? '1' :'2';

    const statusCode =
      this.currentTab === 'assigned'
        ? this.roleName === 'Super Admin'
          ? '3'
          : this.roleName === 'Project Manager'
            ? '2'
            : '1'
        : ['Super Admin', 'Project Manager'].includes(this.roleName)
          ? '5'
          : '4';
    // const statusCode = this.currentTab === 'assigned'
    //   ? this.roleName === 'Super Admin' ? '3'
    //     : this.roleName === 'Project Manager' ? '2' : '1'
    //   : this.roleName === 'Super Admin' ? '5' : '4';
    const proNum = this.selectedProjectId ? this.selectedProjectId : 0;
    const cmId = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    // const endpoint = this.roleName == 'Super Admin'? Apiendpoint.getAllEmployees:Apiendpoint.EmployeeGetAssignedEmployees;
    this.dprService.getAllunassignedEmpwithcm(role == 'Construction Manager' ? cmId : '', statusCode, proNum, Apiendpoint.ProjectGetRoleAssignedEmployees).subscribe((res) => {
      //console.log('status', res);
      this.assignedEmployees = res.result.body.details.map((emp: any) => ({
        ...emp,
        selected: false  // Initially, set all as not selected
      }));
    })
    this.sharedService.setEmployees(this.assignedEmployees);
  }
  getEmpforcm() {
    const cm = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    // const statusCode = this.currentTab == 'assigned' ? '1' :'2';
    // const statusCode = this.currentTab === 'assigned'
    //   ? this.roleName === 'Super Admin' ? '3'
    //     : this.roleName === 'Project Manager' ? '2' : '1'
    //   : '4';
    const statusCode =
      this.currentTab === 'assigned'
        ? this.roleName === 'Super Admin'
          ? '3'
          : this.roleName === 'Project Manager'
            ? '2'
            : '1'
        : ['Super Admin', 'Project Manager'].includes(this.roleName)
          ? '5'
          : '4';
    const projectNum = sessionStorage.getItem('projectNumber');
    const cmId = role == 'Construction Manager' ? cm : '';
    this.dprService.getAllunassignedEmpwithcm(cmId, statusCode, projectNum, Apiendpoint.ProjectGetRoleAssignedEmployees).subscribe((res) => {
      this.assignedEmployees = res.result.body.details.map((emp: any) => ({
        ...emp,
        selected: false  // Initially, set all as not selected
      }));
    })
    this.sharedService.setEmployees(this.assignedEmployees);
  }


}
