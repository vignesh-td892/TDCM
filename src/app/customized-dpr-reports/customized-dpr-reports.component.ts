import { Component } from '@angular/core';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-customized-dpr-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customized-dpr-reports.component.html',
  styleUrl: './customized-dpr-reports.component.scss'
})
export class CustomizedDprReportsComponent {
  count: any;
  statusHeaders: string[] = ['Activity Id', 'Created At', 'Created By', 'Update At', 'Update By'];
  sortColumn: string = 'Emp ID';
  sortDirection: 'asc' | 'desc' = 'asc';
  tableData: any[] = [];
  pageSize: number = 5;
  pageSizes: number[] = [5, 10, 20, 50];
  statusCurrentPage: number = 1;
  statusPageSize: number = 5;
  projectNumber: any;
  statusPageSizes: number[] = [5, 10, 20, 50];
  filters: { [key: string]: string } = {};
  Status: { [key: string]: string } = {};
  filteredStatusData: any[] = [];
  isFiltering: boolean = false;
  tableDatas: any[] = [];// Filters for the drill-down table
  statusFilters: { [key: string]: string } = {};
  sortStatusColumn: string = 'Activity Id';
  sortStatusDirection: 'asc' | 'desc' = 'asc';
  currentPage: number = 1;
  displayedAssets: any[] = [];
  selectAll: boolean = false;
  statusDisplayedData: any[] = [];
  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50;

  constructor(private commonService: CommonService, private router: Router) {

  }
  ngOnInit() {

    this.projectNumber = sessionStorage.getItem('projectNumber');
    this.getAllActivities();
  }

  getAllActivities() {
    const param = { projectId: this.projectNumber };
    this.commonService.getAllSiteEngineers(param, Apiendpoint.GetSubmitted_DPR_Details_Web).subscribe(
      (res: { body: { count: any; details: any[] } }) => {
        if (res.body && res.body.details && res.body.details.length > 0) {
          this.tableData = res.body.details;
          this.count = res.body.count;
          this.tableDatas = this.tableData;
          this.statusDisplayedData = this.tableDatas;
          this.updateDisplayedAssets();  // Update displayed assets based on pagination
        } else {
          //console.error('No details found in the response');
        }
      },
      (error: any) => {
        //console.error('Error fetching site engineer details:', error);
      }
    );
  }

  updateDisplayedAssets(): void {
    // const pageSize = Number(this.pageSize);
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.displayedAssets = this.tableDatas.slice(startIndex, endIndex);
    // this.sortData(this.sortColumn);
  }
  sortStatusData(column: string): void {
    if (this.isFiltering) return;

    // Set the correct sort column for status table
    if (this.sortStatusColumn === column) {
      this.sortStatusDirection = this.sortStatusDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortStatusColumn = column;
      this.sortStatusDirection = 'asc';
    }

    this.statusDisplayedData.sort((a, b) => {
      const aValue = a[column];
      const bValue = b[column];

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return this.sortStatusDirection === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      } else {
        return this.sortStatusDirection === 'asc'
          ? (aValue > bValue ? 1 : -1)
          : (aValue < bValue ? 1 : -1);
      }
    });
  }
  applyStatusFilter(): void {
    this.statusDisplayedData = this.statusDisplayedData.filter((act: any) => {
      return this.statusHeaders.every(header => {
        const filterValue = this.statusFilters[header]?.toLowerCase().trim() || '';
        // const activityValue = this.getStatusRowValue(act, header)?.toString().toLowerCase() || '';

        // return activityValue.includes(filterValue);
        return filterValue;
      });
    });
    // this.updateStatusDisplayedData();
  }
  navigate(selectedLabel: string, dprId: any) {

    //console.log('Label clicked:', selectedLabel);

    this.router.navigate(['/dprreport'], {
      queryParams: {
        id: selectedLabel,
        dprId: dprId,
      }
    }).then(() => {
    });
  }
  updateStatusPageSize(size: number): void {
    this.statusPageSize = size;
    this.statusCurrentPage = 1;
    // this.updateStatusDisplayedData();
  }
  prevStatusPage(): void {
    if (this.statusCurrentPage > 1) {
      this.statusCurrentPage--;
      // this.updateStatusDisplayedData();
    }
  }
  totalStatusPages(): number {
    return Math.ceil(this.statusDisplayedData.length / this.statusPageSize);
  }
  nextStatusPage(): void {
    if (this.statusCurrentPage < this.totalStatusPages()) {
      this.statusCurrentPage++;
      // this.updateStatusDisplayedData();
    }
  }
  printdprreport() {

  }
  toggleSelectAll() {
    //console.log('eddd ff',this.selectAll)
    this.statusDisplayedData.forEach(row => row.selected = this.selectAll);
    //console.log('eddd',this.selectAll)
  }

  onCheckboxChange() {
    //debugger;
    this.selectAll = this.statusDisplayedData.every(row => row.selected);
  }

  expandReadmore(i : any, event : any){
    event.stopPropagation();
    this.truncatedRow[i] = !this.truncatedRow[i];
  }
}
