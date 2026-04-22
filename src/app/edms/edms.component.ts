import { CommonModule, DatePipe, NgFor, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonService } from '../services/common.service';
import { ToastrService } from 'ngx-toastr';
import { Apiendpoint } from '../api/apiendpoint';
import { environment } from '../environment/environment';

@Component({
  selector: 'app-edms',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule,DatePipe,CommonModule],
  templateUrl: './edms.component.html',
  styleUrl: './edms.component.scss'
})
export class EdmsComponent {

  uploadedFiles: File[] = [];
  isDragOver = false;
  selectedProject: any = 'undefined';
  projects:any;
  showAddTypeModal: boolean = false;
  newType: string = '';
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

  // 🔹 Dropdown
  documentTypes: any[] = [];
  selectedType: string = '';
  projectId:any;

  constructor(
    private commonService: CommonService,
    private toasterService: ToastrService,private datePipe: DatePipe
  ) {}

  ngOnInit(){
    this.getAllProjects();
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = true;
  }
  openAddTypeModal() {
  this.showAddTypeModal = true;
}

closeAddTypeModal() {
  this.showAddTypeModal = false;
  this.newType = '';
}

addNewType() {
  if(!this.projectId){
    this.toasterService.error('Please select Project.'); 
     return;
    }
  if (this.newType && !this.documentTypes.includes(this.newType)) {
    const payload = {typeName:this.newType}
    this.commonService.updateProjectInfo(Apiendpoint.DPRCreateDocumentTypes,this.projectId,payload).subscribe((res)=>{
      console.log(res);
      if(res.isSuccess)
      this.toasterService.success('Type Created Successfully');
      
    })
  }
  this.getDocument();
  this.closeAddTypeModal();
}

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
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

  onFileDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
    const files = event.dataTransfer?.files;
    if (files) {
      this.addFiles(files);
    }
  }

  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.addFiles(input.files);
    }
  }

  addFiles(fileList: FileList) {
    const newFiles = Array.from(fileList);
    newFiles.forEach(file => {
      if (!this.uploadedFiles.find(f => f.name === file.name && f.size === file.size)) {
        this.uploadedFiles.push(file);
      }
    });
  }
  getAllDocuments() {
    const projectNumber = sessionStorage.getItem('projectNumber')
    this.commonService.getAllDocumentMasterFileforPD(Apiendpoint.getUploadedFileForQs, projectNumber ? projectNumber : this.projectId, this.selectedType).subscribe((res: any) => {
      this.documentsCollection = res.body.document || [];
      this.filteredData = structuredClone(this.documentsCollection);
      console.log(this.documentsCollection)
      this.renderPagination()
    })
  }

  removeFile(index: number) {
    this.uploadedFiles.splice(index, 1);
  }

  uploadFiles() {
    if (!this.selectedType) {
      this.toasterService.warning('Please select a document type.');
      return;
    }

    if (this.uploadedFiles.length === 0) {
      this.toasterService.warning('Please select at least one file.');
      return;
    }
    if (!this.projectId) {
      console.log('thi',this.projectId)
      this.toasterService.warning('Please select Project.');
      return;
    }
    const formData = new FormData();
      for (let i = 0; i < this.uploadedFiles.length; i++) {
        const file = this.uploadedFiles[i];
        formData.append('documents', file, file.name);
      }

    // const formData = new FormData();

    // // 🔹 Append files
    // this.uploadedFiles.forEach(file => {
    //   formData.append('documents', file, file.name);
    // });

    // // 🔹 Append dropdown value
    // formData.append('type', this.selectedType);

    const projectNumber = sessionStorage.getItem('projectNumber') ? sessionStorage.getItem('projectNumber') : this.projectId;

    this.commonService
      .uploadFileForQswithType(Apiendpoint.uploadQsFileUpload, projectNumber, this.selectedType, formData)
      .subscribe((res: any) => {
        if (res.isSuccess) {
          this.toasterService.success('Document uploaded successfully.');
          this.uploadedFiles = [];
          this.selectedType = '';
        } else {
          this.toasterService.error('Failed to upload document.');
        }
      });
      this.getAllDocuments();
  }
  onProjectChange(selectedProject: any) {
    console.log(selectedProject)
   

    this.projectId = selectedProject;
    console.log('Selected project:', selectedProject);
    this.getAllDocuments();
    this.getDocument();
  }
  onTypeChange(val:any){
    if(!this.projectId) return;
    this.getAllDocuments();
  }
  getDocument(){
    console.log(this.projectId);
    this.commonService.getAllDocumentMasterFile(Apiendpoint.GetDocumentTypes,this.projectId).subscribe((res)=>{
      console.log(res);
      this.documentTypes = res.body.details;
    })
  }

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
  
  
  
}
