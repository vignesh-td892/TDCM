import { CommonModule, DatePipe } from '@angular/common';
import { AfterViewInit, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { NgApexchartsModule } from 'ng-apexcharts';
import { ApexChart, ApexNonAxisChartSeries, ApexTitleSubtitle, ApexDataLabels, ApexPlotOptions, ApexFill, ApexTooltip, ApexLegend, ApexStroke } from 'ng-apexcharts';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { DprDashboardComponent } from '../dpr-dashboard/dpr-dashboard.component';
import { FormsModule } from '@angular/forms';
import { DprService } from '../services/dpr.service';
import { Router, RouterLink } from '@angular/router';

export type ChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  title: ApexTitleSubtitle;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  fill: ApexFill;
  labels: string[];
  tooltip: ApexTooltip;
  colors?: string[];
  legend: ApexLegend;
  stroke?: ApexStroke;
};

@Component({
  selector: 'app-activity-overview',
  standalone: true,
  imports: [CommonModule, NgApexchartsModule, DprDashboardComponent, FormsModule, RouterLink],
  templateUrl: './activity-overview.component.html',
  styleUrls: ['./activity-overview.component.scss']
})
export class ActivityOverviewComponent implements OnInit, AfterViewInit {
  // Table headers for Overview
  overviewHeaders = [
    'Emp ID', 'Emp Name', 'Position', 'Location', 'Reporting Manager', 'Last DPR Posted Date',
    'No. of Activity Assigned', 'No. of Activity Progress Posted',
    'No. of DPR Posted', 'No. of Activity Completed',
    'Activity Work in Progress', 'Activity Pending',
    'Activity Forecast', 'Workforce Allocated',
  ];
  displayFilter: boolean = false;

  // Table data for Overview (Dynamic Example)
  overviewData: any[] = [];
  projectNumber: any;
  reporterId: any;
  filters: { [key: string]: string } = {};
  filtersStatus: { [key: string]: string } = {};  // For filtering status headers

  sortColumn: string = 'Emp ID';
  sortDirection: 'asc' | 'desc' = 'asc';
  isFiltering: boolean = false;
  pageSize: number = 5; // Default entries per page
  pageSizes: number[] = [5, 10, 20, 50];
  currentPage: number = 1;
  totalActivities: any[] = [];
  activities: any[] = [];
  count: any;
  assignedCount: number = 0;
  unassignedCount: number = 0;
  searchQuery: any;
  showOverviewTable: boolean = true;
  showStatusTable: boolean = false;
  isStatusDataVisible: boolean = false;
  drillCount: any;
  paginationData1: any[] = [];
  paginationData2: any[] = [];
  filteredStatusData1: any[] = [];
  filteredStatusData: any[] = [];
  expandedRows: { [key: string]: boolean } = {};
  projectList: any[] = [];
  selectedPjtId!: number;

  // Table headers for Status
  statusHeaders = [
    'Act ID', 'Act Description', 'BOQ No', 'BOQ Description', 'Rev. BOQ Qty',
    'WBS Name', 'Planned Duration', 'Planned Start Date', 'Planned Finish Date',
    'Actual Start Date', 'Actual Finish Date', 'Act Duration', 'Actual Work Done Qty',
    'Schedule %', 'Performance %', 'Time Elapsed Duration', 'Remaining Duration',
    'Delayed Finish (Y/N)', 'Assigned (Y/N)', 'Assigned To', 'Act Status'
  ];
  sortColumn2: string = 'Act ID';
  sortDirection2: 'asc' | 'desc' = 'asc';
  expandedActivity: boolean[] = [];


  // Table data for Status (Dynamic Example)
  statusData: any[] = [];

  chartLabels: string[] = [];
  chartSeries: number[] = [];

  legend: ApexLegend = {
    position: 'bottom',
    horizontalAlign: 'center',
    fontSize: '15px',
    labels: {
      useSeriesColors: true
    }
  };

  constructor(private cdr: ChangeDetectorRef, private commonservice: CommonService, private dprService: DprService, private router: Router, private datePipe: DatePipe) { }

  // Count Activities by Site Engineer
  countActivitiesBySiteEngineer() {
    const siteEngineerActivityMap: { [key: string]: number } = {};
    this.overviewData.forEach(row => {
      const siteEngineerName = row[1];  // Emp Name (Site Engineer)
      const activitiesAssigned = row[5];  // Number of Activity Assigned (Column index 5)

      if (siteEngineerName) {
        if (!siteEngineerActivityMap[siteEngineerName]) {
          siteEngineerActivityMap[siteEngineerName] = 0;
        }
        siteEngineerActivityMap[siteEngineerName] += Number(activitiesAssigned);
      }
    });

    this.chartLabels = Object.keys(siteEngineerActivityMap);
    this.chartSeries = Object.values(siteEngineerActivityMap);
    this.cdr.detectChanges();
  }

  ngOnInit() {
    this.getAllPjt();
    // this.projectNumber = sessionStorage.getItem('projectNumber');
    this.reporterId = sessionStorage.getItem('loggedInUser');
    // this.countActivitiesBySiteEngineer();
    // this.getAllActivites();
    // this.getAllStatus();
    // this.cdr.detectChanges();
    // this.activityBreakdown(1);
    // this.activityBreakdown(2);
  }

  getAllActivites() {
    //debugger;
    const Id = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    const param = { projectId: this.projectNumber, cmId: role == 'Construction Manager' ? Id : '', Id, statuscode: role == 'Construction Manager' ? 1 : 2 };
    this.commonservice.getAllSiteEngineersdpr(param, Apiendpoint.dprPosted).subscribe(
      (res: { body: { details: any[]; }; }) => {
        if (res.body && res.body.details && res.body.details.length > 0) {
          this.overviewData = res.body.details;
          this.filteredStatusData = [...this.overviewData];
          this.paginationData1 = [...this.filteredStatusData]
          this.updatePaginatedDetails();
          // Initialize filter object with empty strings
          this.overviewHeaders.forEach(header => {
            this.filters[header] = '';
          });

          this.cdr.detectChanges();

        } else {
          //console.error('No details found in the response');
        }
      },
      (error: any) => {
        //console.error('Error fetching site engineer details:', error);
      }
    );
  }
  applyFilter() {
    this.filteredStatusData = this.overviewData.filter(row => {
      return this.overviewHeaders.every(header => {
        const filterValue = this.filters[header]?.trim().toLowerCase() || '';
        const rowValue = this.getRowValue(row, header)?.toString().toLowerCase() || ''; // The value from the row

        return rowValue.includes(filterValue);
      });
    });
    console.log(this.filteredStatusData)
    this.updatePaginatedDetails()
    // this.cdr.detectChanges();
  }
toggleExpand(firNo: any, event: Event): void {
    event.stopPropagation(); // Prevents triggering row click
    this.expandedRows[firNo] = !this.expandedRows[firNo];
  }
  toggleExpandActivity(index: number, event: MouseEvent): void {
  event.stopPropagation();
  this.expandedActivity[index] = !this.expandedActivity[index];
}

  applyStatusFilter() {
    this.filteredStatusData1 = this.statusData.filter(row => {
      return this.statusHeaders.every((header) => {
        const filterValue = this.filtersStatus[header]?.trim().toLowerCase() || '';
        const rowValue = this.getStatusRowValue(row, header)?.toString().toLowerCase() || '';

        return rowValue.includes(filterValue);
      });
    });
    this.updatePaginatedDetails()
    // this.cdr.detectChanges();
  }

  getAllStatus() {
    const param = { projectId: this.projectNumber };
    this.commonservice.getAllSiteEngineers(param, Apiendpoint.GetBOQActivityDetailsByProject).subscribe(
      (res: { body: { details: any[]; }; }) => {
        if (res.body && res.body.details && res.body.details.length > 0) {
          this.statusData = res.body.details;
          this.filteredStatusData1 = [...this.statusData];
          this.paginationData2 = [...this.filteredStatusData1]
          console.log(this.paginationData2)
          // Initialize filter object with empty strings
          this.statusHeaders.forEach(header => {
            this.filtersStatus[header] = '';
          });
        } else {
          //console.error('No details found in the response');
        }
      },
      (error: any) => {
        //console.error('Error fetching site engineer details:', error);
      }
    );
  }

  // Chart Options - Assigned Activity Chart
  assignedChartOptions: ChartOptions = {
    series: [this.assignedCount, this.unassignedCount],
    chart: {
      type: 'donut',
      width: '380',
    },
    title: {
      text: '',
      align: 'center',
      style: {
        fontSize: '16px',
        fontWeight: 'bold',
        color: '#263238'
      }
    },
    labels: ['Assigned', 'Unassigned'],
    colors: ['#FF4560', '#00E396'],
    tooltip: {
      enabled: true,
      theme: 'dark',
      y: {
        formatter: function (val: number) {
          return `${val} Activities`;
        }
      }
    },
    legend: {
      position: 'bottom',
      horizontalAlign: 'center',
      floating: false
    },
    plotOptions: {
      pie: {
        donut: {
          size: '70%',
          labels: {
            show: true,
            total: {
              show: true,
              label: 'Total',
              formatter: function (w: { globals: { seriesTotals: number[] } }) {
                const total = w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
                return `${total}`;
              }
            }
          }
        }
      }
    },
    dataLabels: {
      enabled: true,
      style: {
        fontSize: '12px',
        fontWeight: 'normal',
        colors: ['#fff']
      }
    },
    fill: {
      opacity: 1
    }
  };

  // Chart Options - Activity Status Overview
  activityStatusChartOptions: ChartOptions = {
    series: [30, 11, 7, 9],
    chart: {
      type: 'donut',
      width: '100%',
    },
    title: {
      text: 'Activity Status Overview',
      align: 'center',
      style: {
        fontSize: '16px',
        fontWeight: 'bold',
        color: '#333'
      }
    },
    labels: ['Completed', 'In Progress', 'Pending', 'Forecast'],
    colors: ['#ffc107', '#17a2b8', '#28a745', '#dc3545'],
    tooltip: {
      enabled: true,
      style: {
        fontSize: '12px',
        fontFamily: 'Arial, sans-serif'
      }
    },
    legend: {
      position: 'bottom',
      horizontalAlign: 'center',
      fontSize: '15px',
      labels: {
        useSeriesColors: true
      }
    },
    plotOptions: {
      pie: {
        donut: {
          size: '50%',
          labels: {
            show: true,
            total: {
              show: true,
              label: 'Total',
              formatter: (w: { globals: { seriesTotals: any[]; }; }) => {
                const total = w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
                return `${total}`;
              }
            }
          }
        }
      }
    },
    dataLabels: {
      enabled: true,
      style: {
        fontSize: '12px',
        fontFamily: 'Arial, sans-serif'
      }
    },
    fill: {
      opacity: 1
    }
  };

  // Chart Options - Activities by Site Engineer (Dynamic)
  reportingManagerChartOptionsDuplicate: ChartOptions = {
    series: this.chartSeries,
    chart: {
      type: 'donut',
      width: '100%',
    },
    title: {
      text: 'Activities by Site Engineer',
      align: 'center',
      style: {
        fontSize: '16px',
        fontWeight: 'bold',
        color: '#333'
      }
    },
    labels: this.chartLabels,
    colors: ['#e74c3c', '#f39c12', '#2ecc71', '#3498db'],
    tooltip: {
      enabled: true,
      style: {
        fontSize: '12px',
        fontFamily: 'Arial, sans-serif'
      }
    },
    legend: this.legend,
    plotOptions: {
      pie: {
        donut: {
          size: '50%',
          labels: {
            show: true,
            total: {
              show: true,
              label: 'Total',
              formatter: (w: { globals: { seriesTotals: any[]; }; }) => {
                const total = w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
                return `${total}`;
              }
            }
          }
        }
      }
    },
    dataLabels: {
      enabled: true,
      style: {
        fontSize: '12px',
        fontFamily: 'Arial, sans-serif'
      }
    },
    fill: {
      opacity: 1
    }
  };

  ngAfterViewInit() {
    setTimeout(() => {
      this.reportingManagerChartOptionsDuplicate.series = this.chartSeries;
      this.reportingManagerChartOptionsDuplicate.labels = this.chartLabels;
      this.cdr.detectChanges();
    }, 0);
  }

  getTotal(column: string): number {
    // return this.overviewData.reduce((total, row) => total + (row[column] || 0), 0);
    const dataToUse = this.filteredStatusData.length > 0 ? this.filteredStatusData : this.overviewData;
    return dataToUse.reduce((total, row) => total + (row[column] || 0), 0);
  }

  onEmployeeClick(employee: any) {
    //console.log('Employee clicked:', employee);

    const projectNo = sessionStorage.getItem('projectNumber') ?  sessionStorage.getItem('projectNumber') : this.projectNumber;
    // const reporterId = sessionStorage.getItem('loggedInUser');

    const empId = employee.personNumberTdc;
    if (!projectNo || !empId) {
      //console.error('Missing required data for the API request:', { projectNo, empId });
      return;
    }

    this.showOverviewTable = false;
    this.showStatusTable = true;



    this.commonservice.materialDrill({ projectNo, empId }, Apiendpoint.GetBOQActivityDetailsByProject).subscribe(
      (response) => {
        this.statusData = response.body ? response.body.details : [];

        this.drillCount = response.body.count;
        this.filteredStatusData1 = [...this.statusData];
        this.paginationData2 = [...this.filteredStatusData1]
        if (this.statusData.length === 0) {
        }
        // this.cdr.detectChanges();
      },
      (error) => {
        this.statusData = [];
        this.cdr.detectChanges();
      }
    );
    this.currentPage = 1;
    this.updatePaginatedDetails();
  }

  goBackToOverview() {
    this.showOverviewTable = true;
    this.showStatusTable = false;
    this.currentPage = 1;
    this.updatePaginatedDetails();
  }

  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'Emp ID': return row.id;
      case 'Emp Name': return row.name;
      case 'Position': return row.position;
      case 'Location': return row.location;
      case 'Reporting Manager': return row.reportingManager;
      case 'Last DPR Posted Date': return row.lastDPRPostedDate ? this.datePipe.transform(row.lastDPRPostedDate, 'dd-MM-yyyy') : '';
      case 'No. of Activity Assigned': return row.assignedCount;
      case 'No. of Activity Progress Posted': return row.activityProgressPosted;
      case 'No. of DPR Posted': return row.dprPosted;
      case 'No. of Activity Completed': return row.completedCount;
      case 'Activity Work in Progress': return row.inProgressCount;
      case 'Activity Pending': return row.pendingCount;
      case 'Activity Forecast': return row.foreCastCount;
      case 'Workforce Allocated': return row.employeeCount;
      default: return ''; // Return empty if the header doesn't match any property
    }
  }

  getStatusRowValue(row: any, header: string): any {
    switch (header) {
      case 'Act ID': return row.activityId;
      case 'Act Description': return row.activityName;
      case 'BOQ No': return row.boqNo;
      case 'BOQ Description': return row.boqDescription;
      case 'Rev. BOQ Qty': return row.boqQty;
      case 'WBS Name': return row.wbsName;
      case 'Planned Duration': return row.plannedDuration;
      case 'Planned Start Date': return row.plannedStart ? this.datePipe.transform(row.plannedStart, 'dd-MM-yyyy') : '';
      case 'Planned Finish Date': return row.plannedFinish ? this.datePipe.transform(row.plannedFinish, 'dd-MM-yyyy') : '';
      case 'Actual Start Date': return row.actualStart ? this.datePipe.transform(row.actualStart, 'dd-MM-yyyy') : '';
      case 'Actual Finish Date': return row.actualFinish ? this.datePipe.transform(row.actualFinish, 'dd-MM-yyyy') : '';
      case 'Act Duration': return row.actualDuration;
      case 'Actual Work Done Qty': return row.actualWorkDoneQty;
      case 'Schedule %': return row.schedulePerc;
      case 'Performance %': return row.performance;
      case 'Time Elapsed Duration': return row.timeElapsedDuration;
      case 'Remaining Duration': return row.remainingDuration;
      case 'Delayed Finish (Y/N)': return row.isFinishDelayed;
      case 'Assigned (Y/N)': return row.isAssigned;
      case 'Assigned To': return row.assignedTo;
      case 'Act Status': return row.activityStatus;
      default: return '';  // Return empty if the header doesn't match any property
    }
  }

  toggleFilter() {
    this.displayFilter = !this.displayFilter;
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
    this.filteredStatusData.sort((a: any, b: any) => {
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

  sortData2(column: string): void {
    if (this.isFiltering) return;
    if (this.sortColumn2 === column) {
      this.sortDirection2 = this.sortDirection2 === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn2 = column;
      this.sortDirection2 = 'asc';
    }
    this.sortPaginatedData2();
  }

  sortPaginatedData2(): void {
    this.filteredStatusData1.sort((a: any, b: any) => {
      let valueA = a[this.mapColumnKey2(this.sortColumn2)] ?? '';
      let valueB = b[this.mapColumnKey2(this.sortColumn2)] ?? '';
      if (typeof valueA === 'string') {
        valueA = valueA.toLowerCase();
        valueB = valueB.toLowerCase();
      }
      if (!isNaN(valueA) && !isNaN(valueB)) {
        valueA = Number(valueA);
        valueB = Number(valueB);
      }
      if (valueA < valueB) return this.sortDirection2 === 'asc' ? -1 : 1;
      if (valueA > valueB) return this.sortDirection2 === 'asc' ? 1 : -1;
      return 0;
    });
  }



  // Map column headers to keys
  mapColumnKey(column2: string): string {
    const columnMap: { [key: string]: string } = {
      'Emp ID': 'personNumberTdc',
      'Emp Name': 'name',
      'Position': 'postion',
      'Location': 'location',
      'Reporting Manager': 'reportingManager',
      'Last DPR Posted Date': 'lastDPRPostedDate',
      'No. of Activity Assigned': 'assignedCount',
      'No. of Activity Progress Posted': 'activityProgressPosted',
      'No. of DPR Posted': 'dprPosted',
      'No. of Activity Completed': 'completedCount',
      'Activity Work in Progress': 'inProgressCount',
      'Activity Pending': 'pendingCount',
      'Activity Forecast': 'foreCastCount',
      'Workforce Allocated': 'employeeCount'
    };
    return columnMap[column2] || column2;
  }

  mapColumnKey2(column: string): string {
    const columnMap: { [key: string]: string } = {
      'Act ID': 'activityId',
      'Act Description': 'activityName',
      'BOQ No': 'boqNo',
      'BOQ Description': 'boqDescription',
      'Rev. BOQ Qty': 'boqQty',
      'WBS Name': 'wbsName',
      'Planned Duration': 'plannedDuration',
      'Planned Start Date': 'plannedStart',
      'Planned Finish Date': 'plannedFinish',
      'Actual Start Date': 'actualStart',
      'Actual Finish Date': 'actualFinish',
      'Act Duration': 'actualDuration',
      'Actual Work Done Qty': 'actualWorkDoneQty',
      'Schedule %': 'schedulePerc',
      'Performance %': 'performance',
      'Time Elapsed Duration': 'timeElapsedDuration',
      'Remaining Duration': 'remainingDuration',
      'Delayed Finish (Y/N)': 'isFinishDelayed',
      'Assigned (Y/N)': 'isAssigned',
      'Assigned To': 'assignedTo',
      'Act Status': 'activityStatus',
    };
    return columnMap[column] || column;
  }


  updatePaginatedDetails(): void {
    const pageSize = Number(this.pageSize);
    const start = (this.currentPage - 1) * pageSize;
    const end = start + pageSize;
    if (this.showOverviewTable) {
      this.paginationData1 = this.filteredStatusData.slice(start, end);
    }
    else {
      this.paginationData2 = this.filteredStatusData1.slice(start, end)
    }
    // this.overviewData = this.overviewData.slice(start, end);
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
    const dataLength: number = this.showOverviewTable ? this.filteredStatusData.length : this.filteredStatusData1.length
    return Math.ceil(dataLength / this.pageSize);
  }



  activityBreakdown(statuscode: any) {
    const proNumber = sessionStorage.getItem('projectNumber') ? sessionStorage.getItem('projectNumber') : this.projectNumber;
    const cmId = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    this.dprService.getAllunassignedEmpwithcm(role == 'Construction Manager' ? cmId : '', statuscode, proNumber, Apiendpoint.GetBOQActivityList)
      .subscribe((res) => {
        this.totalActivities = res.body.details;
        this.activities = [...this.totalActivities];
        if (statuscode === 1) {
          this.assignedCount = res.body.count;
          console.log(res.body.count, '1')
        } else if (statuscode === 2) {
          this.unassignedCount = res.body.count;
          console.log(res.body.count, '2')

        }
        this.updateAssignedChart();
      });

  }

  updateAssignedChart() {
    this.assignedChartOptions = { ...this.assignedChartOptions, series: [this.assignedCount, this.unassignedCount], };
    this.cdr.detectChanges();
  }

  navigateToAssignment() {
    const login = sessionStorage.getItem('roleName')
    if(login == 'Project Director') return
    this.router.navigate(['/siteengineersassignment']);
  }


  filterActivities(): void {
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';
    if (searchTerm) {
      this.filteredStatusData = this.overviewData.filter((activity: any) => {
        return (
          this.toLowerCaseSafe(activity.id).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.personNumberTdc).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.name).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.agencyName).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.location).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.postion).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.reportingManager).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.assignedCount).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.pendingCount).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.inProgressCount).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.completedCount).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.foreCastCount).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.employeeCount).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.dprPosted).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.activityProgressPosted).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.lastDPRPostedDate).includes(searchTerm)

        );
      });
    } else {
      this.filteredStatusData = [...this.overviewData];
    }
    this.updatePaginatedDetails();
  }
  // private toLowerCaseSafe(value: any): string {
  //   return typeof value === 'string' ? value.toLowerCase() : String(value).toLowerCase();
  // }

  private toLowerCaseSafe(value: any): string {
    if (!isNaN(Date.parse(value))) {
      return (
        this.datePipe.transform(value, 'dd-MM-yyyy')?.toLowerCase() ?? ''
      );
    }
    return String(value).toLowerCase();
  }


  //#region Across the project

  //check wheather logged user is pd or not
  get isPDLogin() {
    // return sessionStorage.getItem('roleName')?.toString() === 'Project Director'
  return (
  sessionStorage.getItem('roleName') === 'Project Director' ||
  sessionStorage.getItem('roleName') === 'Operational Director'
);
  }

  //fetch all project details
  getAllPjt() {
    if (!this.isPDLogin) {
      this.projectNumber = sessionStorage.getItem('projectNumber');
      this.reporterId = sessionStorage.getItem('loggedInUser');
      this.loadAllData();
      return;
    }
    this.reporterId = sessionStorage.getItem('loggedInUser');
    this.commonservice.getAllProject({}, Apiendpoint.getAllProjects);
    this.commonservice.allProject$.subscribe((pjtData: any[]) => {
      this.projectList = pjtData;
    });
  }

  //switch project information
  switchPjt() {
    console.log(this.selectedPjtId)
    this.projectNumber = this.selectedPjtId?.toString();
    this.loadAllData()
  }

  loadAllData() {
    this.countActivitiesBySiteEngineer();
    this.getAllActivites();
    this.getAllStatus();
    this.cdr.detectChanges();
    this.activityBreakdown(1);
    this.activityBreakdown(2);
  }


  //#endregion
}
