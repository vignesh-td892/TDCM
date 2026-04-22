import { Component, NgZone } from '@angular/core';
import { CommonService } from '../services/common.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { SharedService } from '../services/shared.service';
import { Apiendpoint } from '../api/apiendpoint';
import * as XLSX from 'xlsx';
import { NavigationEnd, Router } from '@angular/router';
import { an } from '@fullcalendar/core/internal-common';

@Component({
  selector: 'app-qs-boq',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './qs-boq.component.html',
  styleUrl: './qs-boq.component.scss'
})
export class QsBoqComponent {
  assetHeaders: string[] = ['BOQ NO', 'Item Description', 'Contract Qty', 'UOM', 'System', 'Cummulative Qty', 'Previous Qty', 'Current Qty'];
  boqDetails: any[] = [];
  selectedProject: any = 'undefined';
  paginatedDetails: any[] = [];
  currentPage: number = 1;
  pageSize: number = 10; // Default entries per page
  pageSizes: number[] = [10, 25, 50, 100];
  searchQuery: any;
  count: any = 0;
  totalActivities: any;
  sortColumn: string = 'BOQ NO'; // Column to sort by
  projectNo: any;
  sortDirection: 'asc' | 'desc' = 'asc'; // Sort direction
  loginUser: any;
  roleName: any;
  filters: { [key: string]: string } = {};
  filteredStatusData: any[] = [];
  isFiltering: boolean = false;
  projectNumber: any;
  projects: any[] = [];
  displayFilter: boolean = false;
  showFir: boolean = false;
  expandedRows: { [key: string]: boolean } = {};




  // tableData = [];

  constructor(
    private adminService: AdminService,
    private sharedService: SharedService,
    private commonservice: CommonService,
    private router: Router,
    private ngZone: NgZone
  ) { }

  ngOnInit(): void {

    const currentUrl = this.router.url;
    if (currentUrl === '/qs-boq-fir') {
      this.showFir = true;
    }

    this.sharedService.currentEmployees$.subscribe((data) => {
      //console.log('Received employees data:', data);
      this.totalActivities = data;
      // this.count = data.count;
      this.boqDetails = this.totalActivities;
      this.updatePaginatedDetails();
    });
    this.loginUser = sessionStorage.getItem('loggedInUser');
    //console.log('this.loggeduser',this.loginUser);
    this.roleName = sessionStorage.getItem('roleName');
    //console.log('this.roleName',this.roleName)
    // if (this.loginUser === '9000901') {
    //   this.getAllProjects();
    // }
    const project = sessionStorage.getItem('projectName');
    // this.selectedProject = project;
    this.projectNo = sessionStorage.getItem('projectNumber');
    this.getAllProjects();
    this.getAllProjectsData();


  }

  getAllProjectsData(): void {

    if (!this.projectNo) {
      return; // Don't fetch data if projectNo is empty
    }

    const param = { userId: '225644', status: 1, projectId: 0 };
    // this.adminService.getAll(param, Apiendpoint.getAllEmployees).subscribe((res) => {
    //   this.boqDetails = res.body.details;
    //   //console.log('Data fetched:', res, this.boqDetails);
    //   this.updatePaginatedDetails();
    // });
    //console.log('this,',this.projectNo)
    const pN = sessionStorage.getItem('projectNumber');
    const param1 = { projectNo: this.projectNo };
    let apiEndpoint = Apiendpoint.UpdateQtyFromMIRBoqCalculation;

    // Check the current URL
    if (this.router.url.includes('/qs-boq-fir')) {
      //console.log('hits fir')
      apiEndpoint = Apiendpoint.FIRUpdateQtyFromFIRBoqCalculation; // Replace with your actual endpoint
    }
    this.commonservice.getAllSiteEngineers2(param1, apiEndpoint).subscribe((res) => {
      //console.log('projects',res.body.details)
      this.totalActivities = res.body?.boq || [];
      this.count = res.body.boq_count;
      this.boqDetails = this.totalActivities;
      //console.log('boq list', this.boqDetails)
      this.updatePaginatedDetails();
      //console.log('prrr',this.boqDetails)
    })

  }
  onTypeChange() {
  }
  sortData(column: string): void {
    if (this.isFiltering) return;
    if (this.sortColumn === column) {
      // If the same column is clicked, toggle the sort direction
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      // Set the new column to sort by and default to ascending
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.paginatedDetails.sort((a, b) => {
      const aValue = a[this.sortColumn];
      const bValue = b[this.sortColumn];

      // Handle sorting for numbers and strings
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return this.sortDirection === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      } else {
        return this.sortDirection === 'asc'
          ? (aValue > bValue ? 1 : -1)
          : (aValue < bValue ? 1 : -1);
      }
    });
  }
  exportProjectsData(): void {
    if (!this.boqDetails || this.boqDetails.length === 0) {
      alert('No project data available for export.');
      return;
    }

    const exportData: any[] = [];

    // Loop through the boqDetails array and create rows for each project
    this.boqDetails.forEach(project => {
      const rowData: any = {
        'Project ID': project.id,             // Project ID from the response
        'Project Name': project.projectName,  // Project Name from the response
      };

      exportData.push(rowData);
    });

    //console.log('Export Data:', exportData);

    // Create a worksheet from the exportData array
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);

    // Create a new workbook and append the worksheet
    const workbook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Projects Data');

    // Dynamically generate the file name based on the first project ID or default to 'projects_data'
    const firstProjectId = this.boqDetails[0]?.id || 'projects';
    const fileName = `${firstProjectId}_projects_data.xlsx`;

    // Export the workbook as an Excel file
    XLSX.writeFile(workbook, fileName);
  }
  filterActivities(): void {
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';

    if (searchTerm) {
      this.boqDetails = this.totalActivities.filter((activity: { description?: string; activityId?: any; boqNo?: any; boQ_QTY?: any }) => {
        return (
          activity.description?.toLowerCase().includes(searchTerm) ||
          (typeof activity.boqNo === 'string' ? activity.boqNo.includes(searchTerm) : String(activity.boqNo).includes(searchTerm)) ||
          (typeof activity.activityId === 'string' ? activity.activityId.includes(searchTerm) : String(activity.activityId).includes(searchTerm)) ||
          (typeof activity.boQ_QTY === 'string' ? activity.boQ_QTY.includes(searchTerm) : String(activity.boQ_QTY).includes(searchTerm))
        );
      });
    } else {
      this.boqDetails = [...this.totalActivities]; // Reset to original data
    }

    this.updatePaginatedDetails(); // Update paginated view
  }



  updatePaginatedDetails(): void {
    const pageSize = Number(this.pageSize);
    const start = (this.currentPage - 1) * pageSize;
    const end = start + pageSize;
    this.paginatedDetails = this.boqDetails.slice(start, end);
    // this.count = this.paginatedDetails.length;
  }

  updatePageSize(size: any): void {
    this.pageSize = size;
    this.currentPage = 1; // Reset to first page
    this.updatePaginatedDetails();
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePaginatedDetails();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
      this.updatePaginatedDetails();
    }
  }

  setPage(page: number): void {
    this.currentPage = page;
    this.updatePaginatedDetails();
  }

  totalPages(): number {
    return Math.ceil(this.boqDetails.length / this.pageSize);
  }


  onProjectChange(selectedProject: any) {

    this.projectNo = selectedProject;
    //console.log('Selected project:', selectedProject);

    this.getAllProjectsData();
  }


  getAllProjects() {
    this.commonservice.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      //console.log('projects', res.body.details)
      this.projects = res.body.details;
      // if(this.userRole == 'Super Admin'){
      //   this.selectedProject = this.projects[0].id;
      // }
      //console.log('projects', this.projects)
    })
  }

  applyFilter() {
    this.boqDetails = this.totalActivities.filter((act: any) => {
      return this.assetHeaders.every(header => {
        const filterValue = this.filters[header]?.toLowerCase().trim() || '';
        const activityValue = this.getRowValue(act, header)?.toString().toLowerCase() || '';
        //console.log(`${header} - Filter: ${filterValue}, Value: ${activityValue}`);
        return activityValue.includes(filterValue);
      });
    });
    this.updatePaginatedDetails();
  }


  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'BOQ NO': return row.boqno;
      case 'Item Description': return row.itemDescription;
      case 'Contract Qty': return row.contractQty;
      case 'UOM': return row.uom;
      case 'System': return row.system;
      case 'Cummulative Qty': return row.cummulativeQty;
      case 'Previous Qty': return row.previousQty;
      case 'Current Qty': return row.currentQty;
      default: return '';
    }
  }

  toggleFilter() {
    this.displayFilter = !this.displayFilter;
  }
  navigate(val: any) {
    //console.log('showfir',this.showFir);
    if (this.showFir == false) {
      this.router.navigate(['/mir-breakdown'], { state: { boq: val } });
    } else {
      this.router.navigate(['/fir-breakdown'], { state: { boq: val } });

    }
  }
  toggleExpand(firNo: any, event: Event): void {
    event.stopPropagation();
    this.expandedRows[firNo] = !this.expandedRows[firNo];
  }
}
