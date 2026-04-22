import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { NgxSpinnerModule } from 'ngx-spinner';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModal, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../environment/environment';

@Component({
  selector: 'app-issue-status',
  standalone: true,
  imports: [CommonModule, NgxSpinnerModule, FormsModule, NgbTooltipModule, ReactiveFormsModule],
  templateUrl: './issue-status.component.html',
  styleUrls: ['./issue-status.component.scss'],
})
export class IssueStatusComponent implements OnInit {

  filteredIssues: any[] = [];
  issueStatuses: any[] = [];
  selectedStatus: number | null = null;
  comments: string = '';
  IssueID: any;
  action: string = '';
  environment = environment;
  baseImageUrl = environment.baseUrl.replace(/\/api\/$/, '/');
  pageSizes = [5, 10, 15, 20];
  pageSize = 5;
  currentPage = 1;
  showValidation: boolean = false;
  issueStatus: any;
  sortColumn: string = 'empID';
  sortDirection: 'asc' | 'desc' = 'asc';
  isShowFilter: boolean = false;
  filters: { [key: string]: string } = {};



  constructor(private commonService: CommonService, private modalService: NgbModal, private toastr: ToastrService, private datePipe: DatePipe) { }

  ngOnInit() {
    this.getIssues();
    this.getIssueStatuses();
  }

  getIssues() {
    const cm = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    const param = { cmId: role == 'Construction Manager' ? cm : '' }
    this.commonService.getAllIssuesbycm(param, Apiendpoint.GetAllIssueDetails).subscribe((res) => {
      //console.log('Response Issues:', res);
      this.filteredIssues = res.body.details;

    });
  }
  getIssueStatuses() {
    this.commonService.getAllmaterial({}, Apiendpoint.GetIssueStatus).subscribe((res: any) => {
      this.issueStatuses = res.body.details;
      this.issueStatus = res.body.details.issueStatus;
    });
  }

  openModal(action: string, issue: any, modal: any) {
    //console.log('Selected Issue ID:', issue.issueId);
    this.IssueID = issue.issueId;
    this.action = action;
    this.selectedStatus = action === 'approve' ? 0 : 0;
    this.comments = '';
    this.modalService.open(modal, { centered: true });
  }

  submitStatus(modal: any) {
    this.showValidation = true;

    if (!this.selectedStatus || !this.comments?.trim()) {
      //console.error('Please fill in all required fields.');
      return;
    }

    if (!this.IssueID) {
      //console.error('IssueID is undefined. Cannot submit status.');
      return;
    }

    const requestBody = {
      comments: this.comments,
      issueStatus: this.selectedStatus,
      issueId: this.IssueID
    };

    this.commonService.updateIssueType(requestBody, Apiendpoint.UpdateIssues).subscribe(
      (response) => {
        const issue = this.filteredIssues.find(issue => issue.issueId === this.IssueID);
        if (issue) {
          const status = this.issueStatuses.find(status => status.id === this.selectedStatus);
          if (status) {
            issue.currentStatus = status.statusType;
            issue.isApprovedOrRejected = status.statusType;
          }
        }
        this.toastr.success(`Status Updated Successfully`, 'Success', {
          timeOut: 2000,
          extendedTimeOut: 1000,
          progressBar: true
        });
        this.getIssues();
        modal.close();
        this.showValidation = false; // Reset
      },
      (error) => {
        //console.error('Error updating issue:', error);
        this.toastr.error(`Error Occured`, 'Error', {
          timeOut: 2000,
          extendedTimeOut: 1000,
          progressBar: true
        });
      }
    );
  }


  sortData(column: string) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    if (this.isShowFilter) return
    this.paginatedEmployees();
  }

  searchQuery = '';
  get filteredEmployees() {
    const query = this.searchQuery?.toLowerCase() || '';
    this.currentPage = 1;
    return this.paginatedEmployees().filter(issue => {
      if (this.isShowFilter && Object.keys(this.filters).length) {
        const headers = [
          'Emp ID', 'Emp Name', 'Position', 'Location', 'Reporting Manager',
          'Issue Description', 'Issue ID', 'Issue Type', 'Issue Date',
          'Reporting Manager Response', 'Response Date', 'Current Status', 'Priority'
        ];

        const matchesFilters = headers.every(header => {
          const filterValue = this.filters[header]?.trim().toLowerCase() || '';
          const rowValue = this.getStatusRowValue(issue, header)?.toString().toLowerCase() || '';
          return rowValue.includes(filterValue);
        });

        if (!matchesFilters) {
          return false; 
        }
      }
      return (
        issue.empID?.toString().toLowerCase().includes(query) ||
        (this.datePipe.transform(issue.issueDate, 'd MMM y, hh:mm a') || '')
          .toLowerCase().includes(query) ||
        (this.datePipe.transform(issue.responseDate, 'd MMM y, hh:mm a') || '')
          .toLowerCase().includes(query) ||
        issue.empName?.toLowerCase().includes(query) ||
        issue.position?.toLowerCase().includes(query) ||
        issue.location?.toLowerCase().includes(query) ||
        issue.reportingManager?.toLowerCase().includes(query) ||
        issue.issueRaisedBySiteEngineer?.toLowerCase().includes(query) ||
        issue.issueId?.toString().toLowerCase().includes(query) ||
        issue.issueType?.toLowerCase().includes(query) ||
        issue.reportingManagerResponce?.toLowerCase().includes(query) ||
        issue.currentStatus?.toLowerCase().includes(query) ||
        issue.priorityLevel?.toString().toLowerCase().includes(query)
      );
    });
  }

  getStatusRowValue(row: any, header: string): any {
    switch (header) {
      case 'Emp ID': return row.empID;
      case 'Emp Name': return row.empName;
      case 'Act Id': return row.activityID;
      case 'Position': return row.position;
      case 'Location': return row.location;
      case 'Reporting Manager': return row.reportingManager
      case 'Issue Description': return row.issueRaisedBySiteEngineer;
      case 'Issue ID': return row.issueId;
      case 'Issue Type': return row.issueType;
      case 'Issue Date': return row.issueDate ? this.datePipe.transform(row?.issueDate, 'd MMM y, hh:mm a') : '';;
      case 'Reporting Manager Response': return row.reportingManagerResponse;
      case 'Response Date': return row.responseDate ? this.datePipe.transform(row?.responseDate, 'd MMM y, hh:mm a') : '';;
      case 'Current Status': return row.currentStatus;
      case 'Priority': return row.priorityLevel;
      default: return '';
    }
  }


  paginatedEmployees() {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    let paginatedData = this.filteredIssues.slice(startIndex, startIndex + this.pageSize);
    paginatedData.sort((a: any, b: any) => {
      let valueA, valueB;
      if (this.sortColumn === 'empID') {
        valueA = a[this.sortColumn] ?? '';
        valueB = b[this.sortColumn] ?? '';
      } else {
        valueA = a[this.sortColumn] ?? '';
        valueB = b[this.sortColumn] ?? '';
        if (typeof valueA === 'string') {
          valueA = valueA.toLowerCase();
          valueB = valueB.toLowerCase();
        }
      }
      if (valueA < valueB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valueA > valueB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    return paginatedData;
  }

  totalPages() {
    return Math.ceil(this.filteredIssues.length / this.pageSize);
  }

  setPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage = page;
    }
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
    }
  }

  updatePageSize() {
    this.currentPage = 1;
  }

  toggleFilter() {
    this.isShowFilter = !this.isShowFilter
  }


}
