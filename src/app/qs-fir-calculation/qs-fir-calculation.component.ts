import { Component } from '@angular/core';
import { CommonService } from '../services/common.service';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Apiendpoint } from '../api/apiendpoint';
import { Router } from '@angular/router';

@Component({
  selector: 'app-qs-fir-calculation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './qs-fir-calculation.component.html',
  styleUrl: './qs-fir-calculation.component.scss'
})
export class QsFirCalculationComponent {
  constructor(private commonservice: CommonService, private router: Router, private datePipe: DatePipe) { }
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
  pageSize: number = 25; // Default entries per page
  pageSizes: number[] = [25, 50, 75, 100];
  roleName: any;
  projectNumber: any;
  expandedRows: { [key: string]: boolean } = {};
  selectedType: string = '';
  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 30;
  projects: any[] = [];

  // headers: string[] = ['Fir No', 'Inspection Date', 'Description', 'Client Status​', 'Client Approval Date', 'Revision No​', 'Status', 'QS Completion Date'];

  headers = [
    { label: 'Fir No', key: 'firNo' },
    { label: 'Inspection Date', key: 'inspectionDate' },
    { label: 'Description', key: 'description' },
    { label: 'Client Status', key: 'clientStatus' },
    { label: 'Client Approval Date', key: 'clientApprovalDate' },
    { label: 'Revision No', key: 'revisionNo' },
    { label: 'Status', key: 'status' },
    { label: 'QS Completion Date', key: 'qsCompletionDate' }
  ];


  ngOnInit() {
    this.getAllProjects();
    this.roleName = sessionStorage.getItem('roleName');
    this.projectNumber = sessionStorage.getItem('projectNumber');
    this.currentTab(this.selectedTab);
    this.getAllFIRDetails();
  }

  getAllFIRDetails() {
    const role = sessionStorage.getItem('roleId');
    const cm = sessionStorage.getItem('personNumberTdc');
    // const param = { Status: '',projectNo:this.projectNumber,cmId:role == '3' ? cm : '',statuscode:role == '3' ? 1 :2};
    // const param = { Status: '',projectNo:this.projectNumber,cmId:role == '3' ? cm : '',statuscode:role == '3' ? 1 :2,type:this.selectedType};
    //console.log('parammaa',param)
    // const param = { Status: '',proNo:this.projectNumber };
    const param = { projectNo: this.projectNumber, type: this.selectedType }
    this.commonservice.getAllDetail(param, Apiendpoint.FIRNODETAILS).subscribe((res) => {
      this.tableData = res.body.details;
      this.firDetails = this.tableData;
      console.log(this.firDetails)
      this.count = res.body.count;
      this.totalActivities = this.tableData;
      this.currentPage = 1;
      this.updatePaginatedDetails();
    })
  }
  onTypeChange() {
    this.getAllFIRDetails();
  }
  toggleExpand(firNo: string, event: Event): void {
    event.stopPropagation(); // Prevents triggering row click
    this.expandedRows[firNo] = !this.expandedRows[firNo];
  }

  currentTab(tabId: any) {
    this.selectedTab = 'i';
    this.selectedTab = tabId;
    if (tabId === 'i' || tabId === 'd' || tabId === 'c' || tabId === 'b' || tabId === 'a') {
      this.status = tabId;
      this.getAllFIRDetails();
    } else {
      //console.log("no data")
    }
  }

  filterActivities(): void {
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';
    console.log(searchTerm);

    if (searchTerm) {
      this.firDetails = this.totalActivities.filter((firData: any) => {
        return (
          this.toLowerCaseSafe(firData.firno).includes(searchTerm) ||
          this.toLowerCaseSafe(firData.inseptionDate).includes(searchTerm) ||
          this.toLowerCaseSafe(firData.description).includes(searchTerm) ||
          this.toLowerCaseSafe(firData.clientApprovalStatus).includes(searchTerm) ||
          this.toLowerCaseSafe(firData.clientApprovalDate).includes(searchTerm) ||
          this.toLowerCaseSafe(firData.revisionNo).includes(searchTerm) ||
          this.toLowerCaseSafe(firData.quantifedDate).includes(searchTerm) ||
          (firData.status ? 'Completed' : 'Pending').toLowerCase().includes(searchTerm)
        );
      });
    } else {
      this.firDetails = [...this.totalActivities];
    }

    this.updatePaginatedDetails();
  }

  private toLowerCaseSafe(value: any): string {
    if (!value) return '';
    if (!isNaN(Date.parse(value))) {
      return this.datePipe.transform(value, 'dd MMM yyyy')?.toLowerCase() ?? '';
    }
    return String(value).toLowerCase();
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

  onProjectChange(selectedProject: any) {
    this.projectNumber = selectedProject;
    // this.status = selectedProject;
    //console.log('Selected project:', selectedProject);
    this.getAllFIRDetails();
  }
  getAllProjects() {
    this.commonservice.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      this.projects = res.body.details.length ? res.body.details : [];
      console.log(this.projects)
    })
  }

  sortData(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.firDetails.sort((a, b) => {
      let aValue = a[column];
      let bValue = b[column];

      if (aValue == null) return this.sortDirection === 'asc' ? -1 : 1;
      if (bValue == null) return this.sortDirection === 'asc' ? 1 : -1;

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return this.sortDirection === 'asc'
          ? aValue.toLowerCase().localeCompare(bValue.toLowerCase())
          : bValue.toLowerCase().localeCompare(aValue.toLowerCase());
      }

      return this.sortDirection === 'asc'
        ? aValue - bValue
        : bValue - aValue;
    });

    this.updatePaginatedDetails();
  }

  // sortData(column: string): void {
  //   if (this.sortColumn === column) {
  //     this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
  //   } else {
  //     this.sortColumn = column;
  //     this.sortDirection = 'asc';
  //   }
  //   this.firDetails.sort((a, b) => {
  //     const aValue = a[this.sortColumn];
  //     const bValue = b[this.sortColumn];

  //     // Handle sorting for numbers and strings
  //     if (typeof aValue === 'string' && typeof bValue === 'string') {
  //       return this.sortDirection === 'asc'
  //         ? aValue.localeCompare(bValue)
  //         : bValue.localeCompare(aValue);
  //     } else {
  //       return this.sortDirection === 'asc'
  //         ? (aValue > bValue ? 1 : -1)
  //         : (aValue < bValue ? 1 : -1);
  //     }
  //   });
  // }
  Quntified(item: any, type: any) {
    //console.log('item',item);
    if (type == 'mir') {
      this.router.navigate(['/taskmircalc'], { state: { mirDetails: item } });

    } else {
      console.log('itttedd', item)
      this.router.navigate(['/taskfircalc'], { state: { firDetails: item } });

    }

    // this.router.navigateByUrl('/mirtaskpage');
  }

  toggleRead(event: any, i: number) {
    this.truncatedRow[i] = !this.truncatedRow[i];
    event.stopPropagation();
    return
  }
}
