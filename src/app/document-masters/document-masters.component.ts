import { Component, OnInit } from '@angular/core';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { FormsModule } from '@angular/forms';
import { DatePipe, NgClass, NgFor, NgIf, NgStyle } from '@angular/common';
import { environment } from '../environment/environment';

@Component({
  selector: 'app-document-masters',
  standalone: true,
  imports: [FormsModule, DatePipe, NgFor, NgIf, NgStyle, NgClass],
  templateUrl: './document-masters.component.html',
  styleUrl: './document-masters.component.scss'
})
export class DocumentMastersComponent implements OnInit {

  documentsCollection: any[] = [];
  filteredData: any[] = [];
  paginatedData: any[] = []
  searchQuery: string = '';
  headers: string[] = ['File Name', 'File Path', 'Uploaded On'];
  sortColumn: any = 'File Name';
  sortDirection: 'asc' | 'desc' = 'asc';
  currentPage: number = 1;
  pageSize: number = 10;
  pageSizes: number[] = [10, 25, 50, 100];
  isFiltering: boolean = false;
  displayFilter: boolean = false;
  filters: { [key: string]: string } = {};
  roleName: any;
  projectNo: any;
  selectedProject: any;
  projects: any[] = [];

  constructor(private commonService: CommonService, private datePipe: DatePipe) { }

  ngOnInit(): void {
    this.roleName = sessionStorage.getItem('roleName');
    this.getAllProjects();
    this.getAllDocuments();
  }
  onProjectChange(selectedProject: any) {
    this.selectedProject = selectedProject;
    this.projectNo = selectedProject;
    this.getAllDocuments()
  }
   getAllProjects() {
    this.commonService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      this.projects = res.body.details.length ? res.body.details : [];
      console.log(this.projects)
    })
  }
  //get all documents masters
  getAllDocuments() {
    const projectNumber = sessionStorage.getItem('projectNumber')
    this.commonService.getAllDocumentMasterFileforPD(Apiendpoint.getUploadedFileForQs, projectNumber ? projectNumber : this.projectNo, 'qs').subscribe((res: any) => {
      this.documentsCollection = res.body.document || [];
      this.filteredData = structuredClone(this.documentsCollection);
      console.log(this.documentsCollection)
      this.renderPagination()
    })
  }



  //#region Global & Individual filters

  toggleFilter() {
    this.displayFilter = !this.displayFilter
  }

  globalFilter() {
    const searchTerm = this.searchQuery?.toLowerCase() || '';
    if (searchTerm) {
      this.currentPage = 1;
      this.filteredData = this.documentsCollection.filter((activity: any) => {
        return (
          activity.fileName?.toLowerCase().includes(searchTerm) ||
          activity.filePath?.toLowerCase().includes(searchTerm) ||
          (activity.createdDate ? this.datePipe.transform(activity.createdDate, 'd MMM y') : '')?.toLowerCase().includes(searchTerm)
        );
      });
    } else {
      this.filteredData = [...this.documentsCollection];
    }
    this.renderPagination();
  }

  applyFilter() {
    this.currentPage = 1;
    this.filteredData = this.documentsCollection.filter((act: any) => {
      return this.headers.every(header => {
        const filterValue = this.filters[header]?.toLowerCase().trim() || '';
        const activityValue = this.getRowValue(act, header)?.toString().toLowerCase() || '';

        return activityValue.includes(filterValue);
      });
    });
    this.renderPagination();
  }

  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'File Name': return row.fileName;
      case 'File Path': return row.filePath;
      case 'Uploaded On': return row.createdDate ? this.datePipe.transform(row.createdDate, 'd MMM y') : '';
      default: return '';
    }
  }
  //#endregion


  //#region Sorting table


  sortData(column: string): void {
    if (this.isFiltering) return;
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.paginatedData.sort((a, b) => {
      const aValue = a[this.tableItems[column]];
      const bValue = b[this.tableItems[column]];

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

  tableItems: any = {
    'File Name': 'fileName',
    "File Path": 'filePath',
    "Uploaded On": 'createdDate',
  }

  //#endregion


  //#region Pagination

  renderPagination(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedData = this.filteredData.slice(start, end);
  }

  updatePageSize(size: any): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.renderPagination();
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.renderPagination();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
      this.renderPagination();
    }
  }

  setPage(page: number): void {
    this.currentPage = page;
    this.renderPagination();
  }

  totalPages(): number {
    if (!this.documentsCollection || this.documentsCollection.length === 0) {
      return 1;
    }
    return Math.ceil(this.documentsCollection.length / this.pageSize);
  }

  //#endregion


  //#region File view 
  getFileName(path: string): string {
    return path.split('/').pop() || path;
  }

  onFileClick(filePath: string): void {
    const baseUrl = environment.baseUrl.replace(/\/api\/$/, '/');
    const fullUrl = baseUrl + filePath;
    window.open(fullUrl, '_blank');
  }


  //#endregion

}
