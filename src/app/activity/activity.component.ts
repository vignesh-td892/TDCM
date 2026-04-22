import { Component, NgModule } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';
import { DprService } from '../services/dpr.service';
import { ApiService } from '../services/api.service';
import { CommonService } from '../services/common.service';
import { CommonModule } from '@angular/common';
import { FormsModule, NgModel, ReactiveFormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import * as XLSX from 'xlsx';
import { Location } from '@angular/common';

import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
@Component({
  selector: 'app-activity',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  providers: [DatePipe],
  templateUrl: './activity.component.html',
  styleUrls: ['./activity.component.scss']
})
export class ActivityComponent {
  activityHeaders: string[] = ['BOQ No', 'Act ID', 'Act Description', 'Discipline', 'Mat Available', 'Mat Count', 'Duration', 'Planned Start date', 'Planned Finish date', 'WBS Name', 'Assigned(Y/N)', 'Assigned to', 'Status'];
  activities: any[] = [];
  filteredActivities: any[] = []; // This will store the filtered list of activities based on the search query
  paginatedActivities: any[] = []; // This will store the activities after pagination
  searchQuery: string = ''; // Holds the global search query
  currentPage: number = 1;
  pageSize: number = 10;
  pageSizes: number[] = [10, 25, 50, 75, 100];
  totalActivities: any[] = [];
  totalAllActivities: any[] = [];
  sortColumn: string = 'BOQ No';
  sortDirection: 'asc' | 'desc' = 'asc';
  activeTab: string = 'all'; // Keeps track of the active tab (all, assigned, unassigned)
  selectAll: boolean = false;
  loginUser: any;
  projectNo: any;
  // selectedProject: any = 'undefined';
selectedProject: string = '';  columnSearch: { [key: string]: string } = {};
  roleName: any;
  projects: any[] = [];
  filters: { [key: string]: string } = {};
  filteredStatusData: any[] = [];
  isFiltering: boolean = false;
  displayFilter: boolean = false;
  // selectedStatus:any;
  selectedStatus: string = '';
  status:any[]=['All','completed','inprogress', 'pending','notassigned'];
  statusDropdown:any;
  expandedRows: { [key: string]: boolean } = {};

  constructor(private dprService: DprService,private location :Location,
    private datePipe: DatePipe, private apiService: ApiService, private commonService: CommonService) { }

  ngOnInit() {
    this.loginUser = sessionStorage.getItem('loggedInUser');
    this.projectNo = sessionStorage.getItem('projectNumber');
    this.roleName = sessionStorage.getItem('roleName');
    this.selectedProject = this.projectNo ? this.projectNo :'';
    //console.log('this.roleName',this.roleName)
    this.getAllProjects();
    this.getActivitesbasedonstatus(0);
    this.getAllActivites(); // Fetch all activities on init
  }

  // Set the active tab and filter the activities accordingly
  setTab(tab: string): void {
    this.activeTab = tab;
    this.filterActivities(); // Filter activities based on the active tab
  }
  onActivity() {
    this.statusDropdown = this.selectedStatus;
    this.getActivitesbasedonstatus(0);
  }
   goBack() {
    this.location.back();
  }

  onProjectChange(selectedProject: any) {
    //debugger;
    this.projectNo = selectedProject;
    //console.log('Selected project:', selectedProject);
    this.getActivitesbasedonstatus(0);
  }
  toggleExpand(firNo: any, event: Event): void {
    event.stopPropagation(); // Prevents triggering row click
    this.expandedRows[firNo] = !this.expandedRows[firNo];
  }

  // Fetch all activities
  getAllActivites(): void {
    this.commonService.getAllProjects({}, Apiendpoint.GetBOQActivityList).subscribe((res) => {
      this.totalActivities = res.body.details;
      this.filteredActivities = this.totalActivities;
      this.filteredStatusData = [...this.totalActivities];
      this.filterActivities(); // Apply the filter after fetching activities
    });
  }

  getActivitesbasedonstatus(statuscode: any) {
    const proNo = sessionStorage.getItem('projectNumber');
    if (this.statusDropdown == 'All') {
      this.statusDropdown = '';
    }
    this.dprService.getAllunassignedEmpwithStatus(statuscode, this.projectNo, this.statusDropdown, Apiendpoint.GetBOQActivityList).subscribe((res) => {
      this.totalActivities = res.body.details;
      this.filteredActivities = this.totalActivities;
      this.paginateActivities();
    });
  }

  // Filter activities based on the selected tab and search query
  filterActivities(): void {
    if (this.activeTab === 'all') {
      this.filteredActivities = [...this.totalActivities];
    } else if (this.activeTab === 'assigned') {
      this.filteredActivities = this.totalActivities.filter((activity: any) => activity.assigned === true);
    } else if (this.activeTab === 'unassigned') {
      this.filteredActivities = this.totalActivities.filter((activity: any) => activity.assigned === false);
    }
    this.applySearchFilter(); // Apply search filter after tab change
    this.paginateActivities(); // Apply pagination after filtering
  }

  // filterActivities(): void {
  //   if (this.activeTab === 'all') {
  //     this.getActivitesbasedonstatus(0);
  //     this.filteredActivities = [...this.totalActivities];
  //   } else if (this.activeTab === 'assigned') {
  //     this.getActivitesbasedonstatus(1);
  //     this.filteredActivities = this.totalActivities;
  //   } else if (this.activeTab === 'unassigned') {
  //     this.getActivitesbasedonstatus(3);
  //     this.filteredActivities = this.totalActivities;
  //   }

  //   this.applySearchFilter(); // Apply search filter after tab change
  //   this.paginateActivities(); // Apply pagination after filtering
  // }

  // Apply search filter to the filtered activities
 applySearchFilter(): void {
  console.log("method invoked.");

  const searchTerm = this.searchQuery?.toLowerCase().trim() || '';
  if (searchTerm) {
    this.currentPage = 1;
    const allCollection = [...this.totalActivities];

    this.filteredActivities = allCollection.filter((activity: any) => {
      const materialAvailableText = (activity.materialAvailable ? 'Y' : 'N').toLowerCase();
      const assignedToText = (activity.assignedTo ? 'Y' : 'N').toLowerCase();

      return (
        activity.boqNo?.toString().toLowerCase().includes(searchTerm) ||
        activity.activityId?.toString().toLowerCase().includes(searchTerm) ||
        materialAvailableText.includes(searchTerm) ||
        activity.materialAvailableCount?.toString().toLowerCase().includes(searchTerm) ||
        activity.activityName?.toString().toLowerCase().includes(searchTerm) ||
        activity.division?.toString().toLowerCase().includes(searchTerm) ||
        activity.wbsName?.toString().toLowerCase().includes(searchTerm) ||
        assignedToText.includes(searchTerm)
      );
    });

    console.log(this.filteredActivities, searchTerm);
  } else {
   
    this.filteredActivities = [...this.totalActivities];
  }

  this.paginateActivities(); // Apply pagination after filtering
}

  // applySearchFilter(): void {
  //   this.filteredActivities = this.totalActivities.filter((activity: any) => {
  //     return Object.keys(this.columnSearch).every((column) => {

  //       //console.log('',this.columnSearch[column]);
  //       if (!this.columnSearch[column]) {
  //         return true; // If no search input for this column, skip filtering
  //       }
  //       const searchTerm = this.columnSearch[column].toLowerCase().trim();
  //       const key = this.mapColumnKey(column); // Map column header to actual key
  //       const activityValue = (activity[key] ?? '').toString().toLowerCase();
  //       return activityValue.includes(searchTerm);
  //     });
  //   });

  //   this.paginateActivities(); // Apply pagination after filtering
  // }

  // Apply pagination
  paginateActivities(): void {
    const pageSize = Number(this.pageSize);
    const startIndex = (this.currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    this.paginatedActivities = this.filteredActivities.slice(startIndex, endIndex);
  }

  // Get total pages for pagination
  totalPages(): number {
    return Math.ceil(this.filteredActivities.length / this.pageSize);
  }

  // Set the current page
  setPage(page: number): void {
    this.currentPage = page;
    this.paginateActivities();
  }

  // Go to the previous page
  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.paginateActivities();
    }
  }

  // Go to the next page
  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
      this.paginateActivities();
    }
  }

  // Update page size
  updatePageSize(size: number): void {
    this.pageSize = size;
    this.paginateActivities();
  }

  // Handle sorting
  sortData(column: string): void {
    if (this.isFiltering) return;
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.sortPaginatedData();
  }

  // Apply sorting to paginated activities
  sortPaginatedData(): void {
    this.paginatedActivities.sort((a: any, b: any) => {
      let valueA = a[this.mapColumnKey(this.sortColumn)] ?? '';
      let valueB = b[this.mapColumnKey(this.sortColumn)] ?? '';

      if (typeof valueA === 'string') {
        valueA = valueA.toLowerCase();
        valueB = valueB.toLowerCase();
      }

      if (!isNaN(valueA) && !isNaN(valueB)) {
        valueA = Number(valueA);
        valueB = Number(valueB);
      }

      if (valueA < valueB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valueA > valueB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  // Map column headers to keys
  mapColumnKey(column: string): string {
    const columnMap: { [key: string]: string } = {
      'BOQ No': 'boqNo',
      'Act ID': 'activityId',
      'Act Description': 'activityName',
      'Division': 'division',
      'Mat Available': 'materialAvailable',
      'Mat Count': 'materialAvailableCount',
      'Duration': 'planedDuration',
      'Planned Start date': 'actualPlanStartOriginal',
      'Planned Finish date': 'actualPlanFinishOriginal',
      'WBS Name': 'wbsName',
      'Assigned(Y/N)': 'assigned',
      'Assigned to': 'assignedTo',
      'Status': 'status'
    };
    return columnMap[column] || column;
  }

  // Toggle "Select All" checkbox
  toggleSelectAll(): void {
    this.selectAll = !this.selectAll;
    this.paginatedActivities.forEach(activity => activity.selected = this.selectAll);
  }

  // Check if all activities are selected
  checkSelectAll(): void {
    this.selectAll = this.paginatedActivities.every(activity => activity.selected);
  }


  getAllProjects() {
    this.commonService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      //console.log('projects', res.body.details);
      this.projects = res.body.details;
    });
  }

  applyFilter() {
    this.currentPage = 1;
    this.filteredActivities = this.totalActivities.filter(activity => {
      return this.activityHeaders.every(header => {
        const filterValue = this.filters[header]?.toLowerCase().trim() || '';
        const activityValue = this.getRowValue(activity, header)?.toString().toLowerCase() || '';

        return activityValue.includes(filterValue);
      });
    });
    this.paginateActivities(); // Reapply pagination after filtering
  }


  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'BOQ No': return row.boqNo;
      case 'Act ID': return row.activityId;
      case 'Act Description': return row.activityName;
      case 'Discipline': return row.division;
      case 'Mat Available': return row.materialAvailable ? 'Y' : 'N';
      case 'Mat Count': return row.materialAvailableCount;
      case 'Duration': return row.planedDuration;
      case 'Planned Start date':
        return this.datePipe.transform(row.actualPlanStartOriginal, 'd MMM y') || '';
      case 'Planned Finish date':
        return this.datePipe.transform(row.actualPlanFinishOriginal, 'd MMM y') || '';
      case 'WBS Name': return row.wbsName;
      case 'Assigned(Y/N)': return row.isAssigned ? 'Y' : 'N';
      case 'Assigned to': return row.assignedTo;
      case 'Status': return row.status;
      default: return '';
    }
  }

  toggleFilter() {
    this.displayFilter = !this.displayFilter;
  }

  //export xlsheet for all list of activity
  // getActivityDataForXL() {
  //   if (this.selectedStatus != 'All' || !this.selectedStatus) {
  //     this.dprService.getAllunassignedEmpwithStatus(0, this.projectNo, '', Apiendpoint.GetBOQActivityList).subscribe({
  //       next: (res: any) => {
  //         if (res.body.details.length && Array.isArray(res.body.details)) {
  //           this.exportActivityData(res.body.details)
  //         }
  //         else {
  //           alert('No Activity data available for export.');
  //           return;
  //         }
  //       },
  //       error: (err: any) => {
  //         alert('Failed to export activity data');
  //       }
  //     })
  //   }
  //   else {
  //     this.exportActivityData(this.totalActivities)
  //   }
  // }
  

  // exportActivityData(activityData: any) {
  //   const exportData: any[] = [];
  //   activityData?.forEach((actData: any) => {
  //     const rowData: any = {
  //       'BOQ No': actData.boqNo,
  //       'Act ID': actData.activityId,
  //       'Act Description': actData.activityName,
  //       'Discipline': actData.division,
  //       'Mat Available(Y/N)': actData.materialAvailable ? 'Y' : 'N',
  //       'Mat Count': actData.materialAvailableCount,
  //       'Duration': actData.planedDuration ? actData.planedDuration : '-',
  //       'Planned Start date': this.datePipe.transform(actData.actualPlanStartOriginal, 'd MMM y'),
  //       'Planned Finish date': this.datePipe.transform(actData.actualPlanFinishOriginal, 'd MMM y'),
  //       'WBS Name': actData.wbsName ? actData.wbsName : '-',
  //       'Assigned(Y/N)': actData.isAssigned ? 'Y' : 'N',
  //       'Assigned to': actData.assignedTo ? actData.assignedTo : '-',
  //       'Status': actData.status,
  //     };
  //     exportData.push(rowData);
  //   });
  //    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);

  //     // 🔹 Auto-fit column widths
  //     const colWidths = Object.keys(exportData[0] || {}).map(key => ({
  //       wch: Math.max(
  //         key.length, // header length
  //         ...exportData.map(row => (row[key] ? row[key].toString().length : 0))
  //       ) + 2
  //     }));
  //     worksheet['!cols'] = colWidths;

  //     // 🔹 Create workbook and export
  //     const workbook: XLSX.WorkBook = XLSX.utils.book_new();
  //     XLSX.utils.book_append_sheet(workbook, worksheet, 'Activity List');

  //     // const firstProjectId = this.boqDetails[0]?.id || 'projects';
  //     // const fileName = `${firstProjectId}_BOQ_Details.xlsx`;
  //     const fileName = `Activity_list.xlsx`;

  //     XLSX.writeFile(workbook, fileName);
  // }
// ===============================
// ✅ EXPORT BUTTON FUNCTION
// ===============================
getActivityDataForXL() {
  if (this.selectedStatus != 'All' || !this.selectedStatus) {
    this.dprService.getAllunassignedEmpwithStatus(
      0,
      this.projectNo,
      '',
      Apiendpoint.GetBOQActivityList
    ).subscribe({
      next: (res: any) => {
        if (res.body.details.length && Array.isArray(res.body.details)) {
          this.exportActivityData(res.body.details);
        } else {
          alert('No Activity data available for export.');
        }
      },
      error: () => {
        alert('Failed to export activity data');
      }
    });
  } else {
    this.exportActivityData(this.totalActivities);
  }
}

// ===============================
// ✅ MAIN EXPORT FUNCTION
// ===============================
async exportActivityData(activityData: any[]) {

  if (!activityData || activityData.length === 0) {
    alert('No data available');
    return;
  }

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Activity List');

  // =========================
  // ✅ LOGO
  // =========================
  const base64Logo = await this.convertImageUrlToBase64('assets/images/TDC logo.png');

  const imageId = workbook.addImage({
    base64: base64Logo,
    extension: 'png'
  });

  worksheet.addImage(imageId, {
    tl: { col: 0, row: 0 },
    ext: { width: 120, height: 40 }
  });

  worksheet.getRow(1).height = 20;
  worksheet.getRow(2).height = 20;
  worksheet.getRow(3).height = 20;

  // =========================
  // ✅ EMPTY ROW
  // =========================
  worksheet.getRow(4).height = 10;

  // =========================
  // ✅ DATE & TIME
  // =========================
  const now = new Date();

  worksheet.getCell('A5').value =
    'Date: ' + now.toLocaleDateString('en-GB');

  worksheet.getCell('B5').value =
    'Time: ' + now.toLocaleTimeString('en-GB');

  worksheet.getCell('A5').font = { bold: true };
  worksheet.getCell('B5').font = { bold: true };

  // =========================
  // ✅ COLUMN HEADERS (FIXED ORDER)
  // =========================
  const headers = [
    'S.No',
    'BOQ No',
    'Act ID',
    'Act Description',
    'Discipline',
    'Mat Available(Y/N)',
    'Mat Count',
    'Duration',
    'Planned Start date',
    'Planned Finish date',
    'WBS Name',
    'Assigned(Y/N)',
    'Assigned to',
    'Status'
  ];

  // =========================
  // ✅ HEADER ROW
  // =========================
  const headerRow = worksheet.getRow(6);
  headerRow.values = headers;

  headerRow.eachCell(cell => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '2F5597' }
    };
    cell.font = {
      bold: true,
      color: { argb: 'FFFFFF' }
    };
    cell.alignment = { horizontal: 'center' };
    cell.border = {
      top: { style: 'thin' },
      bottom: { style: 'thin' },
      left: { style: 'thin' },
      right: { style: 'thin' }
    };
  });

  // =========================
  // ✅ DATA ROWS
  // =========================
  let rowIndex = 7;
  let sno = 1;

  activityData.forEach((actData: any) => {

    const row = worksheet.getRow(rowIndex++);

    row.values = [
      sno++, // ✅ SERIAL NO FIRST COLUMN
      actData.boqNo,
      actData.activityId,
      actData.activityName,
      actData.division,
      actData.materialAvailable ? 'Y' : 'N',
      actData.materialAvailableCount,
      actData.planedDuration || '-',
      this.datePipe.transform(actData.actualPlanStartOriginal, 'd MMM y'),
      this.datePipe.transform(actData.actualPlanFinishOriginal, 'd MMM y'),
      actData.wbsName || '-',
      actData.isAssigned ? 'Y' : 'N',
      actData.assignedTo || '-',
      actData.status
    ];

    row.eachCell(cell => {
      cell.border = {
        top: { style: 'thin' },
        bottom: { style: 'thin' },
        left: { style: 'thin' },
        right: { style: 'thin' }
      };
    });
  });

  // =========================
  // ✅ AUTO COLUMN WIDTH
  // =========================
  worksheet.columns = headers.map(() => ({
    width: 18
  }));

  // =========================
  // ✅ DOWNLOAD
  // =========================
  const buffer = await workbook.xlsx.writeBuffer();
  saveAs(new Blob([buffer]), 'Activity_List.xlsx');
}

// ===============================
// ✅ IMAGE FUNCTION
// ===============================
async convertImageUrlToBase64(imageUrl: string): Promise<string> {

  const response = await fetch(imageUrl);
  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;

    reader.readAsDataURL(blob);
  });
}
  
  

}
