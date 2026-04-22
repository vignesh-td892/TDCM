import { Component, OnInit } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DprService } from '../services/dpr.service';
import { CommonService } from '../services/common.service';
import { ApiService } from '../services/api.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-siteengineerdetails',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './siteengineerdetails.component.html',
  styleUrls: ['./siteengineerdetails.component.scss']
})
export class SiteengineerdetailsComponent implements OnInit {
  activityHeaders: string[] = ['Emp ID', 'Emp Name', 'Department', 'Position', 'Reporting Manager', 'Activity Assigned',
    'Activity Count', 'Workforce Assigned', 'Workforce Count'
  ];
  activities: any[] = [];
  filteredActivities: any[] = [];
  paginatedActivities: any[] = [];
  searchQuery: string = '';
  currentPage: number = 1;
  pageSize: number = 10;
  pageSizes: number[] = [10, 25, 50, 75, 100];
  totalActivities: any[] = [];
  totalAllActivities: any[] = [];
  sortColumn: string = 'personNumberTdc';
  sortDirection: 'asc' | 'desc' = 'asc';
  displayFilter: boolean = false;
  isFiltering: boolean = false;
  filters: any = {
    empId: '',
    empName: '',
    department: '',
    position: '',
    reportingManager: ''
  };
  projectNumber: any;

  constructor(private dprService: DprService, private apiService: ApiService, private commonService: CommonService) {}

  ngOnInit() {
    this.projectNumber = sessionStorage.getItem('projectNumber');
    //console.log('project number', this.projectNumber);
    this.getAllActivites();
  }

  // Fetch activities based on projectNumber
  getAllActivites() {
    const role  = sessionStorage.getItem('roleName');
    const id =  sessionStorage.getItem('personNumberTdc');
    const param = { projectId: this.projectNumber,cmId:role=='Construction Manager'?id:'' };
    this.commonService.getAllSiteEngineersforcm(param, Apiendpoint.getAllSiteEngineers).subscribe(
      (res: { body: { details: any[]; }; }) => {
        if (res.body && res.body.details && res.body.details.length > 0) {
          this.totalAllActivities = res.body.details;
          this.filterActivities();
        } else {
          //console.error('No details found in the response');
          this.totalAllActivities = [];
          this.filterActivities();
        }
      },
      (error) => {
        //console.error('Error fetching site engineer details:', error);
      }
    );
  }

  // Filter activities based on the search query for each column
  filterActivities(): void {
    this.filteredActivities = [...this.totalAllActivities];

    // Apply column-specific filters
    this.filteredActivities = this.filteredActivities.filter((activity: any) => {
      return (
        (!this.filters.empId || activity.personNumberTdc.toString().includes(this.filters.empId)) &&
        (!this.filters.empName || activity.name.toLowerCase().includes(this.filters.empName.toLowerCase())) &&
        (!this.filters.department || activity.departmentManpower.toLowerCase().includes(this.filters.department.toLowerCase())) &&
        (!this.filters.position || activity.positionEmd.toLowerCase().includes(this.filters.position.toLowerCase())) &&
        (!this.filters.reportingManager || activity.reportingManager.toLowerCase().includes(this.filters.reportingManager.toLowerCase())) &&
        (!this.filters.isActivityAssigned || (activity.isActivityAssigned ).toLowerCase().includes(this.filters.isActivityAssigned.toLowerCase())) &&
        (!this.filters.activityCount || activity.activityCount.toString().includes(this.filters.activityCount)) &&
        (!this.filters.isEmployeeAssigned || (activity.isEmployeeAssigned ).toLowerCase().includes(this.filters.isEmployeeAssigned.toLowerCase())) &&
        (!this.filters.employeeCount || activity.employeeCount.toString().includes(this.filters.employeeCount))
      );
    });
    this.paginateActivities();
  }

  filterActivities2(): void {
    const searchTerm = this.searchQuery?.toLowerCase() || '';
    this.filteredActivities = [...this.totalAllActivities];

    if (searchTerm) {
      this.filteredActivities = this.filteredActivities.filter((employee: {
        selected?: boolean;
        personNumberTdc?: string;
        name?: string;
        positionEmd?: string;
        departmentManpower?: string;
        job?: string;
        category?: string;
        type?: string;
        reportingManager?: string;
        assignedAt?: string;
      }) => {
        return (
          employee.personNumberTdc?.toLowerCase().includes(searchTerm) ||
          employee.name?.toLowerCase().includes(searchTerm) ||
          employee.positionEmd?.toLowerCase().includes(searchTerm) ||
          employee.departmentManpower?.toLowerCase().includes(searchTerm) ||
          employee.job?.toLowerCase().includes(searchTerm) ||
          employee.category?.toLowerCase().includes(searchTerm) ||
          employee.type?.toLowerCase().includes(searchTerm) ||
          employee.reportingManager?.toLowerCase().includes(searchTerm) ||
          (employee.assignedAt && employee.assignedAt.toLowerCase().includes(searchTerm))
        );
      });
    } else {
      this.activities = [...this.totalActivities]; // Reset to the full list if searchTerm is empty
    }

    this.paginateActivities(); // Apply pagination after filtering
  }

  // Apply pagination
  paginateActivities(): void {
    const pageSize = Number(this.pageSize);
    const startIndex = (this.currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    this.paginatedActivities = this.filteredActivities.slice(startIndex, endIndex);
  }

  // Get total pages for pagination
  totalPages(): number {
    return Math.ceil(this.filteredActivities.length / this.pageSize);
  }

  // Set the current page
  setPage(page: number): void {
    this.currentPage = page;
    this.paginateActivities();
  }

  // Go to the previous page
  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.paginateActivities();
    }
  }

  // Go to the next page
  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
      this.paginateActivities();
    }
  }

  // Update page size
  updatePageSize(size: number): void {
    this.pageSize = size;
    this.paginateActivities();
  }



  paginatedEmployees() {
    const startIndex = (this.currentPage - 1) * this.pageSize;

    // Get only the paginated data first
    let paginatedData = this.filteredActivities.slice(startIndex, startIndex + this.pageSize);

    // Sorting logic (only for the paginated data)
    this.filteredActivities.sort((a: any, b: any) => {
      let valueA, valueB;

      if (this.sortColumn === 'sno') {
        valueA = startIndex + this.filteredActivities.indexOf(a) - startIndex + 1; // Correct S.No sorting
        valueB = startIndex + this.filteredActivities.indexOf(b) - startIndex + 1;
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

    return this.filteredActivities;
  }

  sortData(column: string): void {
    if (this.isFiltering) return;
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.filteredActivities.sort((a, b) => {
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

getTotal(column: string): number {
  return this.filteredActivities.reduce((total, row) => total + (row[column] || 0), 0);
}

toggleFilter(){
  this.displayFilter = !this.displayFilter;
}

}
