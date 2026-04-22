import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonService } from '../services/common.service';
import { CommonModule, DatePipe } from '@angular/common';
import { NgApexchartsModule } from 'ng-apexcharts';
import { DprDashboardComponent } from '../dpr-dashboard/dpr-dashboard.component';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import * as XLSX from 'xlsx';
import { Location } from '@angular/common';

@Component({
  selector: 'app-progress-posted',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  providers: [DatePipe],
  templateUrl: './progress-posted.component.html',
  styleUrl: './progress-posted.component.scss'
})
export class ProgressPostedComponent implements OnInit {
  statusHeaders = [
    'Act ID', 'Act Description', 'BOQ No', 'BOQ Description','BOQ Qty', 'Rev. BOQ Qty',
    'WBS Name', 'Submission Date', 'Planned Duration', 'Planned Start Date', 'Planned Finish Date',
    'Actual Start Date', 'Actual Finish Date', 'Actual Duration', 'Actual Work Done Qty',
    'Schedule %', 'Performance %', 'Time Elapsed Duration', 'Remaining Duration',
    'Delayed Finish (Y/N)', 'Assigned (Y/N)', 'Assigned To', 'Actual Status'
  ];

  statusKeys = [
    'actId', 'actDescription', 'boqNo', 'boqDescription', 'qty','revBoqQty',
    'wbsName', 'createdDate', 'planedDuration', 'planedStartDate', 'planedFinishDate',
    'actualStart', 'actualFinish', 'actualDuration', 'actualWorkDoneQty',
    'schedule', 'performance', 'timeElapsedDuration', 'remainingTime',
    'delayed', 'assigned', 'assignedTo', 'actStatus'
  ];


  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  statusData: any[] = [];
  filteredStatusData: any[] = [];
  filters: { [key: string]: string } = {};
  displayFilter: boolean = false;
  isExpanded: { [key: string]: boolean } = {};
  pageSize: number = 5;
  pageSizes: number[] = [5, 10, 20, 50];
  currentPage: number = 1;
  PaginatedData: any[] = [];
  searchQuery: any;
  isFiltering: boolean = true;
  siteEngineerId: any;
  truncatedBoqDesRow: { [key: number]: boolean } = {};
  truncatedActDesRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50

  // 🔽 Drill-down variables
  isDrillDownView: boolean = false;
  selectedActivityId: string = '';
  childStatusData: any[] = [];
  childPaginatedData: any[] = [];

  constructor(
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute,
    private commonservice: CommonService,
    private datePipe: DatePipe,
    private location:Location
  ) { }

  ngOnInit() {
    this.siteEngineerId = this.route.snapshot.queryParamMap.get('id');
    this.getProgressposted();
  }

  getProgressposted() {
    const projectNo = history.state.projectId ? history.state.projectId : sessionStorage.getItem('projectNumber');
    const cmId = sessionStorage.getItem('personNumberTdc');
    const user = sessionStorage.getItem('roleName');

    if (!projectNo) return;

    const param = {
      projectId: projectNo,
      cmId: user == 'Construction Manager' ? cmId : '',
      siteEnggId: this.siteEngineerId || ''
    };
    this.commonservice.getAllSiteEngineersforcmwithSE(param, Apiendpoint.DPRGetActivityBoqs)
      .subscribe((response: { body: { details: any[] } }) => {
        this.statusData = response.body?.details || [];
        this.statusData.sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime());
        this.statusData.map((val: any) => {
          val.performance = Number(val.performance.toFixed(2));
          val.schedule = Number(val.schedule.toFixed(2));
          return val;
        })
        this.filteredStatusData = [...this.statusData];
        this.PaginatedData = [...this.filteredStatusData];
        this.statusKeys.forEach(key => this.filters[key] = '');
        this.cdr.detectChanges();
        this.updatePaginatedDetails();
      }, error => {
        this.statusData = [];
        this.filteredStatusData = [];
        this.updatePaginatedDetails();
        this.cdr.detectChanges();
      });
  }

  // Drill-down
  showDrillDown(actId: string, boqNo: any): void {
    const cmId = sessionStorage.getItem('personNumberTdc');
    const user = sessionStorage.getItem('roleName');
    this.isDrillDownView = true;
    this.selectedActivityId = actId;

    const param = {
      projectId: history.state.projectId ? history.state.projectId : sessionStorage.getItem('projectNumber'),
      activityId: actId,
      boqNo: boqNo,
      cmId: user == 'Construction Manager' ? cmId : '',
      siteEnggId: this.siteEngineerId || ''
    };

    this.commonservice.getAllSiteEngineersdrilldown(param, Apiendpoint.GetActivityPosted)
      .subscribe((response: { body: { details: any[] } }) => {
        this.childStatusData = response.body?.details || [];
        this.childPaginatedData = [...this.childStatusData];
        this.currentPage = 1;
        this.updatePaginatedChildDetails();
      }, error => {
        this.childStatusData = [];
        this.childPaginatedData = [];
      });
  }

  goBack(): void {
    this.isDrillDownView = false;
    this.selectedActivityId = '';
    this.childStatusData = [];
    this.childPaginatedData = [];
    this.currentPage = 1;
    this.updatePaginatedDetails();
  }

  // Filtering
  applyFilter() {
    if (this.currentPage !== 1) this.currentPage = 1;
    this.filteredStatusData = this.statusData.filter(row => {
      return this.statusKeys.every(key => {
        const filterValue = this.filters[key]?.trim().toLowerCase() || '';
        let cellValue = row[key];
        if (cellValue && !isNaN(Date.parse(cellValue))) {
          cellValue = this.datePipe.transform(cellValue, 'dd MMM yyyy')?.toLowerCase() ?? '';
        } else {
          cellValue = cellValue?.toString().toLowerCase() || '';
        }
        return cellValue.includes(filterValue);
      });
    });
    this.updatePaginatedDetails();
  }

  filterActivities(): void {
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';
    if (searchTerm) {
      this.currentPage = 1;
      this.filteredStatusData = this.statusData.filter(activity =>
        this.statusKeys.some(key => this.toLowerCaseSafe(activity[key]).includes(searchTerm))
      );
    } else {
      this.filteredStatusData = [...this.statusData];
    }
    this.updatePaginatedDetails();
  }

  private toLowerCaseSafe(value: any): string {
    if (!isNaN(Date.parse(value))) {
      return this.datePipe.transform(value, 'dd MMM yyyy')?.toLowerCase() ?? '';
    }
    return String(value).toLowerCase();
  }

  toggleFilter() {
    this.displayFilter = !this.displayFilter;
  }

  getShortText(text: string, limit: number = 20): string {
    if (!text) return '';
    const words = text.split(' ');
    return words.length <= limit ? text : words.slice(0, limit).join(' ') + '...';
  }

  toggleExpand(id: string | number) {
    this.isExpanded[id] = !this.isExpanded[id];
  }

  // Pagination (Parent)
  updatePaginatedDetails(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.PaginatedData = this.filteredStatusData.slice(start, end);
  }

  // Pagination (Child)
  updatePaginatedChildDetails(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.childPaginatedData = this.childStatusData.slice(start, end);
  }

  updatePageSize(size: any): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.isDrillDownView ? this.updatePaginatedChildDetails() : this.updatePaginatedDetails();
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.isDrillDownView ? this.updatePaginatedChildDetails() : this.updatePaginatedDetails();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
      this.isDrillDownView ? this.updatePaginatedChildDetails() : this.updatePaginatedDetails();
    }
  }

  totalPages(): number {
    const data = this.isDrillDownView ? this.childStatusData : this.filteredStatusData;
    return Math.ceil(data.length / this.pageSize);
  }

  // Sorting
  sortData(column: string): void {
    if (this.displayFilter) return;

    this.sortDirection = this.sortColumn === column && this.sortDirection === 'asc' ? 'desc' : 'asc';
    this.sortColumn = column;

    const data = this.isDrillDownView ? this.childPaginatedData : this.PaginatedData;

    data.sort((a: any, b: any) => {
      let valA = a[column];
      let valB = b[column];
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
      return this.sortDirection === 'asc' ? (valA > valB ? 1 : -1) : (valA < valB ? 1 : -1);
    });
  }

  // Cumulative Calculations
  get performaceCumulative() {
    let propName: string = this.isDrillDownView ? 'childStatusData' : 'statusData';
    let actualData = (this as any)[propName];
    if (!actualData.length) return 0;
    const sum = actualData.reduce((acc: any, val: any) => acc + (parseFloat(val?.performance) || 0), 0);
    return Number((sum / actualData.length).toFixed(2));
  }

  get scheduleCumulative() {
    let propName: string = this.isDrillDownView ? 'childStatusData' : 'statusData';
    let actualData = (this as any)[propName];
    if (!actualData.length) return 0;
    const sum = actualData.reduce((acc: any, val: any) => acc + (parseFloat(val?.schedule) || 0), 0);
    return Number((sum / actualData.length).toFixed(2));
  }


  exportActProgress() {
    if (!this.statusData || this.statusData.length === 0) {
      alert('No BOQ data available for export.');
      return;
    }
    const exportData: any[] = [];
    this.statusData.forEach(act => {
      const rowData: any = {};
      this.statusHeaders.forEach((header, index) => {
        const key = this.statusKeys[index];
        rowData[header] = act[key] ?? '';
      });

      exportData.push(rowData);
    });

    //console.log('Export Data:', exportData);
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
    const colWidths = Object.keys(exportData[0] || {}).map(key => ({
      wch: Math.max(
        key.length, // header length
        ...exportData.map(row => (row[key] ? row[key].toString().length : 0))
      ) + 2
    }));
    worksheet['!cols'] = colWidths;
    const workbook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Activity Progress');
    const fileName = `Activity Progress.xlsx`;
    XLSX.writeFile(workbook, fileName);
  }
  goBackprev(){
    this.location.back();
  }



}



