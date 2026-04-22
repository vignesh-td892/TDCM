import { Component, TemplateRef } from '@angular/core';
import { CommonService } from '../services/common.service';
import { ActivatedRoute } from '@angular/router';
import { SpinnerService } from '../spinner.service';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-mat-overview',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mat-overview.component.html',
  styleUrl: './mat-overview.component.scss'
})
export class MatOverviewComponent {
  sortColumn: string = 'Site Engineer';
  sortOrder: 'asc' | 'desc' = 'asc';

  sortOrder2: 'asc' | 'desc' = 'asc';
  isFiltering: boolean = false;
  sortDirection: 'asc' | 'desc' = 'asc';
  sortDirection2: 'asc' | 'desc' = 'asc';
  sortColumn2: string = 'Site Engineer';
  assetHeaders: string[] = ['Site Engineer', 'DPR ID', 'Act ID', 'BOQ NO', 'GRN No', 'GRN Date', 'Material Code', 'Material Description', 'UOM', 'PO Qty', 'GRN Qty', 'Inspected Qty', 'Issued Qty', 'Installed Qty', 'Stocks in Stores Qty', 'Variance', 'Wastage'];
  // assetDetails: any[] = [];
  statusHeaders: string[] = ['Site Engineer', 'Act ID', 'Act Description', 'BOQ No', 'BOQ Description', 'Date', 'Installed Qty'];
  displayedAssets: any[] = [];
  expandedRow: number | null = null;
  showFirstTable = true;
  activityTable: any[] = [];
  dprId: any;
  drillCount: any[] = [];
  searchQuery: any;
  counts: any;

  projectId!: any;
  count: any = 0;
  filteredStatusData: any[] = [];

  displayFilter: boolean = false;
  displayedAssets2: any[] = [];
  materials: any[] = [];
  materialTable: any[] = [];
  materialTable2: any[] = [];
  // totalActivities:any;
  projectNumber: any;
  selectedActivity: any;
  counts2: any = 0;

  currentPage: number = 1;
  pageSize: number = 5;
  pageSizes: number[] = [5, 10, 20, 50];
  filters: { [key: string]: string } = {};

  // currentPage2: number = 1;
  // pageSize2: number = 2;
  // pageSizes2: number[] = [2, 10, 20, 50];
  filterStatus: { [key: string]: string } = {};
  filteredStatusData2: any[] = [];
  paginatedData: any[] = [];
  paginatedData1: any[] = [];

  projectList: any[] = [];
  selectedPjtId!: number;
  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50

  constructor(
    private commonService: CommonService,
    private route: ActivatedRoute,
    private Spinner: SpinnerService,
    private modalService: NgbModal,
    private datePipe: DatePipe
  ) { }

  ngOnInit(): void {
    this.getAllPjt();
    // this.projectNumber = sessionStorage.getItem('projectNumber');
    // this.getAsset();
    //console.log('fgvbhnhbhbjnk', this.filterActivities())

    if (history.state.projectNo) {
      setTimeout(() => {
        this.selectedPjtId = history.state.projectNo;
        this.switchPjt()
      }, 500)
    }
  }

  getAsset() {
    const cm = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    const param = { projectId: this.projectNumber, cmId: role == 'Construction Manager' ? cm : '' };
    this.commonService.getAllSiteEngineersforcm(param, Apiendpoint.GetMaterialOverView).subscribe((res) => {
      //console.log('Material fnvf', res);
      this.materials = res.body?.details || [];
      this.materialTable = [...this.materials];
      this.displayedAssets = [...this.materials];
      this.filteredStatusData = [...this.materials];
      this.paginatedData = [...this.filteredStatusData]
      this.assetHeaders.forEach(header => {
        this.filters[header] = '';
      });
      this.count = res.body.count;
      this.updateDisplayedAssets();
    });

  }
  getMaterialDrill(DprId: string) {
    const cm = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    const param = { DprId, projectId: this.projectNumber, cmId: role == 'Construction Manager' ? cm : '' };
    this.commonService.GetMaterialDrillDown(param, Apiendpoint.GetMaterialDrillDown).subscribe((res) => {
      //console.log('Material drill table empde', res);
      this.activityTable = res.body?.details || [];
      this.displayedAssets2 = [...this.activityTable];
      this.filteredStatusData2 = [...this.activityTable];
      this.paginatedData1 = [...this.filteredStatusData2]
      this.statusHeaders.forEach(header => {
        this.filterStatus[header] = '';
      });
      //console.log('mat drill count', this.drillCount)
      this.drillCount = res.body.count;
      this.updateDisplayedAssets();
    });

  }

  filterActivities(): void {
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';
    if (searchTerm) {
      this.filteredStatusData = this.materials.filter((activity: any) => {
        return (
          this.toLowerCaseSafe(activity.siteEngineerName).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.dprId).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.activityId).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.boqNo).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.grnNo).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.materialCode).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.grnDate).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.uom).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.poQty).toString().includes(searchTerm) ||
          this.toLowerCaseSafe(activity.grnQty).toString().includes(searchTerm) ||
          this.toLowerCaseSafe(activity.inspectedQty).toString().includes(searchTerm) ||
          this.toLowerCaseSafe(activity.issuedQty).toString().includes(searchTerm) ||
          this.toLowerCaseSafe(activity.installedQty).toString().includes(searchTerm) ||
          this.toLowerCaseSafe(activity.stockInStores).toString().includes(searchTerm) ||
          this.toLowerCaseSafe(activity.materialDesc).includes(searchTerm)
        );
      });
    } else {
      this.filteredStatusData = [...this.materials];
    }
    this.currentPage = 1;
    this.updateDisplayedAssets();
    this.sortPaginatedData();
  }

  private toLowerCaseSafe(value: any): string {
    if (value === null || value === undefined) return '';
    return typeof value === 'string' ? value.toLowerCase() : String(value).toLowerCase();
  }

  // Sorting logic
  //  sortTable(column: string) {
  //   if (this.sortColumn === column) {
  //     this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc'; // Toggle the sort order
  //   } else {
  //     this.sortColumn = column; // Change the column to be sorted
  //     this.sortOrder = 'asc'; // Default to ascending order
  //   }
  //   // this.displayedAssets = this.filteredStatusData;

  //   this.displayedAssets.sort((a, b) => {
  //     let valA = a[column] != null ? a[column] : '';
  //     let valB = b[column] != null ? b[column] : '';

  //     if (typeof valA === 'string') valA = valA.toLowerCase();
  //     if (typeof valB === 'string') valB = valB.toLowerCase();

  //     if (this.sortOrder === 'asc') {
  //       return valA > valB ? 1 : valA < valB ? -1 : 0;
  //     } else {
  //       return valA < valB ? 1 : valA > valB ? -1 : 0;
  //     }
  //   });

  //   this.currentPage = 1;
  //     this.updateDisplayedAssets();
  // }



  toggleRow(assetId: number) {
    this.expandedRow = this.expandedRow === assetId ? null : assetId;
  }
  openActivityModal(asset: any, content: TemplateRef<any>) {
    this.selectedActivity = asset;
    this.modalService.open(content, { size: 'lg', backdrop: 'static' });
  }


  showActivityTable(dprId: string) {
    if (this.isPDLogin) return
    this.dprId = dprId;
    this.getMaterialDrill(dprId);
    this.showFirstTable = false;
    this.resetPagination();
  }

  goBack() {
    this.showFirstTable = true;
    this.resetPagination();

  }


  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'Site Engineer': return row.siteEngineerName;
      case 'DPR ID': return row.dprId;
      case 'Act ID': return row.activityId;
      case 'BOQ NO': return row.boqNo;
      case 'GRN No': return row.grnNo;
      case 'GRN Date': return row.grnDate;
      case 'Material Code': return row.materialCode;
      case 'Material Description': return row.materialDesc;
      case 'UOM': return row.uom;
      case 'PO Qty': return row.poQty;
      case 'GRN Qty': return row.grnQty;
      case 'Inspected Qty': return row.inspectedQty;
      case 'Issued Qty': return row.issuedQty;
      case 'Stocks in Stores Qty': return row.stockInStores;
      default: return '';
    }
  }

  applyFilter() {
    this.filteredStatusData = this.materials.filter(row => {
      return this.assetHeaders.every(header => {
        const filterValue = this.filters[header]?.trim().toLowerCase() || '';
        const rowValue = this.getRowValue(row, header)?.toString().toLowerCase() || ''; // The value from the row

        return rowValue.includes(filterValue);
      });
    });
    this.currentPage = 1;
    this.updateDisplayedAssets();
    // this.cdr.detectChanges();
  }

  applyFilter2() {
    this.filteredStatusData2 = this.activityTable.filter(row => {
      return this.statusHeaders.every(header => {
        const filterValue = this.filterStatus[header]?.trim().toLowerCase() || '';
        const rowValue = this.getRowValue2(row, header)?.toString().toLowerCase() || '';

        return filterValue === '' || rowValue.includes(filterValue);
      });
    });
    this.currentPage = 1;
    this.updateDisplayedAssets();
  }

  getRowValue2(row: any, header: string): any {
    switch (header) {
      case 'Site Engineer': return row.siteEngineerName;
      case 'Act ID': return row.activityId;
      case 'Act Description': return row.activityDesc;
      case 'BOQ No': return row.boqNo;
      case 'BOQ Description': return row.boqDesc;
      case 'Date': return row.date ? this.datePipe.transform(row.date, 'dd-MM-yyy') : '';
      case 'Installed Qty': return row.installedQty;
      default: return '';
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

  // Handle sorting
  sortData2(column2: string): void {
    if (this.isFiltering) return;
    if (this.sortColumn2 === column2) {
      this.sortDirection2 = this.sortDirection2 === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn2 = column2;
      this.sortDirection2 = 'asc';
    }
    this.sortPaginatedData2();
  }

  // Map column headers to keys
  mapColumnKey(column: string): string {
    const columnMap: { [key: string]: string } = {
      'Site Engineer': 'siteEngineerName',
      'DPR ID': 'dprId',
      'Act ID': 'activityId',
      'BOQ NO': 'boqNo',
      'GRN No': 'grnNo',
      'GRN Date': 'grnDate',
      'Material Code': 'materialCode',
      'Material Description': 'materialDesc',
      'UOM': 'uom',
      'PO Qty': 'poQty',
      'GRN Qty': 'grnQty',
      'StatInspected Qtyus': 'inspectedQty',
      'Issued Qty': 'issuedQty',
      'Stocks in Stores Qty': 'stockInStores'
    };
    return columnMap[column] || column;
  }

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

  // Apply sorting to paginated activities
  sortPaginatedData2(): void {
    this.filteredStatusData2.sort((a: any, b: any) => {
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
  mapColumnKey2(column: string): string {
    const columnMap: { [key: string]: string } = {
      'Site Engineer': 'siteEngineerName',
      'Act ID': 'activityId',
      'Act Description': 'activityDesc',
      'BOQ No': 'boqNo',
      'BOQ Description': 'boqDesc',
      'Date': 'date',
      'Installed Qty': 'installedQty'
    };
    return columnMap[column] || column;
  }


  // updateDisplayedAssets(): void {
  //   const pageSize = this.pageSize;
  //   const start = (this.currentPage - 1) * pageSize;
  //   const end = start + pageSize;
  //   this.displayedAssets = this.filteredStatusData.slice(start, end);
  //   // this.counts = this.materialTable.length;
  // }

  // updatePageSize(size: any): void {
  //   this.pageSize = size;
  //   this.currentPage = 1;
  //   this.updateDisplayedAssets();
  // }

  // prevPage(): void {
  //   if (this.currentPage > 1) {
  //     this.currentPage--;
  //     this.updateDisplayedAssets();
  //   }
  // }

  // nextPage(): void {
  //   if (this.currentPage < this.totalPages()) {
  //     this.currentPage++;
  //     this.updateDisplayedAssets();
  //   }
  // }

  // setPage(page: number): void {
  //   this.currentPage = page;
  //   this.updateDisplayedAssets();
  // }

  // totalPages(): number {
  //   return Math.ceil(this.filteredStatusData.length / this.pageSize);
  // }

  updateDisplayedAssets(): void {
    const pageSize = this.pageSize;
    const start = (this.currentPage - 1) * pageSize;
    const end = start + pageSize;
    if (this.showFirstTable) {
      this.paginatedData = this.filteredStatusData.slice(start, end);
    }
    else {
      this.paginatedData1 = this.filteredStatusData2.slice(start, end);
    }    // this.displayedAssets = this.filteredStatusData.slice(start, end);
    // this.counts = this.materialTable.length;
  }

  updatePageSize(size: any): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.updateDisplayedAssets();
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
    const dataLength: number = this.showFirstTable ? this.filteredStatusData.length : this.filteredStatusData2.length;
    return Math.ceil(dataLength / this.pageSize);
  }

  resetPagination() {
    this.currentPage = 1;
    this.updateDisplayedAssets();
  }

  // updateDisplayedAssets2(): void {
  //   const pageSize = this.pageSize2;
  //   const startIndex = (this.currentPage2 - 1) * pageSize;
  //   const endIndex = startIndex + pageSize;
  //   this.displayedAssets2 = this.filteredStatusData2.slice(startIndex, endIndex);
  //   // this.counts = this.filteredStatusData.length;
  // }

  // updatePageSize2(size2: any): void {
  //   this.pageSize2 = size2;
  //   this.currentPage2 = 1;
  //   this.updateDisplayedAssets2();
  // }

  // prevPage2(): void {
  //   if (this.currentPage2 > 1) {
  //     this.currentPage2--;
  //     this.updateDisplayedAssets2();
  //   }
  // }

  // nextPage2(): void {
  //   if (this.currentPage2 < this.totalPages2()) {
  //     this.currentPage2++;
  //     this.updateDisplayedAssets2();
  //   }
  // }

  // setPage2(page2: number): void {
  //   this.currentPage2 = page2;
  //   this.updateDisplayedAssets2();
  // }

  // totalPages2(): number {
  //   return Math.ceil(this.filteredStatusData2.length / this.pageSize2);
  // }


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
    this.commonService.getAllProject({}, Apiendpoint.getAllProjects);
    this.commonService.allProject$.subscribe((pjtData: any[]) => {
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
    this.getAsset();
  }

  //#endregion


}

