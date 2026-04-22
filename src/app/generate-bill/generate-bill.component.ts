import { Component, EventEmitter, Input, NgZone, Output, output } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';
import { AdminService } from '../services/admin.service';
import { SharedService } from '../services/shared.service';
import { CommonService } from '../services/common.service';
import { Router } from '@angular/router';
import * as XLSX from 'xlsx';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule, NgIf } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-generate-bill',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, CommonModule, NgIf],
  templateUrl: './generate-bill.component.html',
  styleUrl: './generate-bill.component.scss'
})
export class GenerateBillComponent {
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
  showFir: any;
  masterSelected: boolean = false;
  expandedRows: { [key: string]: boolean } = {};
  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50;
  isShowBillGenBtn: boolean = true;
  @Input()
  set showBillBtn(value: any) {
    console.log(value)
    this.isShowBillGenBtn = value;
    console.log(typeof (value))
  }

  //Don't remove this property
  @Output() notifyBillGenerate: EventEmitter<{ type: string, boqNo: string | number }> = new EventEmitter<{ type: string, boqNo: string | number }>();

  // tableData = [];

  constructor(
    private adminService: AdminService,
    private sharedService: SharedService,
    private commonservice: CommonService,
    private router: Router,
    private toastr: ToastrService,
    private apiService: ApiService
  ) {
    console.log(this.isShowBillGenBtn)
  }

  ngOnInit(): void {
    const currentUrl = this.router.url;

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
    // this.getAllProjects();


  }
  toggleExpand(firNo: any, event: Event): void {
    event.stopPropagation(); // Prevents triggering row click
    this.expandedRows[firNo] = !this.expandedRows[firNo];
  }
  onTypeChange(): void {
    if (this.projectNo) {
      this.getAllProjectsData();
    }
  }

  selectAllRows(): void {
    this.paginatedDetails.forEach((item: any) => {
      item.selected = this.masterSelected;
    });
  }

  // Called when an individual row checkbox is toggled
  checkIfAllSelected(): void {
    this.masterSelected = this.paginatedDetails.every((item: any) => item.selected);
  }

  // Optional: Get all selected rows
  getSelectedRows(): any[] {
    return this.paginatedDetails.filter(item => item.selected);
  }
  getAllProjectsData(): void {
    if (!this.projectNo) {
      return; // Don't fetch data if projectNo is empty
    }

    const param1 = { projectNo: this.projectNo };
    let apiEndpoint = this.showFir
      ? Apiendpoint.FIRUpdateQtyFromFIRBoqCalculation
      : Apiendpoint.UpdateQtyFromMIRBoqCalculation;

     this.commonservice.getAllSiteEngineers2(param1, apiEndpoint).subscribe((res: any) => {
  this.totalActivities = (res.body?.boq || []).filter((activity: any) => {
    if (this.isShowBillGenBtn) {
      // Include only when currentQty > 0 and check subContractCurrentQty only if it exists
      const hasSubContractQty = 'subContractCurrentQty' in activity;

      if (hasSubContractQty) {
        return activity.currentQty > 0 && activity.subContractCurrentQty <= 0;
      } else {
        return activity.currentQty > 0; // ignore the subcontract check if property missing
      }

    } else {
      return true; // include all when button is not shown
    }
});

      this.count = res.body?.boq_count;
      this.boqDetails = this.totalActivities;
      this.updatePaginatedDetails();
    });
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
  submitSelectedRows(): void {
    const selectedData = this.getSelectedRows();

    if (selectedData.length === 0) {
      alert('Please select at least one item to submit.');
      return;
    }

    const dataKey = this.showFir ? 'firItemDtos' : 'mirItemDtos';

    const payload = {
      projectNo: this.projectNo,
      type: this.showFir ? 'FIR' : 'MIR',
      [dataKey]: selectedData.map(({ selected, ...rest }) => rest)
    };


    // Prepare the data to be exported as Excel
    const formattedData = selectedData.map(item => ({
      "BOQ No": item.boqno,
      "Item Description": item.itemDescription,
      "Contract Quantity": item.contractQty,
      "UOM": item.uom,
      "System": item.system,
      "Previous Quantity": item.previousQty,
      "Current Quantity": item.currentQty,
      "Cumulative Quantity": item.cummulativeQty
    }));

    // Create Excel worksheet
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(formattedData);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Report');
    XLSX.writeFile(wb, `Report_${this.projectNo}.xlsx`);

    // Determine the correct API endpoint
    const endpoint = this.showFir
      ? Apiendpoint.FIRUpdateBOQQuantitiesForFIR
      : Apiendpoint.UpdateBOQQuantitiesForMIR;

    // Send API request
    this.apiService.postApi(payload, endpoint).subscribe((res: { statusText: any }) => {
      this.toastr.success(res.statusText);

      this.getAllProjectsData();

      // Optionally navigate or refresh
      // this.router.navigate(['/taskmircalc']);
    });

    // Optionally reload data
    // this.getAllProjectsData();
  }



  getAllProjects() {
    this.commonservice.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res: { body: { details: any[]; }; }) => {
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
    const isBillDetails = this.router.url.includes('bill-details');
    const type = this.showFir ? 'Fir' : 'Mir';

    if (isBillDetails) {
      this.notifyBillGenerate.emit({ type, boqNo: val });
    } else {
      const route = this.showFir ? '/fir-breakdown' : '/mir-breakdown';
      this.router.navigate([route], { state: { boq: val } });
    }
  }

}
