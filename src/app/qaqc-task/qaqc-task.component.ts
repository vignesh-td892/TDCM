import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { FormsModule } from '@angular/forms';
import { an, en } from '@fullcalendar/core/internal-common';
@Component({
  selector: 'app-qaqc-task',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './qaqc-task.component.html',
  styleUrl: './qaqc-task.component.scss'
})
export class QaqcTaskComponent {
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  paginatedDetails: any[] = [];
  paginatedDetailsFir: any[] = [];
  paginatedDetailsNcr: any[] = [];
  currentPage: number = 1;
  pageSize: number = 100;
  pageSizes: number[] = [1, 3, 5];
  searchQuery: string = '';
  searchQueryFir: string = '';
  totalActivities: any;
  filters: { [key: string]: string } = {};
  filtersFir: { [key: string]: string } = {};
  displayFilter: boolean = false;
  selectedProject: any = 'undefined';
  // filterActivities: any[] = []; 
  qaqcFirHeader: any[] = ['Activity ID', 'Boq No', 'Boq Desc', 'Dpr Date', 'Delayed Days'];
  qaqcNcrHeader: any[] = ['NCR No', 'Details', 'Discipline', 'Delayed Days'];
  qaqcMirHeader: any[] = ['Grn No', 'Supplier', 'Delivery Date', 'Delayed Days']
  isFiltering: boolean = false;
  qaqcTask: any[] = [];
  qaqcFilteredData: any[] = [];
  qaqcFirFilteredData: any[] = [];
  qaqcNcrFilteredData: any[] = [];
  projectNumber: any;
  roleName: any;
  projects: any;
  selectedDate: any;
  mirCount: any;
  firCount: any;
  ncrCount: any;
  truncatedItemDesRow: { [key: number]: boolean } = {};
  truncatedBOQDesRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50
  // count: any;
  // projectNumber: any;

  constructor(private toastr: ToastrService, private commonService: CommonService) { }

  ngOnInit() {

    this.projectNumber = sessionStorage.getItem('projectNumber');
    // this.getIssueStatuses();
    this.roleName = sessionStorage.getItem('roleName');
    this.getAllProjects();
    this.getMir();
    this.getFir();
    this.getNcr();

  }

  getFilterData() {
    this.getFir();
    this.getMir();
    this.getNcr();
  }

  getMir() {
    if (!this.projectNumber) return;
    const param = { projectId: this.projectNumber, fromDate: this.selectedDate && this.selectedDate !== 'undefined' ? this.selectedDate : '' };
    this.commonService.getAllSiteEngineerswithDate(param, Apiendpoint.MIRQAQCTaskManagementMir).subscribe((res: any) => {
      this.qaqcFilteredData = res.body.details;
      this.mirCount = res.body.count;
      console.log('this.qaqc', this.qaqcFilteredData);
      this.updatePaginatedDetails();
    }, (error) => {
      this.toastr.error('Failed to fetch material details', 'Error', {
        timeOut: 3000,
        progressBar: true,
        extendedTimeOut: 2000,
      });
    });
  }
  onProjectChange(selectedProject: any) {

    this.projectNumber = selectedProject;
    //console.log('Selected project:', selectedProject,this.projectNumber);

    // this.getAllProjectsData();
    this.getFir();
    this.getMir();
    this.getNcr();
  }
  getAllProjects() {
    this.commonService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      //console.log('projects', res.body.details)
      this.projects = res.body.details;
      // if(this.userRole == 'Super Admin'){
      //   this.selectedProject = this.projects[0].id;
      // }
      //console.log('projects', this.projects);

    })
  }
  getFir() {
    if (!this.projectNumber) return;
    const param = { projectId: this.projectNumber, fromDate: this.selectedDate && this.selectedDate !== 'undefined' ? this.selectedDate : '' };
    this.commonService.getAllSiteEngineerswithDate(param, Apiendpoint.FIRQAQCTaskManagementFir).subscribe((res: any) => {
      this.qaqcFirFilteredData = res.body.details;
      this.firCount = res.body.count;
      //console.log('this.qaqc',this.qaqcFilteredData);
      this.updatePaginatedDetails();
    }, (error) => {
      this.toastr.error('Failed to fetch material details', 'Error', {
        timeOut: 3000,
        progressBar: true,
        extendedTimeOut: 2000,
      });
    });
  }
  getNcr() {
    if (!this.projectNumber) return;
    const param = { projectId: this.projectNumber, fromDate: this.selectedDate && this.selectedDate !== 'undefined' ? this.selectedDate : '' };
    this.commonService.getAllSiteEngineerswithDate(param, Apiendpoint.IssueGetNcrTaskManagement).subscribe((res: any) => {
      this.qaqcNcrFilteredData = res.body.details;
      this.ncrCount = res.body.count;
      //console.log('this.qaqc',this.qaqcFilteredData);
      this.updatePaginatedDetails();
    }, (error) => {
      this.toastr.error('Failed to fetch material details', 'Error', {
        timeOut: 3000,
        progressBar: true,
        extendedTimeOut: 2000,
      });
    });
  }

  // getIssueStatuses() {
  //   const param = { projectId: this.projectNumber };
  //   this.commonService.getAllSiteEngineers(param, Apiendpoint.GetMaterialSubmissionByProject).subscribe((res: any) => {
  //     this.qaqcFilteredData = res.body.details;
  //     this.count = res.body.count;
  //     this.updatePaginatedDetails();
  //   }, (error) => {
  //     this.toastr.error('Failed to fetch material details', 'Error', {
  //       timeOut: 3000,
  //       progressBar: true,
  //       extendedTimeOut: 2000,
  //     });
  //   });
  // }

  updatePaginatedDetails(): void {
    const pageSize = Number(this.pageSize);
    const start = (this.currentPage - 1) * pageSize;
    const end = start + pageSize;
    if (this.currentPage > this.totalPages()) {
      this.currentPage = this.totalPages();
    }
    this.paginatedDetails = this.qaqcFilteredData.slice(start, end);
    this.paginatedDetailsFir = this.qaqcFirFilteredData.slice(start, end);
    this.paginatedDetailsNcr = this.qaqcNcrFilteredData.slice(start, end);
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

  totalPages(): number {
    if (!this.qaqcFilteredData || this.qaqcFilteredData.length === 0) {
      return 1;
    }
    return Math.ceil(this.qaqcFilteredData.length / this.pageSize);
  }

  sortData(column: string): void {
    if (this.isFiltering) return;

    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.qaqcFilteredData.sort((a, b) => {
      const aValue = a[this.sortColumn];
      const bValue = b[this.sortColumn];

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
    this.filterActivities();
  }
  sortDataFir(column: string): void {
    if (this.isFiltering) return;

    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.qaqcFirFilteredData.sort((a, b) => {
      const aValue = a[this.sortColumn];
      const bValue = b[this.sortColumn];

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
    this.filterFirActivities();
  }

  filterActivities(): void {
    //debugger;
    const searchTerm = this.searchQuery.toLowerCase().trim();
    let filteredMir = [...this.qaqcFilteredData];
    if (searchTerm) {
      filteredMir = filteredMir.filter((activity: any) => {
        return (
          activity.grnNo?.toString().includes(searchTerm) ||
          activity.itemCode?.toLowerCase().includes(searchTerm)
        );
      });
    }
    this.paginatedDetailsFir = filteredMir.slice((this.currentPage - 1) * this.pageSize, this.currentPage * this.pageSize);
    // this.count = filteredMir.length;
  }
  filterFirActivities(): void {
    //debugger;
    const searchTerm = this.searchQuery.toLowerCase().trim();
    let filteredMir = [...this.qaqcFirFilteredData];
    if (searchTerm) {
      filteredMir = filteredMir.filter((activity: any) => {
        return (
          activity.activityId?.toString().includes(searchTerm) ||
          activity.boQNo?.toLowerCase().includes(searchTerm)
        );
      });
    }
    this.paginatedDetails = filteredMir.slice((this.currentPage - 1) * this.pageSize, this.currentPage * this.pageSize);
    // this.count = filteredMir.length;
  }
  applyFilter() {
    const filtered = this.qaqcFilteredData.filter(activity => {
      return this.qaqcMirHeader.every(header => {
        const filterValue = this.filters[header]?.toLowerCase().trim() || '';
        const activityValue = this.getRowValue(activity, header)?.toString().toLowerCase() || '';
        return activityValue.includes(filterValue);
      });
    });

    this.qaqcFilteredData = filtered;
    this.updatePaginatedDetails();
  }
  applyFilterFir() {
    const filtered = this.qaqcFirFilteredData.filter(activity => {
      return this.qaqcFirHeader.every(header => {
        const filterValue = this.filters[header]?.toLowerCase().trim() || '';
        const activityValue = this.getRowValue(activity, header)?.toString().toLowerCase() || '';
        return activityValue.includes(filterValue);
      });
    });

    this.qaqcFirFilteredData = filtered;
    this.updatePaginatedDetails();
  }
  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'Record ID': return row.recordId;
      case 'Process Name': return row.processName;

      default: return '';
    }
  }

  toggleFilter() {
    this.displayFilter = !this.displayFilter;
  }
}
