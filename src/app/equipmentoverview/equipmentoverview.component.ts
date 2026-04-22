import { CommonService } from './../services/common.service';
import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-equipmentoverview',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [DatePipe],
  templateUrl: './equipmentoverview.component.html',
  styleUrls: ['./equipmentoverview.component.scss']
})
export class EquipmentoverviewComponent implements OnInit {
  projectNumber: any;
  equitments: any[] = [];
  equitmentsTable: any[] = [];
  assestNo: any;
  count: any;
  drillCount: any;
  assest: any[] = [];
  activityTable: any[] = [];
  showFirstTable = true;
  sortColumn: string = 'Asset No';
  sortDirection: 'asc' | 'desc' = 'asc';
  sortColumn2: string = 'Used by Site Engineer';
  sortDirection2: 'asc' | 'desc' = 'asc';
  isFiltering: boolean = false;
  pageSize: number = 5; // Default entries per page
  pageSizes: number[] = [5, 10, 20, 50];
  currentPage: number = 1;
  displayFilterAsset: boolean = false;
  displayFilterActivity: boolean = false;
  searchQuery: any;
  paginatedData: any[] = [];
  paginatedData1: any[] = [];
  projectList: any[] = [];
  selectedPjtId!: number;
  truncatedAssetRow: { [key: number]: boolean } = {};
  truncatedActRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50

  constructor(private commonservice: CommonService, private cdr: ChangeDetectorRef, private datePipe: DatePipe) { }

  ngOnInit(): void {
    this.getAllPjt();
    // this.projectNumber = sessionStorage.getItem('projectNumber');
    // this.getEquipment();
  }
  columnHeaders: string[] = [
    'Asset No',
    'Asset Description',
    'Type',
    'Agency Name',
    'Equipment Type',
    'Vehicle Number',
    'Operator Name',
    'Deployed Date',
    'Duration of equipment at site since deployed',
    'Cum.Working Hours',
    'Cum.Idle Hours',
    'Cum.Breakdown Hours'
  ];
  secondHeaders: string[] = [
    'Used by Site Engineer',
    'Date',
    'Act ID',
    'Act Description',
    'Shift Start Time',
    'Shift End Time',
    'Idle Time',
    'Breakdown Time',
    'Hours Worked',
    'Overtime Hours',
    'Total Hours Worked'
  ];

  statusData: any[] = [];
  filteredStatusData: any[] = [];
  filters: { [key: string]: string } = {};
  getEquipment() {
    const param = { projectId: this.projectNumber };
    this.commonservice.getAllSiteEngineers(param, Apiendpoint.GetAssetUsageDetails).subscribe((res) => {
      //console.log('equipment fnvf', res);
      this.equitments = res.body?.details || [];
      this.equitmentsTable = [...this.equitments];
      this.filteredStatusData = [...this.equitments];
      this.paginatedData = [...this.filteredStatusData]
      this.columnHeaders.forEach(header => {
        this.filters[header] = '';
      });

      this.count = res.body.count;
      this.updatePaginatedDetails();
    });
  }
  toggleFilter(tableType: 'asset' | 'activity') {
    tableType === 'asset' ?
      (this.displayFilterAsset = !this.displayFilterAsset) : (this.displayFilterActivity = !this.displayFilterActivity);
  }
  applyFilter() {
    this.filteredStatusData = this.equitments.filter(row => {
      return this.columnHeaders.every(header => {
        const filterValue = this.filters[header]?.trim().toLowerCase() || '';
        const rowValue = this.getRowValue(row, header)?.toString().toLowerCase() || ''; // The value from the row

        return rowValue.includes(filterValue);
      });
    });
    this.updatePaginatedDetails()
    // this.cdr.detectChanges();
  }


  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'Asset No': return row.assetNo;
      case 'Asset Description': return row.assetDesc;
      case 'Type': return row.type;
      case 'Agency Name': return row.agencyName;
      case 'Equipment Type': return row.equipmentType;
      case 'Vehicle Number': return row.vehicleNo;
      case 'Operator Name': return row.operatorName;
      case 'Deployed Date': return row.deployedDate ? this.datePipe.transform(row.deployedDate, 'dd MMM yyyy') : '';
      case 'Duration of equipment at site since deployed': return row.deployedDuration;
      case 'Cum.Working Hours': return row.totalWorkingHours;
      case 'Cum.Idle Hours': return row.totalIdleHours;
      case 'Cum.Breakdown Hours': return row.breadDownHours;
      default: return '';
    }
  }


  getEquipmentDrill(assetNo: string) {
    const param = { projectId: this.projectNumber, assetNo };
    this.commonservice.getEquipmentDrill(param, Apiendpoint.GetAssetUsageDrillDown).subscribe((res) => {
      //console.log('equipment drill table empde', res);
      this.activityTable = res.body?.details || [];
      this.drillCount = res.body.count;
      this.filteredStatusData1 = [...this.activityTable];
      this.paginatedData1 = [...this.filteredStatusData1]
      this.secondHeaders.forEach(header => {
        this.filtersStatus[header] = '';
      });
      //console.log('drill count', this.drillCount)
    });

  }

  showActivityTable(assetNo: string) {
    this.assestNo = assetNo;
    this.getEquipmentDrill(assetNo);
    this.showFirstTable = false;
    this.resetPagination();
  }

  goBack() {
    this.showFirstTable = true;
    this.resetPagination();

  }

  // Calculate Totals
  getTotal(column: string): number {
    // return this.equitmentsTable.reduce((total, row) => total + (row[column] || 0), 0);
    const dataToUse = this.filteredStatusData.length > 0 ? this.filteredStatusData : this.columnHeaders;
    return dataToUse.reduce((total, row) => total + (row[column] || 0), 0);
  }

  filteredStatusData1: any[] = [];
  filtersStatus: { [key: string]: string } = {};
  applyStatusFilter() {
    this.filteredStatusData1 = this.activityTable.filter(row => {
      return this.columnHeaders.every((header) => {
        const filterValue = this.filtersStatus[header]?.trim().toLowerCase() || '';
        const rowValue = this.getStatusRowValue(row, header)?.toString().toLowerCase() || '';

        return rowValue.includes(filterValue);
      });
    });
    this.updatePaginatedDetails()
    // this.cdr.detectChanges();
  }

  getStatusRowValue(row: any, header: string): any {
    switch (header) {
      case 'Used by Site Engineer': return row.siteEngineerName;
      case 'Date': return row.date ? this.datePipe.transform(row.date, 'dd MMM yyyy') : '';
      case 'Act ID': return row.activityId;
      case 'Act Description': return row.activityDescription;
      case 'Shift Start Time': return row.shiftStart;
      case 'Shift End Time': return row.shiftEnd;
      case 'Idle Time': return row.idleTime;
      case 'Breakdown Time': return row.breakDownTime;
      case 'Hours Worked': return row.workedHours;
      case 'Overtime Hours': return row.overTimeHours;
      case 'Total Hours Worked': return row.totalWorkHours;
      default: return '';
    }
  }


  getTotal2(column: string): number {
    // return this.activityTable.reduce((total, row) => total + (row[column] || 0), 0);
    const dataToUse = this.filteredStatusData1.length > 0 ? this.filteredStatusData1 : this.secondHeaders;
    return dataToUse.reduce((total, row) => total + (row[column] || 0), 0);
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
  mapColumnKey(column: string): string {
    const columnMap: { [key: string]: string } = {
      'Asset No': 'assetNo',
      'Asset Description': 'assetDesc',
      'Type': 'type',
      'Agency Name': 'agencyName',
      'Equipment Type': 'equipmentType',
      'Vehicle Number': 'vehicleNo',
      'Operator Name': 'operatorName',
      'Deployed Date': 'deployedDate',
      'Duration of equipment at site since deployed': 'deployedDuration',
      'Cum.Working Hours': 'totalWorkingHours',
      'Cum.Idle Hours': 'totalIdleHours',
      'Cum.Breakdown Hours': 'breadDownHours'
    };
    return columnMap[column] || column;
  }

  mapColumnKey2(column: string): string {
    const columnMap: { [key: string]: string } = {
      'Used by Site Engineer': 'siteEngineerName',
      'Date': 'date',
      'Act ID': 'activityId',
      'Act Description': 'activityDescription',
      'Shift Start Time': 'shiftStart',
      'Shift End Time': 'shiftEnd',
      'Idle Time': 'idleTime',
      'Breakdown Time': 'breakDownTime',
      'Hours Worked': 'workedHours',
      'Overtime Hours': 'overTimeHours',
      'Total Hours Worked': 'totalWorkHours'
    };
    return columnMap[column] || column;
  }


  updatePaginatedDetails(): void {
    const pageSize = Number(this.pageSize);
    const start = (this.currentPage - 1) * pageSize;
    const end = start + pageSize;
    this.showFirstTable ? this.equitments.length : this.activityTable.length
    if (this.showFirstTable) {
      this.paginatedData = this.filteredStatusData.slice(start, end)
    }
    else {
      this.paginatedData1 = this.filteredStatusData1.slice(start, end)
    }
    // this.filteredStatusData = this.filteredStatusData.slice(start, end);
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
    const dataLength: number = this.showFirstTable ? this.filteredStatusData.length : this.filteredStatusData1.length
    return Math.ceil(dataLength / this.pageSize);
  }

  resetPagination() {
    this.currentPage = 1;
    this.updatePaginatedDetails();
  }

  filterActivities(): void {
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';
    if (searchTerm) {
      this.filteredStatusData = this.equitments.filter((activity: any) => {
        return (
          this.toLowerCaseSafe(activity.assetNo).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.assetDesc).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.type).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.agencyName).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.equipmentType).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.vehicleNo).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.operatorName).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.deployedDate).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.deployedDuration).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.totalWorkingHours).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.totalIdleHours).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.breadDownHours).includes(searchTerm)
        );
      });
    } else {
      this.filteredStatusData = [...this.equitments];
    }
    this.updatePaginatedDetails();
  }
  private toLowerCaseSafe(value: any): string {
    if (!isNaN(Date.parse(value))) {
      return (
        this.datePipe.transform(value, 'dd MMM yyyy')?.toLowerCase() ?? ''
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
      this.loadAllData();
      return;
    }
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
    this.getEquipment();
  }


  //#endregion
}



