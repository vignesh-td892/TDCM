import { Component } from '@angular/core';
import { CommonService } from '../services/common.service';
import { DprService } from '../services/dpr.service';
import { Apiendpoint } from '../api/apiendpoint';
import * as XLSX from 'xlsx';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';


@Component({
  selector: 'app-assigned-activities',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './assigned-activities.component.html',
  styleUrl: './assigned-activities.component.scss'
})
export class AssignedActivitiesComponent {
 foreCastHeaders: string[] = ['BOQ No', 'Act ID', 'Act Description', 'Duration', 'Planned Start date', 'planned Finish date', 'WBS Name','Assigned To', 'Reporting Manager', 'Assigned Date'];
  isLoading: boolean = false;
  foreCastData: any[] = [];
  paginatedForeCastData: any[] = [];
  selectedItems: any[] = []; // Store selected items
  sortColumn: String = 'BOQ No'; // Current column to sort by
  sortDirection: 'asc' | 'desc' = 'asc'; // Sort direction ('asc' or 'desc')

  currentPage: number = 1;
  pageSize: number = 5; // Default entries per page
  pageSizes: number[] = [5, 10, 20, 50]; // Available page sizes

  constructor(private assetService: CommonService, private dprService: DprService) {}

  ngOnInit(): void {
    this.getAllDprList(1); // Example: Load data on init
  }

  // Fetch the list of forecast data
  getAllDprList(statusCode: number) {
    this.isLoading = true;
    this.dprService.getAllDprActivityList(statusCode, Apiendpoint.getAssignedActivityList).subscribe(response => {
      this.isLoading = false;

      this.foreCastData = response.body.details[0]?.boqActivityListLineDto_Response || [];
      //console.log('fmefnrfe',response,this.foreCastData)
      this.paginateData();
    });
  }

  // Paginate the forecast data based on the current page and page size
  paginateData(): void {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedForeCastData = this.foreCastData.slice(startIndex, endIndex);
  }

  // Select all rows function
  selectAll(event: any) {
    const isChecked = event.target.checked;
    this.foreCastData.forEach(activity => {
      activity.selected = isChecked;
      if (isChecked && !this.selectedItems.includes(activity)) {
        this.selectedItems.push(activity);
      } else if (!isChecked) {
        this.selectedItems = [];
      }
    });
  }

  // Sort table by column
  sortTable(column: string) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
  
    // Sort the full data first
    this.paginatedForeCastData.sort((a, b) => {
      const valueA = a[column];
      const valueB = b[column];
  
      if (valueA < valueB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valueA > valueB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  
    // Then, update the paginated data
    this.updatePaginatedData();
  }
  sortData(column: string) {
    // Mapping column headers to actual property names in the data
    const columnMapping: { [key: string]: string } = {
      'BOQ No': 'boqNo',
      'Act ID': 'activityId',
      'Act Description': 'activityName',
      'Duration': 'duration',
      'Planned Start date': 'plannedStartDate',
      'Planned Finish date': 'plannedFinishDate',
      'WBS Name': 'wbsName'
    };
  
    // Get the actual property name
    const columnKey = columnMapping[column];
  
    if (!columnKey) {
      //console.error(`No mapping found for column: ${column}`);
      return; // Skip sorting if no mapping found
    }
  
    // Toggle sorting direction if the same column is clicked
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      // Set new column and default to ascending order
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
  
    // Sort only the paginated data (visible grid data)
    this.paginatedForeCastData.sort((a: any, b: any) => {
      let valueA = a[columnKey];
      let valueB = b[columnKey];
  
      // Convert to lowercase if the values are strings (for case-insensitive sorting)
      if (typeof valueA === 'string') valueA = valueA.toLowerCase();
      if (typeof valueB === 'string') valueB = valueB.toLowerCase();
  
      if (valueA < valueB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valueA > valueB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }
  
  updatePaginatedData() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedForeCastData = this.paginatedForeCastData.slice(start, end); // Apply pagination
  }
  

  
  
  

  // View Employee Data (double-click)
  viewEmployeeData(boqHeaderId: any, type: any) {
    //console.log(`Viewing data for boqHeaderId: ${boqHeaderId} with type: ${type}`);
    // Implement the logic here based on your requirements
  }

  // Row selection
  onRowSelect(activityData: any) {
    if (activityData.selected) {
      this.selectedItems.push(activityData); // Add selected item
    } else {
      this.selectedItems = this.selectedItems.filter(item => item !== activityData); // Remove item if deselected
    }
  }

  // Export selected data to Excel
  exportSelectedData(): void {
    if (this.selectedItems.length === 0) {
      alert('No data selected for export');
      return;
    }

    // Create export data from selected items
    const exportData = this.selectedItems.map(item => ({
      'Boq No': item.boqNo,
      'Activity ID': item.activityId,
      'Activity Name': item.activityName,
      'Description': item.boqDescription
    }));

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
    const workbook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'DPR Data');

    const fileName = `dpr_data_${new Date().toISOString()}.xlsx`;
    XLSX.writeFile(workbook, fileName);

    this.selectedItems = []; // Clear selected items after export
  }

  // Update page size and reset to first page
  updatePageSize(): void {
    this.currentPage = 1;
    this.paginateData();
  }

  // Go to the previous page
  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.paginateData();
    }
  }

  // Go to the next page
  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
      this.paginateData();
    }
  }

  // Set a specific page
  setPage(page: number): void {
    this.currentPage = page;
    this.paginateData();
  }

  // Get total number of pages
  totalPages(): number {
    return Math.ceil(this.foreCastData.length / this.pageSize);
  }

}
