import { Component } from '@angular/core';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as XLSX from 'xlsx';
import { environment } from '../environment/environment';

@Component({
  selector: 'app-asset-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './asset-management.component.html',
  styleUrls: ['./asset-management.component.scss']
})
export class AssetManagementComponent {
  assetHeaders: string[] = ['Asset No', 'Asset Description ', 'Type(own/hire)', 'Required Duration', 'Deployed Date', 'Required Date', 'Agency Name', 'Custodian'];
  assetDetails: any[] = [];
  currentPage: number = 1;
  pageSize: number = 10;
  pageSizes: number[] = [10, 25, 50, 100];
  count: any = 0;
  sortColumn: string = 'Asset No';
  sortOrder: 'asc' | 'desc' = 'asc';
  searchQuery: any;
  totalActivities: [] = [];
  projectNumber: any;
  loginUser: any;
  // selectedProject: any = 'undefined';
  selectedProject: any = null;
  projects: any[] = [];
  roleName: any;
  filters: { [key: string]: string } = {};
  filteredStatusData: any[] = [];
  isFiltering: boolean = false;
  displayFilter: boolean = false;
  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50;
  isShowBnt: boolean = false;

  constructor(private assetService: CommonService, private commonService: CommonService, public location: Location) { }

  ngOnInit(): void {
    // this.getAsset();


    this.loginUser = sessionStorage.getItem('loggedInUser');
    this.roleName = sessionStorage.getItem('roleName');
    //console.log('this.roleName',this.roleName)
    if (this.roleName === 'Super Admin' || this.roleName === 'Project Director' || this.roleName === 'Operational Director') {
      this.getAllProjects();
    }

    this.projectNumber = sessionStorage.getItem('projectNumber');
    const project = sessionStorage.getItem('projectName');
    // this.selectedProject = project;
    this.getAsset();

    if (history.state.projectNo) {
      setTimeout(() => {
        this.selectedProject = history.state.projectNo;
        this.isShowBnt = history.state.showBtn;
        this.onProjectChange(this.selectedProject)
      }, 500)
    }
  }

  getAsset() {
    if (this.projectNumber !== '') {
      const param = { projectNo: this.projectNumber, type: '' };

      this.commonService.getequipment(param, Apiendpoint.getAllAssets).subscribe((res) => {
        //console.log('empde', res);
        this.totalActivities = res.body?.details || [];
        this.assetDetails = this.totalActivities;
        this.count = res.body.count;
        // this.updateDisplayedAssets();
      });
    }
  }

  // exportAssetData(): void {
  //   if (!this.assetDetails || this.assetDetails.length === 0) {
  //     alert('No project data available for export.');
  //     return;
  //   }

  //   const exportData: any[] = [];

  //   this.assetDetails.forEach(asset => {
  //     const rowData: any = {
  //       'Asset No': asset.assetNo,
  //       'Asset Description': asset.description,
  //     };
  //     exportData.push(rowData);
  //   });

  //   //console.log('Export Data:', exportData);

  //   const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
  //   const workbook: XLSX.WorkBook = XLSX.utils.book_new();
  //   XLSX.utils.book_append_sheet(workbook, worksheet, 'Assets Data');

  //   const firstProjectId = this.assetDetails[0]?.assetNo || 'assets';
  //   const fileName = `${firstProjectId}_assets_data.xlsx`;

  //   XLSX.writeFile(workbook, fileName);
  // }

  totalPages(): number {
    return Math.ceil(this.assetDetails.length / this.pageSize);
  }

  getPaginatedAssets(): any[] {
    // const startIndex = (this.currentPage - 1) * this.pageSize;
    // const endIndex = startIndex + this.pageSize;
    // return this.assetDetails.slice(startIndex, endIndex);
    let sortedData = [...this.assetDetails];

    if (this.sortColumn) {
      sortedData.sort((a, b) => {
        const valueA = a[this.sortColumn.toLowerCase().replace(/ /g, '')];
        const valueB = b[this.sortColumn.toLowerCase().replace(/ /g, '')];

        if (typeof valueA === 'string') {
          return this.sortOrder === 'asc' ? valueA.localeCompare(valueB) : valueB.localeCompare(valueA);
        } else {
          return this.sortOrder === 'asc' ? valueA - valueB : valueB - valueA;
        }
      });
    }

    const startIndex = (this.currentPage - 1) * this.pageSize;
    this.count = sortedData.length;
    return sortedData.slice(startIndex, startIndex + this.pageSize);
  }


  sortData(column: string): void {
    if (this.isFiltering) return;
    if (this.sortColumn === column) {
      // If the same column is clicked, toggle the sort direction
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      // Set the new column to sort by and default to ascending
      this.sortColumn = column;
      this.sortOrder = 'asc';
    }

    this.assetDetails.sort((a, b) => {
      const aValue = a[this.sortColumn];
      const bValue = b[this.sortColumn];

      // Handle sorting for numbers and strings
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return this.sortOrder === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      } else {
        return this.sortOrder === 'asc'
          ? (aValue > bValue ? 1 : -1)
          : (aValue < bValue ? 1 : -1);
      }
    });
  }
  filterActivities(): void {
    //debugger;
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';

    if (searchTerm) {
      this.currentPage = 1;
      // this.assetDetails = this.totalActivities.filter((activity: any) => {
      //   return (

      //     (typeof activity.assetNo === 'string' ? activity.assetNo.includes(searchTerm) : String(activity.assetNo).includes(searchTerm)) ||
      //     (typeof activity.modelNo === 'string' ? activity.modelNo.includes(searchTerm) : String(activity.modelNo).includes(searchTerm)) ||
      //     (typeof activity.description === 'string' ? activity.description.includes(searchTerm) : String(activity.description).includes(searchTerm))
      //   );
      // });
      this.assetDetails = this.totalActivities.filter((activity: any) =>
        activity.assetNo?.toLowerCase().includes(searchTerm) ||
        activity.description?.toLowerCase().includes(searchTerm)
      );
    } else {
      this.assetDetails = [...this.totalActivities]; // Reset to original data
    }

    this.getPaginatedAssets(); // Update paginated view
  }
  updatePageSize(size: any): void {
    this.pageSize = size;
    this.currentPage = 1;
  }

  prevPage(): void {
    if (this.currentPage > 1) this.currentPage--;
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) this.currentPage++;
  }

  setPage(page: number): void {
    this.currentPage = page;
  }


  onProjectChange(selectedProject: any) {
    this.projectNumber = selectedProject;
    //console.log('Selected project:', selectedProject);

    this.getAsset();
  }

  getAllProjects() {
    this.commonService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      //console.log('projects', res.body.details)
      this.projects = res.body.details;
      // if(this.userRole == 'Super Admin'){
      //   this.selectedProject = this.projects[0].id;
      // }
      //console.log('projects', this.projects)
    })
  }

  applyFilter() {
    this.currentPage = 1;
    this.assetDetails = this.totalActivities.filter(activity => {
      return this.assetHeaders.every(header => {
        const filterValue = this.filters[header]?.toLowerCase().trim() || '';
        const activityValue = this.getRowValue(activity, header)?.toString().toLowerCase() || '';

        return activityValue.includes(filterValue);
      });
    });
    this.getPaginatedAssets();
  }

  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'Asset No': return row.assetNo;
      case 'Asset Description': return row.description;
      case 'Type(own/hire)': return row.type;
      case 'Required Duration': return row.requiredDuration;
      case 'Deployed Date': return row.deployedDate ? new Date(row.deployedDate).toLocaleDateString('en-GB') : '';
      case 'Required Date': return row.requiredDate ? new Date(row.requiredDate).toLocaleDateString('en-GB') : '';
      case 'Agency Name': return row.agencyName;
      case 'Custodian': return row.custodian;
      default: return '';
    }
  }
  toggleFilter() {
    this.displayFilter = !this.displayFilter;
  }

  get isPDLogin() {
    return sessionStorage.getItem('roleName') === 'Project Director'
  }

  // Export drawing Table data to Excel
  exportEquipment() {
    const exportData: any[] = [];

   this.assetDetails.forEach(asset => {
      const rowData: any = {
        'Asset No': asset.assetNo,
        'Asset Description': asset.description,
      };
      exportData.push(rowData);
    });
    this.exportXLSheet(exportData, "Equipment", "Equipment")
  }

  

  exportXLSheet(exportData: any, sheetName: string, fileName: string) {
    if (!exportData.length) {
      alert('No data available to export.');
      return;
    }

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);

    // 🔹 Auto-fit column widths
    const colWidths = Object.keys(exportData[0] || {}).map(key => ({
      wch: Math.max(
        key.length, // header length
        ...exportData.map((row: any) => (row[key] ? row[key].toString().length : 0))
      ) + 2
    }));

    worksheet['!cols'] = colWidths;

    // 🔹 Create workbook and export
    const workbook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    XLSX.writeFile(workbook, `${fileName}.xlsx`);
  }
}

