import { Component } from '@angular/core';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import * as XLSX from 'xlsx';
// import * as FileSaver from 'file-saver';
import * as ExcelJS from 'exceljs';
import * as FileSaver from 'file-saver';
@Component({
  selector: 'app-emp',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './emp.component.html',
  styleUrl: './emp.component.scss'
})
export class EmpComponent {
  assetHeaders: string[] = ['Emp Id', 'Emp Name','Project Id', 'Contact Number', 'Contract Position', 'Actual Position', 'Department', 'Job', 'Category', 'Type', 'Reporting Manager'];
  assetDetails: any;
  count!: number;
  displayedAssets: any[] = []; // For pagination display

  currentPage: number = 1;
  pageSize: number = 10;
  pageSizes: number[] = [10, 25, 50, 100];
  sortColumn: string = 'Emp Id';
  sortOrder: 'asc' | 'desc' = 'asc';
  isFiltering: boolean = false;
  projectId!: any;
  searchQuery: any;
  totalActivities: any[] = [];
  // selectedProject: any = 'undefined';
  selectedProject: any = null;
  loginUser: any;
  roleName: any;
  displayFilter: boolean = false;
  // Category: any;
  Category: any = null;
  selectedCategory!: string;

  filters: { [key: string]: string } = {};
  filteredStatusData: any[] = [];
  filteredCategory: any[] = ['All', 'direct', 'in-direct', 'engineer', 'management'];
  isShowBackBtn: boolean = false;

  constructor(
    private assetService: CommonService,
    private route: ActivatedRoute,
    public location: Location
  ) {
    if (history.state.projectId) {
      debugger;
      this.selectedProject = history.state.projectId;
    }
  }

  ngOnInit(): void {
     this.loginUser = sessionStorage.getItem('loggedInUser');
    this.roleName = sessionStorage.getItem('roleName');
    // this.route.queryParams.subscribe(params => {
    //   //console.log('Received Project:', params['project']);
    //   this.projectId = params['project'];
    // });
    if (history.state.empId > 0 || history.state.projectId) {
      if(history.state.type && this.roleName == 'Project Director') {
        this.selectedCategory = history.state.type;
      }else{
      this.selectedCategory = history.state.empId == 1  ? 'direct' : 'in-direct';
      }
      this.Category = this.selectedCategory == 'in-direct' ? 'in-direct' : 'direct';
    }
    this.projectId = history.state.projectId ? history.state.projectId : sessionStorage.getItem('projectNumber');
   
    //console.log('this.roleName',this.roleName)
    //console.log('thusa',this.projectId)
    this.getAllProjects();
    this.getAsset();
  }
  selectCategory(category: any) {
    console.log(category)
    this.selectedCategory = category;
    this.getAsset();
  }
  sortTable(column: string) {
    if (this.isFiltering) return;
    if (this.sortColumn === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortOrder = 'asc';
    }
    this.displayedAssets.sort((a, b) => {
      let valA = a[column];
      let valB = b[column];
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
      return this.sortOrder === 'asc' ? (valA > valB ? 1 : -1) : (valA < valB ? 1 : -1);
    });
  }
  onProjectChange(selectedProject: any) {
    if (!this.projectId) {
      this.selectedCategory = 'All';
    }

    this.projectId = selectedProject;
    //console.log('Selected project:', selectedProject);

    this.getAsset();
  }
  toggleFilter() {
    this.displayFilter = !this.displayFilter;
  }
  getAsset() {
    // let param = this.projectId ? { ProjectId: this.projectId } : {};
    if (history.state.projectNo) {
      this.selectedProject = history.state.projectNo;
      this.Category = history.state.empType
      this.projectId = history.state.projectNo;
      this.selectedCategory = this.selectedCategory ? this.selectedCategory : history.state.empType;
      this.isShowBackBtn = history.state.showBtn;
    }
    if (this.projectId && this.projectId > 0) {

      let param = {}; // Default empty object
      const user = sessionStorage.getItem('personNumberTdc');
      const statusCode = 1;
      if (this.projectId) {
        this.Category = this.selectedCategory == 'All' ? 'All' : this.selectedCategory ;
        param = { ProjectId: this.projectId, statusCode: statusCode, category: this.Category }; // Assign param only if projectId is not empty
      }

      this.assetService.getEmpCount(param, Apiendpoint.GetEmployeesBasedonProject).subscribe(res => {
        this.totalActivities = res.body?.details || []
        this.assetDetails = [...this.totalActivities];
        //console.log('total',this.totalActivities);
        this.count = res.body.count;
        this.updateDisplayedAssets(); // Update displayed data for pagination
      });
    } else {
      // this.assetService.getAll({},Apiendpoint.GetEmployeesBasedonProject).subscribe((res)=>{
      //   //console.log('empde',res);
      //   this.totalActivities = res.body?.details || []
      //   this.assetDetails = [...this.totalActivities];
      //   this.count = res.body.count;
      //   this.updateDisplayedAssets();
      //   //console.log('empde empp',this.assetDetails);
      // })
      let param = {}; // Default empty object
      const user = sessionStorage.getItem('personNumberTdc');
      const statusCode = 1;
      param = { ProjectId: this.projectId ? this.projectId : '', statusCode: statusCode, category: this.selectedCategory }; // Assign param only if projectId is not empty
      // param = { ProjectId: this.projectId?this.projectId:0 ,statusCode:statusCode};
      this.assetService.getEmpCount(param, Apiendpoint.GetEmployeesBasedonProject).subscribe(res => {
        this.totalActivities = res.body?.details || []
        this.assetDetails = [...this.totalActivities];
        //console.log('total',this.totalActivities);
        this.count = res.body.count;
        this.updateDisplayedAssets(); // Update displayed data for pagination
      });
    }

  }
  filterActivities(): void {
    //debugger;
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';
    if (searchTerm) {
      this.currentPage = 1;
      this.assetDetails = this.totalActivities.filter((activity: any) => {
        return (
          // activity.personNumberTdc?.toLowerCase().includes(searchTerm) || activity.positionEmd?.toLocaleLowerCase().includes(searchTerm) ||
          // activity.name?.toLowerCase().includes(searchTerm) || activity.actualPosition?.toLowerCase().includes(searchTerm) ||
          // activity.departmentManpower?.toLowerCase().includes(searchTerm) || activity.job?.toLowerCase().includes(searchTerm) ||
          // activity.category?.toLowerCase().includes(searchTerm) || activity.type?.toLowerCase().includes(searchTerm) ||
          // activity.assignedTo?.toLowerCase().includes(searchTerm) || activity.reportingManager?.toLowerCase().includes(searchTerm) ||
          // (typeof activity.roleId === 'string' ? activity.roleId.includes(searchTerm) : String(activity.roleId).includes(searchTerm)) ||
          // activity.roleName?.toLowerCase().includes(searchTerm)
          activity.personNumberTdc?.toLowerCase().includes(searchTerm) ||
          activity.name?.toLowerCase().includes(searchTerm) ||
          activity.phoneNo?.toLowerCase().includes(searchTerm) ||
          activity.positionEmd?.toLowerCase().includes(searchTerm) ||
          activity.actualPosition?.toLowerCase().includes(searchTerm) ||
          activity.departmentManpower?.toLowerCase().includes(searchTerm) ||
          activity.job?.toLowerCase().includes(searchTerm) ||
          activity.category?.toLowerCase().includes(searchTerm) ||
          activity.type?.toLowerCase().includes(searchTerm) ||
          activity.reportingManager?.toLowerCase().includes(searchTerm)
        );
      });
    } else {
      this.assetDetails = [...this.totalActivities]; // Reset to original data
    }

    this.updateDisplayedAssets(); // Update paginated view
    //console.log('Filtered Results:', this.displayedAssets);
  }


  /** Pagination Logic */
  updateDisplayedAssets(): void {
    const pageSize = Number(this.pageSize);
    const startIndex = (this.currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    this.displayedAssets = this.assetDetails.slice(startIndex, endIndex);
    // this.count = this.displayedAssets.length;
  }

  updatePageSize(size: any): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.updateDisplayedAssets();
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updateDisplayedAssets();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
      this.updateDisplayedAssets();
    }
  }

  setPage(page: number): void {
    this.currentPage = page;
    this.updateDisplayedAssets();
  }

  totalPages(): number {
    return Math.ceil(this.assetDetails.length / this.pageSize);
  }

  projects: any[] = [];
  getAllProjects() {
    this.assetService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      //console.log('projects', res.body.details)
      this.projects = res.body.details;
      // if(this.userRole == 'Super Admin'){
      //   this.selectedProject = this.projects[0].id;
      // }
      //console.log('projects', this.projects)
    })
  }

  applyFilter() {
    this.assetDetails = this.totalActivities.filter(activity => {
      return this.assetHeaders.every(header => {
        const filterValue = this.filters[header]?.toLowerCase().trim() || '';
        const activityValue = this.getRowValue(activity, header)?.toString().toLowerCase() || '';

        return activityValue.includes(filterValue);
      });
    });
    this.updateDisplayedAssets(); // Reapply pagination after filtering
  }

  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'Emp Id': return row.personNumberTdc;
      case 'Emp Name': return row.name;
      case 'Contact Number': return row.phoneNo;
      case 'Contract Position': return row.positionEmd;
      case 'Actual Position': return row.actualPosition;
      case 'Department': return row.departmentManpower;
      case 'Job': return row.job;
      case 'Category': return row.category;
      case 'Type': return row.type;
      case 'Reporting Manager': return row.reportingManager;
      default: return '';
    }
  }
  // exportToExcel(): void {
  //   const dataToExport = this.assetDetails.map((item: any) => ({
  //     'Emp Id': item.personNumberTdc,
  //     'Emp Name': item.name,
  //     'ProjectName' : item.projectName,
  //     'Contact Number': item.phoneNo,
  //     'Contract Position': item.positionEmd,
  //     'Actual Position': item.actualPosition,
  //     'Department': item.departmentManpower,
  //     'Job': item.job,
  //     'Category': item.category,
  //     'Type': item.type,
  //     'Reporting Manager': item.reportingManager
  //   }));

  //   const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(dataToExport);
  //   const workbook: XLSX.WorkBook = {
  //     Sheets: { 'Employees': worksheet },
  //     SheetNames: ['Employees']
  //   };
  //   const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

  //   // Save to file
  //   const blob: Blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
  //   FileSaver.saveAs(blob, `Employees_${new Date().getTime()}.xlsx`);
  // }
async exportToExcel(): Promise<void> {

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Employees');

  // =========================
  // ✅ LOGO
  // =========================
  const base64Logo = await this.convertImageUrlToBase64('assets/images/TDC logo.png');

  const imageId = workbook.addImage({
    base64: base64Logo,
    extension: 'png'
  });

  worksheet.addImage(imageId, {
    tl: { col: 0, row: 0 },
    ext: { width: 120, height: 40 }
  });

  // spacing rows
  worksheet.getRow(1).height = 15;
  worksheet.getRow(2).height = 15;
  worksheet.getRow(3).height = 15;

  // =========================
  // ✅ DATE + TIME (single row)
  // =========================
  const now = new Date();

  worksheet.getCell('A5').value =
    'Date: ' + now.toLocaleDateString('en-GB').replace(/\//g, '-');

  worksheet.getCell('C5').value =
    'Time: ' + now.toLocaleTimeString('en-GB');

  worksheet.getCell('A5').font = { bold: true };
  worksheet.getCell('C5').font = { bold: true };

  // =========================
  // ✅ HEADER DATA
  // =========================
 const dataToExport = this.assetDetails.map((item: any, index: number) => ({
  'S.No': index + 1,   // ✅ Serial Number
  'Emp Id': item.personNumberTdc,
  'Emp Name': item.name,
  'ProjectName': item.projectName,
  'Contact Number': item.phoneNo,
  'Contract Position': item.positionEmd,
  'Actual Position': item.actualPosition,
  'Department': item.departmentManpower,
  'Job': item.job,
  'Category': item.category,
  'Type': item.type,
  'Reporting Manager': item.reportingManager
}));

  const headers = Object.keys(dataToExport[0] || {});

  // =========================
  // ✅ HEADER ROW (ROW 6)
  // =========================
  const headerRow = worksheet.getRow(6);
  headerRow.values = headers;

  headerRow.eachCell((cell: ExcelJS.Cell) => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFF00' }
    };
    cell.font = { bold: true };
    cell.alignment = { horizontal: 'center' };
    cell.border = {
      top: { style: 'thin' },
      bottom: { style: 'thin' },
      left: { style: 'thin' },
      right: { style: 'thin' }
    };
  });

  // =========================
  // ✅ DATA ROWS
  // =========================
  let rowIndex = 7;

  dataToExport.forEach((rowData: any) => {
    const row = worksheet.getRow(rowIndex++);
    row.values = headers.map(h => rowData[h]);

    row.eachCell((cell: ExcelJS.Cell) => {
      cell.border = {
        top: { style: 'thin' },
        bottom: { style: 'thin' },
        left: { style: 'thin' },
        right: { style: 'thin' }
      };
    });
  });

  // =========================
  // ✅ AUTO WIDTH
  // =========================
  worksheet.columns = headers.map(h => ({
    width: Math.max(h.length + 5, 20)
  }));

  // =========================
  // ✅ DOWNLOAD
  // =========================
  const buffer = await workbook.xlsx.writeBuffer();

  FileSaver.saveAs(
    new Blob([buffer]),
    `Employees_${new Date().getTime()}.xlsx`
  );
}
async convertImageUrlToBase64(imageUrl: string): Promise<string> {
  const response = await fetch(imageUrl);
  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
}
