import { CommonModule, DatePipe } from '@angular/common';
import { Component, TemplateRef } from '@angular/core';
import { DprService } from '../services/dpr.service';
import { ApiService } from '../services/api.service';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { NavigationEnd, Router, RouterLink, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { DprDashboardComponent } from '../dpr-dashboard/dpr-dashboard.component';
import { Location } from '@angular/common';

@Component({
  selector: 'app-activity-progress',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  providers: [DatePipe],
  templateUrl: './activity-progress.component.html',
  styleUrls: ['./activity-progress.component.scss']
})
export class ActivityProgressComponent {
  tableHeaders: string[] = [
    'Emp ID', 'Emp Name', 'Position', 'Location', 'Reporting Manager', 'Last DPR posted date',
    'No. of Activity assigned', 'No. of Activity Progress Posted', 'No Of DPR Posted',
    'No. of activity completed', 'Activity work in progress', 'Activity Pending',
    'Activity Forecast', 'Employees Allocated'
  ];

  statusHeaders: string[] = ['Activity No', 'Created At', 'Created By', 'Update At', 'Update By'];
  sortColumn: string = 'Emp ID';
  sortDirection: 'asc' | 'desc' = 'asc';
  tableData: any[] = [];
  projectNumber: any;
  showOverviewTable: boolean = true;
  showStatusTable: boolean = false;
  dprPosted: any[] = [];
  drillCount: any;
  count: any;
  empNo: any[] = [];
  currentPage: number = 1;
  pageSize: number = 5;
  pageSizes: number[] = [5, 10, 20, 50];
  displayedAssets: any[] = [];
  statusCurrentPage: number = 1;
  statusPageSize: number = 5;
  statusPageSizes: number[] = [5, 10, 20, 50];
  statusDisplayedData: any[] = [];
  filters: { [key: string]: string } = {};
  Status: { [key: string]: string } = {};
  filteredStatusData: any[] = [];
  isFiltering: boolean = false;
  // Filters for the drill-down table
  statusFilters: { [key: string]: string } = {};
  sortStatusColumn: string = 'Activity Id';
  sortStatusDirection: 'asc' | 'desc' = 'asc';
  paginated: any[] = [];
  displayFilter: boolean = false;
  searchQuery: any;

  ngOnInit() {
    const show = history.state?.show;
    //console.log('show',show)
    this.showStatusTable = show === 'showStatusTable' ? true : false;
    this.router.events.subscribe((event) => {
      //debugger;
      //console.log('value hits')
      if (event instanceof NavigationEnd) {
        const specialRoute = ['/dpr-report'];

        this.showStatusTable = specialRoute.includes(event.url);
        if (this.showStatusTable == true) {
          //debugger;
          this.showOverviewTable = false;
        }
        //console.log('this',this.showStatusTable,this.showOverviewTable);
      }
    });
    this.projectNumber = history.state.projectId ? history.state.projectId : sessionStorage.getItem('projectNumber');
    //console.log('Project Number:', this.projectNumber);
    this.getAllActivities();
  }

  constructor(
    private commonService: CommonService,
    private router: Router,
    private datePipe: DatePipe,
    private location:Location
  ) { }

  // Fetch all activities for the project
  tableDatas: any[] = [];
  getAllActivities() {
    const Id = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    const param = { projectId: this.projectNumber, cmId: role == 'Construction Manager' ? Id : '', statuscode: role == 'Construction Manager' ? 1 : 1 };
    this.commonService.getAllSiteEngineersdpr(param, Apiendpoint.dprPosted).subscribe(
      (res: { body: { count: any; details: any[] } }) => {
        if (res.body && res.body.details && res.body.details.length > 0) {
          this.tableData = res.body.details;
          this.count = res.body.count;
          this.tableDatas = this.tableData;
          this.updateDisplayedAssets();  // Update displayed assets based on pagination
        } else {
          //console.error('No details found in the response');
        }
      },
      (error: any) => {
        //console.error('Error fetching site engineer details:', error);
      }
    );
  }

  onEmployeeClick(employee: any) {
    const empNo = employee.personNumberTdc;
    this.showOverviewTable = false;
    this.showStatusTable = true;

    this.commonService.getDprPosted(empNo, Apiendpoint.GetSubmitted_DPR_Details).subscribe(
      (response) => {
        this.dprPosted = response.body ? response.body.details : [];
        this.drillCount = response.body.count;
        this.statusDisplayedData = this.dprPosted;
        this.updateStatusDisplayedData();
        if (this.dprPosted.length === 0) {
        }
      },
      (error) => {
        this.dprPosted = [];
      }
    );
  }

  goBackToOverview() {
    this.showOverviewTable = true;
    this.showStatusTable = false;
  }

  getTotal(column: string): number {
    return this.displayedAssets.reduce((total, row) => total + (row[column] || 0), 0);
  }

  dprReport() {
    this.router.navigate(['/dprreport']);
  }

  updateDisplayedAssets(): void {
    // const pageSize = Number(this.pageSize);
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.displayedAssets = this.tableDatas.slice(startIndex, endIndex);
    // this.sortData(this.sortColumn);
  }

  updatePageSize(size: any): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.updateDisplayedAssets();
  }
  navigate(selectedLabel: string, dprId: any) {

    //console.log('Label clicked:', selectedLabel);

    this.router.navigate(['/dprreport'], {
      queryParams: {
        id: selectedLabel,
        dprId: dprId,
      }
    }).then(() => {
    });
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updateDisplayedAssets();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
      this.updateDisplayedAssets();
    }
  }

  setPage(page: number): void {
    this.currentPage = page;
    this.updateDisplayedAssets();
  }

  totalPages(): number {
    return Math.ceil(this.tableDatas.length / this.pageSize);
  }

  paginatedData: any[] = [];
  updateStatusDisplayedData(): void {
    const startIndex = (this.statusCurrentPage - 1) * this.statusPageSize;
    const endIndex = startIndex + this.statusPageSize;
    this.paginatedData = this.statusDisplayedData.slice(startIndex, endIndex);
  }

  updateStatusPageSize(size: number): void {
    this.statusPageSize = size;
    this.statusCurrentPage = 1;
    this.updateStatusDisplayedData();
  }

  prevStatusPage(): void {
    if (this.statusCurrentPage > 1) {
      this.statusCurrentPage--;
      this.updateStatusDisplayedData();
    }
  }

  nextStatusPage(): void {
    if (this.statusCurrentPage < this.totalStatusPages()) {
      this.statusCurrentPage++;
      this.updateStatusDisplayedData();
    }
  }

  totalStatusPages(): number {
    return Math.ceil(this.statusDisplayedData.length / this.statusPageSize);
  }

  sortData(column: string): void {
    if (this.isFiltering) return;
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.displayedAssets.sort((a, b) => {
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

  applyFilter(): void {
    // this.isFiltering = true;
    if (this.currentPage != 1) this.currentPage = 1;
    this.tableDatas = this.tableData.filter((act: any) => {
      return this.tableHeaders.every(header => {
        const filterValue = this.filters[header]?.toLowerCase().trim() || '';
        const activityValue = this.getRowValue(act, header)?.toString().toLowerCase() || '';

        return activityValue.includes(filterValue);
      });
    });
    // this.currentPage = 1;  // Reset to the first page after filtering
    this.updateDisplayedAssets();
    // this.isFiltering = false; // Reset the filter status
  }

  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'Emp ID': return row.personNumberTdc;
      case 'Emp Name': return row.name;
      case 'Position': return row.postion;
      case 'Location': return row.location;
      case 'Reporting Manager': return row.reportingManager;
      case 'Last DPR posted date': return row.lastDPRPostedDate ? this.datePipe.transform(row.lastDPRPostedDate, 'd MMM y') : ''; // Format date new Date(row.lastDPRPostedDate).toLocaleDateString('en-GB')
      case 'No. of Activity assigned': return row.assignedCount;
      case 'No. of Activity Progress Posted': return row.activityProgressPosted;
      case 'No Of DPR Posted': return row.dprPosted;
      case 'No. of activity completed': return row.completedCount;
      case 'Activity work in progress': return row.inProgressCount;
      case 'Activity Pending': return row.pendingCount;
      case 'Activity Forecast': return row.foreCastCount;
      case 'Employees Allocated': return row.employeeCount;
      default: return '';
    }
  }

  applyStatusFilter(): void {
    this.statusDisplayedData = this.dprPosted.filter((act: any) => {
      return this.statusHeaders.every(header => {
        const filterValue = this.statusFilters[header]?.toLowerCase().trim() || '';
        const activityValue = this.getStatusRowValue(act, header)?.toString().toLowerCase() || '';

        return activityValue.includes(filterValue);
      });
    });
    this.updateStatusDisplayedData();
  }

  sortStatusData(column: string): void {
    if (this.isFiltering) return;

    // Set the correct sort column for status table
    if (this.sortStatusColumn === column) {
      this.sortStatusDirection = this.sortStatusDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortStatusColumn = column;
      this.sortStatusDirection = 'asc';
    }

    this.statusDisplayedData.sort((a, b) => {
      const aValue = a[column];
      const bValue = b[column];

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return this.sortStatusDirection === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      } else {
        return this.sortStatusDirection === 'asc'
          ? (aValue > bValue ? 1 : -1)
          : (aValue < bValue ? 1 : -1);
      }
    });
  }


  getStatusRowValue(row: any, header: string): any {
    switch (header) {
      case 'Activity Id': return row.activityID;
      case 'Created At': return row.createdAt ? new Date(row.createdAt).toLocaleDateString('en-GB') : '';
      case 'Created By': return row.createdBy;
      case 'Update At': return row.updateAt ? new Date(row.updateAt).toLocaleDateString('en-GB') : '';
      case 'Update By': return row.updatedBy;
      default: return '';
    }
  }
  toggleFilter() {
    this.displayFilter = !this.displayFilter;
  }

  //#region Global filter

  filterActivities(): void {
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';
    if (searchTerm) {
      this.tableDatas = this.tableData.filter((activity: any) => {
        return (
          this.toLowerCaseSafe(activity.personNumberTdc).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.name).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.postion).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.location).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.reportingManager).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.lastDPRPostedDate).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.assignedCount).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.activityProgressPosted).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.dprPosted).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.completedCount).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.inProgressCount).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.pendingCount).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.foreCastCount).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.employeeCount).includes(searchTerm)
        );
      });
    } else {
      this.tableDatas = [...this.tableData];
    }
    this.updateDisplayedAssets();
  }
  // private toLowerCaseSafe(value: any): string {
  //   return typeof value === 'string' ? value.toLowerCase() : String(value).toLowerCase();
  // }
  private toLowerCaseSafe(value: any): string {
    if (!isNaN(Date.parse(value))) {
      return (
        this.datePipe.transform(value, 'dd MMM yyyy')?.toLowerCase() ?? ''
      );
    }
    return String(value).toLowerCase();
  }

  //#endregion

  goBack(){
    this.location.back();
  }

}
