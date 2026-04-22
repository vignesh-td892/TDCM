import { Component } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from '../services/common.service';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Apiendpoint } from '../api/apiendpoint';
import { Router } from '@angular/router';

@Component({
  selector: 'app-qs-mir-caluculation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './qs-mir-caluculation.component.html',
  styleUrl: './qs-mir-caluculation.component.scss'
})
export class QsMirCaluculationComponent {
  currentData: any[] = [];
  totalActivities: any;
  headers: string[] = ['MIR No', 'Revision No', 'Client Approval Status', 'QC Inspector Name', 'QC Inspector Id', 'Created Date', 'Status', 'QS Completion Date'];
  selectedTab: string = 'inprogress';
  tableData: any[] = [];
  count: number = 0;
  sortColumn: string = 'MIR no';
  sortDirection: 'asc' | 'desc' = 'asc';
  paginatedActivities: any[] = [];
  currentPage: number = 1;
  pageSize: number = 25;
  pageSizes: number[] = [25, 50, 75, 100];
  roleName: any;
  searchQuery: any;
  projectNo: any;
  selectedProject:any;
  projects:any [] = [];
  constructor(private toastr: ToastrService, private commonService: CommonService, private datePipe: DatePipe,
    private router: Router
  ) { }

  ngOnInit() {
    this.getAllProjects();
    this.roleName = sessionStorage.getItem('roleName');
    this.projectNo = sessionStorage.getItem('projectNumber');
    this.getQaqcMir();
  }

  currentTab(tabId: string) {
    if (this.selectedTab === tabId) {
      return;
    }
    this.selectedTab = tabId;
    this.getQaqcMir();
  }
  onProjectChange(selectedProject: any) {
    console.log('project',selectedProject)
    this.selectedProject = selectedProject;
    this.projectNo = selectedProject;
    this.getQaqcMir();
  }

   getAllProjects() {
    this.commonService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      this.projects = res.body.details.length ? res.body.details : [];
      console.log(this.projects)
    })
  }

  getQaqcMir() {

    const role = sessionStorage.getItem('roleId');
    const cm = sessionStorage.getItem('personNumberTdc');
    const param = { Status: '', projectNo: this.projectNo, cmId: role == '3' ? cm : '', statuscode: role == '3' ? 1 : 2 };
    //console.log('parammaa',param)
    // const param = { status: '', proNo:this.projectNo};
    this.commonService.getAllmirrecipetStatus(param, Apiendpoint.MaterialReceipt).subscribe(
      (res: any) => {
        if (res?.body?.details) {
          this.tableData = res.body.details;
          this.count = res.body.count;
          this.currentData = [...this.tableData];
          this.paginatedActivities = [...this.currentData]
          // this.sortData();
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

  sortData(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.currentData.sort((a, b) => {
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
    this.paginateActivities();

  }

  mapColumnKey(column: string): string {
    const columnMap: { [key: string]: string } = {
      'MIR ID': 'mirId',
      'Description': 'description',
      'BOQ No': 'boqNo',
      'BOQ Description': 'boqDescription',
      'Discipline': 'discipline',
      'MIR Qty': 'mirQty',
      'Inspection Date': 'inspectionDate',
      'Client Approved Date': 'clientApprovedDate',
      'Revision No': 'revisionNo',
      'Status': 'status',
      'QS Completion Date': 'quantifedDate'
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
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';

    if (searchTerm) {
      this.currentData = this.tableData.filter((activity: any) => {
        const searchableFields = [
          'mirId',
          'description',
          'boqNo',
          'boqDescription',
          'discipline',
          'mirQty',
          'inspectionDate',
          'clientApprovedDate',
          'revisionNo',
          'status',
          'createdBy',
          'createrName',
          'referenceNo',
          'clientApprovalStatus',
          'quantifedDate'
        ];

        return searchableFields.some(field => {
          const value = activity[field];
          if (field == 'quantifedDate') {
            return (value ? this.datePipe.transform(value, 'd MMM y') : '')?.toString().toLowerCase().includes(searchTerm);
          }
          else {
            return value?.toString().toLowerCase().includes(searchTerm);
          }

        });
      });
    } else {
      this.currentData = [...this.tableData]; // Reset
    }

    this.setPage(1); // Reset to first page after search
    this.paginateActivities();
  }

  Quntified(item: any, type: any) {
    //console.log('item',item);
    if (type == 'mir') {
      this.router.navigate(['/taskmircalc'], { state: { mirDetails: item } });

    } else {
      this.router.navigate(['/taskfircalc'], { state: { firDetails: item } });

    }

    // this.router.navigateByUrl('/mirtaskpage');
  }

}
