import { Component } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';
import { environment } from '../environment/environment';
import { CommonService } from '../services/common.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-general-spec-doc',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './general-spec-doc.component.html',
  styleUrl: './general-spec-doc.component.scss'
})
export class GeneralSpecDocComponent {
 currentData: any[] = [];
    count = 0;
    totalActivities: any;
    sortColumn: any = 'Drawing No';
    sortDirection: 'asc' | 'desc' = 'asc';
    selectedProject: any = 'undefined';
    paginatedDetails: any[] = [];
    currentPage: number = 1;
    pageSize: number = 10; // Default entries per page
    pageSizes: number[] = [10, 25, 50, 100];
   drawingDetails: any[] = [];
   qaqcDrawings:any [] = [];
  projects: any[] = [];
    projectNo:any;
  loginUser:any;
  roleName:any;
  projectName:any;
  filters: { [key: string]: string } = {};
  filteredStatusData: any[] = [];
  isFiltering: boolean = false;
  displayFilter: boolean = false;
  drawingStatus:any[]=[];
  drawing:any;
  status:any ='';
  drawingsHeader: string[] =['S No', 'Item Code', 'View'];
  searchQuery : any
  constructor(
    private commonservice:CommonService
  ) {}
  
  
    ngOnInit() {
      this.loginUser = sessionStorage.getItem('loggedInUser');
      //console.log('this.loggeduser',this.loginUser)
  
     this.roleName = sessionStorage.getItem('roleName');
      //console.log('this.roleName',this.roleName)
  
      this.projectName = sessionStorage.getItem('projectName');
      // this.selectedProject = project;
  
      this.projectNo = sessionStorage.getItem('projectNumber');
      //console.log('this.pr',this.projectNo)
  
      this.getAllProjects();
      this.getAllProjectsData();
      if(this.roleName !== 'Super Admin'){
        this.getDrawingStatusDropDown();
      }
      }
  
    getAllDrawingDetails() {
      this.updatePaginatedDetails();
      }
  selectdrawing(){
    //console.log('dpredd',this.drawing);
    this.status = this.drawing == 'undefined' ? '':this.drawing;
    this.getAllProjectsData();
  
  }
  isArray(value: any): boolean {
    return Array.isArray(value);
  }
  onFileClick(filePath: string): void {
    //console.log('path',filePath)
      // const baseUrl = 'http://192.168.2.141:10001/wwwroot/';
      // const baseUrl = environment.baseUrl+'wwwroot/';
      const baseUrl = environment.baseUrl.replace(/\/api\/$/, '/');
      const fullUrl = baseUrl + filePath;
      window.open(fullUrl, '_blank');
    //   sessionStorage.setItem('skipAuth', 'true');
    //   const newWindow = window.open(fullUrl, '_blank',);
    // if (newWindow) {
    //   newWindow.focus();
    // }
    }
  updatePaginatedDetails(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedDetails = this.drawingDetails.slice(start, end);
    // this.count = this.paginatedDetails.length;
  }
  
  updatePageSize(size:any): void {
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
  
  setPage(page: number): void {
    this.currentPage = page;
    this.updatePaginatedDetails();
  }
  
  totalPages(): number {
    if (!this.drawingDetails || this.drawingDetails.length === 0) {
      return 1;  // Handle case where there's at least 1 page
    }
    return Math.ceil(this.drawingDetails.length / this.pageSize);
  }
  
  
  
  sortData(column: string): void {
    if (this.isFiltering) return;
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.paginatedDetails.sort((a, b) => {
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
  
  onProjectChange(selectedProject:any){
  
    this.projectNo = selectedProject;
    //console.log('Selected project:', selectedProject);
  
    this.getAllProjectsData();
  
  }
  
   getAllProjectsData(){
       const params = { status: 4,projectId:this.projectNo};
       //console.log('projects',params)
      // this.commonservice.getAllmaterial(params, Apiendpoint.GetAllDrawing).subscribe((res) => {
        this.commonservice.gettenderDocuments(params, Apiendpoint.EmployeeGetTenderDocuments).subscribe((res: { body: { details: never[]; count: number; }; }) => {
        this.totalActivities = res.body?.details || [];
        this.count = res.body.count;
        this.drawingDetails = [...this.totalActivities];
        this.updatePaginatedDetails();
      });
    }
    getDrawingStatusDropDown(){
      //  const params = this.selectedProject ? { projectNo: this.selectedProject } : {};
      // this.commonservice.getAllmaterial(params, Apiendpoint.GetAllDrawing).subscribe((res) => {
        this.commonservice.getAllmaterial2( Apiendpoint.DrawingStatusDropDown).subscribe((res: { body: { details: never[]; }; }) => {
        this.drawingStatus = res.body?.details || [];
        
      });
    }
  
  
    getAllProjects() {
      this.commonservice.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res: { body: { details: never[]; }; }) => {
        //console.log('projects', res.body.details)
        this.projects = res.body.details || [];
        // if(this.userRole == 'Super Admin'){
        //   this.selectedProject = this.projects[0].id;
        // }
        //console.log('projects', this.projects)
      })
    }
  
     applyFilter() {
    this.currentPage = 1;
    this.drawingDetails = this.totalActivities.filter((act: any, index : any) => {
      return this.drawingsHeader.every(header => {
        const filterValue = this.filters[header]?.toLowerCase().trim() || '';
        const activityValue = this.getRowValue(act, header, index)?.toString().toLowerCase() || '';

        return activityValue.includes(filterValue);
      });
    });
    this.updatePaginatedDetails();
  }

  getRowValue(row: any, header: string, index : number): any {
    switch (header) {
      // case 'Drawing No': return row.drawingNo;
      // case 'Drawing Description': return row.description;
      // case 'Discipline': return row.discipline;
      // case 'Approval Status': return row.approvalStatus;
      // case 'Approved On': return row.approvedOn;
       case 'S No': return index + 1;
      case 'Item Code': return row.record_no;
      case 'View': return row.documentPath;
      default: return '';
    }
  }

  toggleFilter() {
    this.displayFilter = !this.displayFilter;
  }

  //#region Global Filter

  filterActivities() {
    const searchTerm = this.searchQuery?.toLowerCase() || '';
    if (searchTerm) {
      this.currentPage = 1;
      this.drawingDetails = this.totalActivities.filter((activity: any, index: number) => {
        return (
          (index + 1)?.toString().toLowerCase().includes(searchTerm) ||
          activity.record_no?.toString().toLowerCase().includes(searchTerm) ||
          activity.documentPath?.toString().toLowerCase().includes(searchTerm)
        );
      });
    } else {
      this.drawingDetails = [...this.totalActivities];
    }
    this.updatePaginatedDetails();
  }

  //#endregion
}
