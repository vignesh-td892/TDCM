import { Component } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonService } from '../services/common.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-qs-taskmanagement',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './qs-taskmanagement.component.html',
  styleUrl: './qs-taskmanagement.component.scss'
})
export class QsTaskmanagementComponent {
  constructor(private commonservice: CommonService, private router: Router) { }
  currentData: any[] = [];
  status = 'i';
  tableData: any[] = [];
  count = 0;
  selectedTab: string = 'i';
  searchQuery: any;
  firDetails: any[] = [];
  totalActivities: any;
  sortColumn: string = 'Fir No';
  sortDirection: 'asc' | 'desc' = 'asc';
  selectedProject: any = 'undefined';
  paginatedDetails: any[] = [];
  currentPage: number = 1;
  pageSize: number = 5; // Default entries per page
  pageSizes: number[] = [5, 10, 20, 50];
  roleName: any;
  projectNo: any;
  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50

  headers: string[] = ['Fir No', 'Description', 'BOQ​ No​', 'BOQ Description', '​Discipline​', 'MIR No​', ' MIR Status​', 'Inspection Date', 'Status​',
    'Revision No​', 'Inspection Submission Date​', 'Action'];

  ngOnInit() {
    this.roleName = sessionStorage.getItem('roleName');
    this.projectNo = sessionStorage.getItem('projectNumber');
    this.currentTab(this.selectedTab);
    // this.getAllFIRMIRDetails();
  }

  getAllFIRMIRDetails() {
    const param1 = { projectNo: this.projectNo };
    this.commonservice.getAllSiteEngineers2(param1, Apiendpoint.MIRQSEligibility).subscribe((res) => {
      this.tableData = res.body.mirandFIRUNQuantified;
      this.firDetails = this.tableData;
      this.count = res.body.count;
      this.totalActivities = this.tableData;
      this.currentPage = 1;
      this.updatePaginatedDetails();
    })
  }

  currentTab(tabId: any) {
    this.selectedTab = 'i';
    this.selectedTab = tabId;
    if (tabId === 'i' || tabId === 'd' || tabId === 'c' || tabId === 'b' || tabId === 'a') {
      this.status = tabId;
      this.getAllFIRMIRDetails();
    } else {
    }
  }

  filterActivities(): void {
    //debugger;
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';

    if (searchTerm) {
      this.firDetails = this.totalActivities.filter((activity: any) => {
        return (
          activity.description?.toLowerCase().includes(searchTerm) ||
          (typeof activity.issuedFIRNo === 'string' ? activity.issuedFIRNo.includes(searchTerm) : String(activity.issuedFIRNo).includes(searchTerm)) ||
          (typeof activity.description === 'string' ? activity.description.includes(searchTerm) : String(activity.description).includes(searchTerm)) ||
          (typeof activity.clientApprovalStatus === 'string' ? activity.clientApprovalStatus.includes(searchTerm) : String(activity.clientApprovalStatus).includes(searchTerm)) ||
          (typeof activity.boqNo === 'string' ? activity.boqNo.includes(searchTerm) : String(activity.boqNo).includes(searchTerm)) ||
          (typeof activity.shortDescription === 'string' ? activity.shortDescription.includes(searchTerm) : String(activity.shortDescription).includes(searchTerm)) ||
          (typeof activity.divisions === 'string' ? activity.divisions.includes(searchTerm) : String(activity.divisions).includes(searchTerm)) ||
          (typeof activity.boqfiR_Line.mirNoNo === 'string' ? activity.fiR_Line.mirNo.includes(searchTerm) : String(activity.fiR_Line.mirNo).includes(searchTerm)) ||
          (typeof activity.mirStatus === 'string' ? activity.mirStatus.includes(searchTerm) : String(activity.mirStatus).includes(searchTerm)) ||
          (typeof activity.inspectionDate === 'string' ? activity.inspectionDate.includes(searchTerm) : String(activity.inspectionDate).includes(searchTerm)) ||
          (typeof activity.revisionNo === 'string' ? activity.revisionNo.includes(searchTerm) : String(activity.revisionNo).includes(searchTerm)) ||
          (typeof activity.clientSubmissionDate === 'string' ? activity.clientSubmissionDate.includes(searchTerm) : String(activity.clientSubmissionDate).includes(searchTerm))
        );
      });
    } else {
      this.firDetails = [...this.totalActivities];
    }
    this.updatePaginatedDetails();
  }

  updatePaginatedDetails(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    // this.paginatedDetails = this.firDetails.slice(start, end);
    this.currentData = this.firDetails.slice(start, end);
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
    if (!this.firDetails || this.firDetails.length === 0) {
      return 1;  // Handle case where there's at least 1 page
    }
    return Math.ceil(this.firDetails.length / this.pageSize);
  }

  projectNumber: any;
  onProjectChange(selectedProject: any) {
    // this.status = selectedProject;
    this.getAllFIRMIRDetails();
  }

  sortData(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.firDetails.sort((a, b) => {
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
  Quntified(item: any, type: any) {
    if (type == 'mir') {
      this.router.navigate(['/mirtaskpage'], { state: { mirDetails: item } });

    } else {
      this.router.navigate(['/firtaskpage'], { state: { firDetails: item } });

    }

    // this.router.navigateByUrl('/mirtaskpage');
  }

}
