

import { Component } from '@angular/core';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { DprService } from '../services/dpr.service';
import * as XLSX from 'xlsx';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-mir-grn',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mir-grn.component.html',
  styleUrls: ['./mir-grn.component.scss']
})
export class MirGrnComponent {
  grnList: any = []; // Store the full list of GRNs
  displayedGrnList: any = []; // Store the paginated list of GRNs
  assetHeaders: string[] = ['S No', 'GRN No', 'Supplier', 'BOQ No', 'GRN Date', 'Item Code', 'Item Desc', 'Inspection Status', 'Action'];
  headersForAdmin: string[] = ['Sno', 'GRN No', 'Supplier', 'BOQ No', 'GRN Date', 'Item Code', 'Item Desc']
  currentPage: number = 1;
  pageSize: number = 5; // Default entries per page
  pageSizes: number[] = [5, 10, 20, 50];
  sortColumn: string = 'Id'; // Column to sort by
  sortDirection: 'asc' | 'desc' = 'asc';
  searchQuery: any;
  count: any;
  totalActivities: any;
  selectedProject: any;
  projects: any;
  roleName: any;
  selectedDate: any;
  projectNumber: any;
  displayFilter: boolean = false;
  filtersStatus: { [key: string]: string } = {};

  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50
  constructor(private commonService: CommonService,
    private toastr: ToastrService, private dprService: DprService, private apiService: ApiService, private datePipe: DatePipe) { }

  ngOnInit() {
    this.projectNumber = sessionStorage.getItem('projectNumber');
    this.roleName = sessionStorage.getItem('roleName');
    console.log('roleee', this.roleName)
    this.getAllProjects();
    this.getGrn();
  }

  getGrn() {
    if (!this.projectNumber) return;
    //console.log('apii tresssss')
    // const EmpId = sessionStorage.getItem('loggedInUser');
    const projectNo = this.projectNumber;
    const fromDate = this.selectedDate && this.selectedDate !== 'undefined' ? this.selectedDate : '';
    const params = { projectNo, fromDate };
    this.dprService.getSiteEngineerApi(params, Apiendpoint.MIRGetAllGRN_NOForWeb).subscribe({
      next: (data: any) => {
        this.totalActivities = data.result.body.details;
        this.grnList = [...this.totalActivities]
        this.count = data.result.body.count;
        //console.log('Received GRN List:', this.grnList);
        this.updateDisplayedGrnList(); // Update the displayed list after receiving data
      }
    });
  }
  onProjectChange(selectedProject: any) {

    this.projectNumber = selectedProject;
    //console.log('Selected project:', selectedProject);
    this.getGrn();

    // this.IssueRespectiveSiteEngineerDropDown();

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
  sortData(column: string): void {
    if (this.displayFilter) return
    if (this.sortColumn === column) {
      // If the same column is clicked, toggle the sort direction
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      // Set the new column to sort by and default to ascending
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.displayedGrnList.sort((a: { [x: string]: any; }, b: { [x: string]: any; }) => {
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
  updateIsBoq(grn: any) {
    // Example API call or logic to update isBoq for the item
    //console.log('Updated BOQ status for item:', grn);

    const payload = [{
      grNno: grn.grnNo,
      boqNo: grn.boqNo,
      isBOQ: grn.isBOQ,
      itemcode: grn.itemCode,
      itemDescription: grn.itemDescription
    }];
    //console.log('patt',payload);
    this.apiService.postApi(payload, Apiendpoint.MIRIsBoqReadyForMIRUpdate).subscribe((res) => {
      //console.log('piprr',res);
      this.toastr.success('BOQ Status Updated Successfully', 'Success', {
        timeOut: 2000,
        extendedTimeOut: 1000,
      });
    })


  }

  filterActivities(): void {
    //debugger;
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';

    if (searchTerm) {
      this.currentPage = 1;
      this.grnList = this.totalActivities.filter((activity: { grnNo: string; supplier: string; }) =>
        activity.grnNo.toLowerCase().includes(searchTerm) ||
        activity.supplier.toLowerCase().includes(searchTerm)
      );
      //console.log('thissxs',this.grnList)
    } else {
      this.grnList = [...this.totalActivities]; // Reset to original data
    }

    this.updateDisplayedGrnList(); // Update paginated view
  }

  updatePageSize(size: number): void {
    this.pageSize = size;
    this.currentPage = 1; // Reset to first page when page size changes
    this.updateDisplayedGrnList(); // Update the displayed list based on new page size
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updateDisplayedGrnList(); // Update the displayed list
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
      this.updateDisplayedGrnList(); // Update the displayed list
    }
    //console.log("next",this.currentPage)
  }

  setPage(page: number): void {
    this.currentPage = page;
    this.updateDisplayedGrnList(); // Update the displayed list
  }

  totalPages(): number {
    return Math.ceil(this.grnList.length / this.pageSize);
  }

  // pageArray(): number[] {
  //   return Array.from({ length: this.totalPages() }, (_, i) => i + 1);
  // }

  updateDisplayedGrnList(): void {
    this.pageSize = Number(this.pageSize);
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.displayedGrnList = this.grnList.slice(startIndex, endIndex);
    //console.log('dddisss',this.displayedGrnList)
  }

  exportAssetData(): void {
    if (!this.grnList || this.grnList.length === 0) {
      alert('No project data available for export.');
      return;
    }

    const exportData: any[] = [];

    // Loop through the grnList array and create rows for each GRN
    this.grnList.forEach((grn: { grnNo: any; supplier: any }) => {
      const rowData: any = {
        'GRN No': grn.grnNo,   // GRN No from the response
        'Supplier': grn.supplier // Supplier from the response
      };

      exportData.push(rowData);
    });

    //console.log('Export Data:', exportData);

    // Create a worksheet from the exportData array
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);

    // Create a new workbook and append the worksheet
    const workbook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'GRN Data');

    // Dynamically generate the file name based on the first GRN or default to 'grn_data'
    const firstGrnNo = this.grnList[0]?.grnNo || 'grn';
    const fileName = `${firstGrnNo}_grn_data.xlsx`;

    // Export the workbook as an Excel file
    XLSX.writeFile(workbook, fileName);
  }


  //#region Individual filter

  isShowSearchInput(header: string) {
    return this.displayFilter && header !== 'Inspection Status' && header !== 'Action';
  }
  toggleFilter() {
    this.displayFilter = !this.displayFilter
  }

  applyStatusFilter() {
    this.currentPage = 1;
    this.grnList = this.totalActivities.filter((row: any, index: any) => {
      return (['QAQC Manager', 'QAQC Admin'].includes(this.roleName) ? this.assetHeaders : this.headersForAdmin).every((header) => {
        const filterValue = this.filtersStatus[header]?.trim().toLowerCase() || '';
        const rowValue = this.getStatusRowValue(row, header, index)?.toString().toLowerCase() || '';
        return rowValue.includes(filterValue);
      });
    });
    this.updateDisplayedGrnList()
  }

  getStatusRowValue(row: any, header: string, index: any): any {
    switch (header) {
      case 'S No': return index + 1;
      case 'GRN No': return row.grnNo;
      case 'Supplier': return row.supplier;
      case 'BOQ No': return row.boqNo;
      case 'GRN Date': return row.grnDate ? this.datePipe.transform(row?.grnDate, 'd MMM y') : '';
      case 'Item Code': return row.itemCode;
      case 'Item Desc': return row.itemDescription;
      default: return '';
    }
  }


  //#endregion
}

