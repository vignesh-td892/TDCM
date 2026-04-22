import { Component } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from '../services/common.service';
import { Router } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { an } from '@fullcalendar/core/internal-common';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-qs-mir-eligible',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './qs-mir-eligible.component.html',
  styleUrl: './qs-mir-eligible.component.scss'
})
export class QsMirEligibleComponent {
  currentData: any[] = [];
  // headers: string[] = ['MIR No', 'Description', 'Code Status', 'MIR Date', 'BOQ No', 'BOQ description', 'Discipline', 'MIR Qty', 'Inspection Date', 'Client Approved Date', 'Revision No', 'Status','QS Eligibility','Action'];
  headers: string[] = ['MIR No', 'Revision No', 'Code Status', 'MIR Date', 'MIR Description', 'GRN No', 'GRN QTY', 'QC Inspector ID', 'QC Inspector Name', 'BOQ No', 'BOQ description', 'Item Code', 'Item Description', 'QS Eligibility', 'QS Status', 'Action'];
  selectedTab: string = 'inprogress';
  tableData: any[] = [];
  count: number = 0;
  sortColumn: string = 'MIR No';
  sortDirection: 'asc' | 'desc' = 'asc';
  paginatedActivities: any[] = [];
  currentPage: number = 1;
  pageSize: number = 25;
  pageSizes: number[] = [1, 25, 50, 75, 100];
  roleName: any;
  searchQuery: any;
  mirDetails: any;
  firDetails: any;
  projectNo: any;
  expandedRows: { [key: string]: boolean } = {};
  expandedItemRows: { [key: number]: boolean } = {};
  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50;
  displayFilter: boolean = false;
  filters: { [key: string]: string } = {};
  tableItems: any = {
    'MIR No': 'mirno',
    'Revision No': 'revisionNo',
    'Code Status': 'clientApprovalStatus',
    'MIR Date': 'mirSubmittedDate',
    'MIR Description': 'description',
    'GRN QTY': 'grnQuantity',
    'QC Inspector ID': 'qcInspectedID',
    'QC Inspector Name': 'qciNspecterName',
    'BOQ No': 'boqNo',
    'BOQ description': 'boqDescription',
    'Item Code': 'itemCode',
    'Item Description': 'itemDescription',
    // 'QS Eligibility': 'qsEligibility',
    // 'QS Status': 'qsStatus',
  };
  grnColors: Record<string, string> = {};

  constructor(private toastr: ToastrService, private apiSer: ApiService, private commonService: CommonService, private location: Location,
    private router: Router
  ) { }

  ngOnInit() {
    this.roleName = sessionStorage.getItem('roleName');
    this.projectNo = sessionStorage.getItem('projectNumber');
    this.mirDetails = history.state.mirDetails;
    //console.log('Received mirDetails:', this.mirDetails);
    const refNo = this.mirDetails.referenceNo;
    this.getQaqcMir();
  }

  currentTab(tabId: string) {
    if (this.selectedTab === tabId) {
      return;
    }
    this.selectedTab = tabId;
    this.getQaqcMir();
  }

  getQaqcMir() {
    let status: string;

    const param = { proNo: this.projectNo, mir: this.mirDetails.mirId ? this.mirDetails.mirId : this.mirDetails.id };
    this.commonService.getMirCalc(param, Apiendpoint.MIRQSEligibility).subscribe(
      (res: any) => {
        if (res?.body?.details) {
          this.tableData = res.body.details;
           this.assignColors();
          this.count = res.body.count;
          this.currentData = [...this.tableData];
         console.log(this.currentData, this.grnColors)
          this.paginateActivities();
        } else {
          this.toastr.error('Invalid response data', 'Error', {
            timeOut: 3000,
            progressBar: true,
            extendedTimeOut: 2000,
          });
        }
      },
      (error: any) => {
        this.toastr.error('Failed to fetch data', 'Error', {
          timeOut: 3000,
          progressBar: true,
          extendedTimeOut: 2000,
        });
      }
    );
  }

  sortData(column: string) {
    if (column === 'Action') return
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.currentData.sort((a, b) => {
      const aValue = a[this.tableItems[column]];
      const bValue = b[this.tableItems[column]];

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
    this.paginateActivities();
  }

  // sortData(column: string): void {
  //   if (this.sortColumn === column) {
  //     this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
  //   } else {
  //     this.sortColumn = column;
  //     this.sortDirection = 'asc';
  //   }
  //   this.sortPaginatedData();
  //   this.paginateActivities();
  // }

  // sortPaginatedData(): void {
  //   this.paginatedActivities.sort((a: any, b: any) => {
  //     let valueA = a[this.mapColumnKey(this.sortColumn)] ?? '';
  //     let valueB = b[this.mapColumnKey(this.sortColumn)] ?? '';

  //     if (typeof valueA === 'string') {
  //       valueA = valueA.toLowerCase();
  //       valueB = valueB.toLowerCase();
  //     }

  //     if (!isNaN(valueA) && !isNaN(valueB)) {
  //       valueA = Number(valueA);
  //       valueB = Number(valueB);
  //     }

  //     if (valueA < valueB) return this.sortDirection === 'asc' ? -1 : 1;
  //     if (valueA > valueB) return this.sortDirection === 'asc' ? 1 : -1;
  //     return 0;
  //   });
  // }

  mapColumnKey(column: string): string {
    const columnMap: { [key: string]: string } = {
      'MIR ID': 'mirId',
      'MIR Description': 'description',
      'BOQ No': 'boqNo',
      'BOQ Description': 'boqDescription',
      'Discipline': 'discipline',
      'MIR Qty': 'mirQty',
      'Inspection Date': 'inspectionDate',
      'Item Description': 'itemDescription',
      'Client Approved Date': 'clientApprovedDate',
      'Revision No': 'revisionNo',
      'Status': 'status'
    };
    return columnMap[column] || column;
  }

  paginateActivities(): void {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedActivities = this.currentData.slice(startIndex, endIndex);
  }

  totalPages(): number {
    return Math.ceil(this.currentData.length / this.pageSize);
  }

  setPage(page: number): void {
    this.currentPage = page;
    this.paginateActivities();
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.paginateActivities();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
      this.paginateActivities();
    }
  }

  updatePageSize(size: number): void {
    this.pageSize = size;
    this.paginateActivities();
  }

  filterActivities(): void {
    //debugger;
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';

    if (searchTerm) {
      this.currentData = this.tableData.filter((activity: any) => {
        return (
          activity.description?.toLowerCase().includes(searchTerm) ||
          (typeof activity.mirId === 'string'
            ? activity.mirno.toLowerCase().includes(searchTerm)
            : String(activity.mirno).toLowerCase().includes(searchTerm)) ||
          (typeof activity.description === 'string'
            ? activity.description.toLowerCase().includes(searchTerm)
            : String(activity.description).toLowerCase().includes(searchTerm)) ||
          (typeof activity.itemDescription === 'string'
            ? activity.itemDescription.toLowerCase().includes(searchTerm)
            : String(activity.itemDescription).toLowerCase().includes(searchTerm)) ||
          (typeof activity.boqDescription === 'string'
            ? activity.boqDescription.toLowerCase().includes(searchTerm)
            : String(activity.boqDescription).toLowerCase().includes(searchTerm)) ||
          (typeof activity.boqNo === 'string'
            ? activity.boqNo.toLowerCase().includes(searchTerm)
            : String(activity.boqNo).toLowerCase().includes(searchTerm)) ||
          (typeof activity.discipline === 'string'
            ? activity.discipline.toLowerCase().includes(searchTerm)
            : String(activity.discipline).toLowerCase().includes(searchTerm)) ||
          (typeof activity.mirQty === 'string'
            ? activity.mirQty.toLowerCase().includes(searchTerm)
            : String(activity.mirQty).toLowerCase().includes(searchTerm)) ||
          (typeof activity.inspectionDate === 'string'
            ? activity.inspectionDate.toLowerCase().includes(searchTerm)
            : String(activity.inspectionDate).toLowerCase().includes(searchTerm)) ||
          (typeof activity.clientApprovedDate === 'string'
            ? activity.clientApprovedDate.toLowerCase().includes(searchTerm)
            : String(activity.clientApprovedDate).toLowerCase().includes(searchTerm)) ||
          (typeof activity.revisionNo === 'string'
            ? activity.revisionNo.toLowerCase().includes(searchTerm)
            : String(activity.revisionNo).toLowerCase().includes(searchTerm)) ||
          (typeof activity.status === 'string'
            ? activity.status.toLowerCase().includes(searchTerm)
            : String(activity.status).toLowerCase().includes(searchTerm))
        );
      });
    } else {
      this.currentData = [...this.tableData];
    }

    this.paginateActivities();
  }

  Quntified(item: any, type: any, boq: any) {
    //console.log('item',item,boq);
    if (boq == 'Boq') {
      if (type == 'mir') {
        this.router.navigate(['/mirtaskpage'], { state: { mirDetails: item } });

      } else {
        this.router.navigate(['/firtaskpage'], { state: { firDetails: item } });

      }
    } else {
      // const obj = {
      // //   mirid: item.lineNumber,
      // //  currentQty:  0,
      // //  boqno:  item.boqNo,
      // //  projectNo: this.projectNo,
      // //  quantify: true
      // }
      const obj = [
        {
          mirid: item.lineNumber,
          currentQty: 0,
          boqno: item.boqno || item.boqNo,
          projectNo: this.projectNo,
          quantify: true
        }
      ];
      this.apiSer.postApi(obj, Apiendpoint.MIRBOQCalculation).subscribe((res) => {
        //console.log('res fromap',res);
        this.toastr.success(res.statusText);

      })
    }
    // this.router.navigateByUrl('/mirtaskpage');
  }
  goBack() {
    // this.location.back();
    this.router.navigate(['/qs-mir']);
  }
  toggleExpand(firNo: any, event: Event): void {
    event.stopPropagation(); // Prevents triggering row click
    this.expandedRows[firNo] = !this.expandedRows[firNo];
  }
  toggleItemExpand(i: number, event: Event): void {
    event.stopPropagation();
    this.expandedItemRows[i] = !this.expandedItemRows[i];
  }

  toggleFilter() {
    this.displayFilter = !this.displayFilter;
  }

  filterStatus() {

  }

  assignColors() {
    const uniqueGrns = Array.from(new Set(this.tableData.map((row: any) => row.grnNo)));
    const total = uniqueGrns.length;

    uniqueGrns.forEach((grnNo, index) => {
      const hue = Math.floor((index / total) * 360);
      this.grnColors[grnNo] = `hsl(${hue}, 30%, 95%)`;
    });
  }


}
