import { DatePipe, NgClass, NgFor, NgIf, UpperCasePipe } from '@angular/common';
import { Component } from '@angular/core';
import { CommonService } from '../services/common.service';
import { FormsModule } from '@angular/forms';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-acama-approval',
  standalone: true,
  imports: [FormsModule, NgClass, DatePipe, NgFor, NgIf, UpperCasePipe, NgbTooltipModule],
  templateUrl: './acama-approval.component.html',
  styleUrl: './acama-approval.component.scss'
})
export class AcamaApprovalComponent {
  tableHeaders: string[] = ['Employee Id', 'Employee Name', 'Request Type', 'Location', 'Request Date', 'From Date', 'To Date', 'Reason', 'Status', 'Approved By', 'Action'];
  tableHeader: string[] = ['Employee Id', 'Employee Name', 'Project', 'Regular Hours', 'OT Hours', 'Action'];
  isFilterEnable: boolean = false;
  sortColumn: string = 'Employee'
  sortDirection: 'asc' | 'desc' = 'asc';
  currentPage: number = 1;
  pageSize: number = 5;
  pageSizes: number[] = [5, 10, 25, 50, 100];
  initialAcamaData: any[] = [];
  acamaData: any[] = [];
  filteredData: any[] = [];
  columnSearchQuery: { [key: string]: string } = {};
  searchQuery: string | null = null;
  filterStatus: string[] = ['All', 'Pending', 'Approved', 'Rejected'];
  selectedStatus: string = 'All';
  constructor(private commonservice: CommonService, private datePipe: DatePipe) { }

  ngOnInit(): void {
    this.getAllTimeSheetData()
  }

  //#region get time sheet approval data

  getAllTimeSheetData() {
    this.initialAcamaData = [
      {
        "id": 101,
        "employeeId": "EMP001",
        "employeeName": "John Doe",
        "requestType": "Site Access",
        "location": "Project Site A - Gate 2",
        "requestDate": "2025-08-18T09:15:00Z",
        "fromDate": "2025-08-18",
        "toDate": "2025-08-20",
        "reason": "Assigned to safety inspection team",
        "status": "Pending",
        "approvedBy": null
      },
      {
        "id": 102,
        "employeeId": "EMP002",
        "employeeName": "Mary Jane",
        "requestType": "Equipment Access",
        "equipment": "Tower Crane - TC01",
        "requestDate": "2025-08-17T14:30:00Z",
        "fromDate": "2025-08-17",
        "toDate": "2025-08-19",
        "reason": "Scheduled lifting operations",
        "status": "Approved",
        "approvedBy": "PD001"
      },
      {
        "id": 103,
        "employeeId": "EMP003",
        "employeeName": "David Smith",
        "requestType": "Restricted Zone Entry",
        "location": "Zone B - High Voltage Area",
        "requestDate": "2025-08-16T10:05:00Z",
        "fromDate": "2025-08-16",
        "toDate": "2025-08-18",
        "reason": "Electrical maintenance work",
        "status": "Rejected",
        "approvedBy": "PD001"
      },
      {
        "id": 104,
        "employeeId": "EMP004",
        "employeeName": "Sophia Wilson",
        "requestType": "Overtime Access",
        "location": "Project Site C - Workshop",
        "requestDate": "2025-08-15T08:40:00Z",
        "fromDate": "2025-08-15",
        "toDate": "2025-08-16",
        "reason": "Night shift welding activity",
        "status": "Pending",
        "approvedBy": null
      },
      {
        "id": 105,
        "employeeId": "EMP005",
        "employeeName": "Michael Brown",
        "requestType": "Equipment Access",
        "equipment": "Excavator - EX02",
        "requestDate": "2025-08-14T11:20:00Z",
        "fromDate": "2025-08-14",
        "toDate": "2025-08-15",
        "reason": "Trenching and earthwork",
        "status": "Approved",
        "approvedBy": "PD002"
      }
    ]
      ;
    this.acamaData = [...this.initialAcamaData];
    this.updatePaginatedDetails()
  }

  //#region Api all acama data

  getApprovalByStatus() {
    console.log(this.selectedStatus.toString())
    if (this.selectedStatus === 'All') {
      this.acamaData = [...this.initialAcamaData];
    }
    else if (this.selectedStatus == 'Pending') {
      this.acamaData = this.initialAcamaData.filter((val: any) => val?.status?.toLowerCase() == 'pending');
    }
    else if (this.selectedStatus === 'Approved') {
      this.acamaData = this.initialAcamaData.filter((val: any) => val?.status?.toLowerCase() == 'approved');
    }
    else if (this.selectedStatus === 'Rejected') {
      this.acamaData = this.initialAcamaData.filter((val: any) => val?.status?.toLowerCase() == 'rejected');
    }
    this.updatePaginatedDetails();
  }


  //#endregion


  //#endregion

  //#region Pagination

  updatePaginatedDetails(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.filteredData = this.acamaData.slice(start, end);
  }

  updatePageSize(size: any): void {
    this.pageSize = size;
    this.currentPage = 1;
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
    return Math.ceil(this.acamaData.length / this.pageSize);
  }

  //#endregion

  //#region Sort table data

  sortData(column: string) {
    if (this.isFilterEnable) return
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.acamaData.sort((a: any, b: any) => {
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
    this.updatePaginatedDetails()
  }

  //#endregion

  //#region Search table data

  //toggle invidual search
  toggleFilter() {
    this.isFilterEnable = !this.isFilterEnable
  }

  //global search by using table data
  globalSearch() {
    const searchTerm = this.searchQuery?.toLowerCase() || '';
    if (searchTerm) {
      this.currentPage = 1;
      console.log(this.searchQuery)
      this.acamaData = this.initialAcamaData.filter((data: any) => {
        return (
          this.toLowerCaseSafe(data.employeeId).includes(searchTerm) ||
          this.toLowerCaseSafe(data.employeeName).includes(searchTerm) ||
          this.toLowerCaseSafe(data.requestType).includes(searchTerm) ||
          this.toLowerCaseSafe(data.location).includes(searchTerm) ||
          this.toLowerCaseSafe(data.requestDate).includes(searchTerm) ||
          this.toLowerCaseSafe(data.fromDate).includes(searchTerm) ||
          this.toLowerCaseSafe(data.toDate).includes(searchTerm) ||
          this.toLowerCaseSafe(data.reason).includes(searchTerm) ||
          this.toLowerCaseSafe(data.status).includes(searchTerm) ||
          this.toLowerCaseSafe(data.approvedBy).includes(searchTerm)
        );
      });
    } else {
      this.acamaData = [...this.initialAcamaData];
    }
    this.updatePaginatedDetails();
  }

  private toLowerCaseSafe(value: any): string {
    if (typeof value === 'number') {
      return value.toString().toLowerCase();
    }
    if (typeof value === 'string' && !isNaN(Date.parse(value))) {
      return (
        this.datePipe.transform(value, 'dd MMM yyyy')?.toLowerCase() ?? ''
      );
    }
    return String(value).toLowerCase();
  }


  searchColumnData() {
    this.currentPage = 1;
    this.acamaData = this.initialAcamaData.filter((act: any, index: any) => {
      return this.tableHeaders.every(header => {
        const filterValue = this.columnSearchQuery[header]?.toLowerCase().trim() || '';
        const activityValue = this.getRowValue(act, header)?.toString().toLowerCase() || '';

        return activityValue.includes(filterValue);
      });
    });
    this.updatePaginatedDetails();
  }

  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'Employee': return row.employeeName;
      case 'Request Type': return row.requestType;
      case 'Location': return row.location;
      case 'Request Date': return row.requestDate ? this.datePipe.transform(row.requestDate, 'd MMM y') : '-';
      case 'From Date': return row.fromDate ? this.datePipe.transform(row.fromDate, 'd MMM y') : '-';
      case 'To Date': return row.toDate ? this.datePipe.transform(row.toDate, 'd MMM y') : '-';
      case 'Reason': return row.reason;
      case 'Status': return row.status;
      case 'Approved By': return row.approvedBy ?? '-';
      default: return '';
    }
  }


  //#endregion

}
