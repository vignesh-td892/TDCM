import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { SharedService } from '../services/shared.service';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { an } from '@fullcalendar/core/internal-common';
import { environment } from '../environment/environment';
import * as XLSX from 'xlsx';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
@Component({
  selector: 'app-drawing',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './drawing.component.html',
  styleUrl: './drawing.component.scss'
})
export class DrawingComponent {
  currentData: any[] = [];
  count = 0;
  totalActivities: any;
  sortColumn: any = 'Drawing No';
  sortDirection: 'asc' | 'desc' = 'asc';
  // selectedProject: any = 'undefined';
  selectedProject: any = null;
  paginatedDetails: any[] = [];
  currentPage: number = 1;
  pageSize: number = 10; // Default entries per page
  pageSizes: number[] = [10, 25, 50, 100];
  drawingDetails: any[] = [];
  qaqcDrawings: any[] = [];
  projects: any[] = [];
  projectNo: any;
  loginUser: any;
  roleName: any;
  projectName: any;
  filters: { [key: string]: string } = {};
  filteredStatusData: any[] = [];
  isFiltering: boolean = false;
  displayFilter: boolean = false;
  drawingStatus: any[] = [];
  // drawing: any;
  drawing: any = null;
  status: any = '';
  drawingsHeader: string[] = ['Drawing No', 'Drawing Description', 'Discipline','Design Stage','Floor Section','Type Of Drawing','Building', 'Approval Status', 'Drawings'];
  searchQuery: any;
  constructor(
    private commonservice: CommonService
  ) { }


  ngOnInit() {
    this.loginUser = sessionStorage.getItem('loggedInUser');
    //console.log('this.loggeduser',this.loginUser)

    this.roleName = sessionStorage.getItem('roleName');
    //console.log('this.roleName',this.roleName)

    this.projectName = sessionStorage.getItem('projectName');
    // this.selectedProject = project;

    this.projectNo = sessionStorage.getItem('projectNumber');

    this.getAllProjects();
    this.getAllProjectsData();
    // if(this.roleName !== 'Super Admin'){
    this.getDrawingStatusDropDown();
    // }
  }

  getAllDrawingDetails() {
    this.updatePaginatedDetails();
  }
  selectdrawing() {
    //console.log('dpredd',this.drawing);
    this.status = this.drawing == 'undefined' ? '' : this.drawing;
    this.getAllProjectsData();

  }
  isDWGFile(path: string): boolean {
    return path?.toLowerCase().includes('.dwg');
  }

  isArray(value: any): boolean {
    return Array.isArray(value);
  }
  onFileClick(filePath: string): void {
    const baseUrl = environment.baseUrl.replace(/\/api\/$/, '/');
    const fullUrl = baseUrl + filePath;

    if (filePath.toLowerCase().endsWith('.pdf')) {
      // ✅ Open PDF directly in browser
      window.open(fullUrl, '_blank');
    } else if (filePath.toLowerCase().endsWith('.dwg')) {
      // ✅ Open DWG file in ShareCAD online viewer
      const encodedUrl = encodeURIComponent(fullUrl);
      const viewerUrl = `https://sharecad.org/cadframe/load?url=${encodedUrl}`;
      window.open(viewerUrl, '_blank');
    } else {
      alert('Unsupported file type');
    }
  }
  getFileName(path: string): string {
    return path.split('/').pop() || path;
  }
  updatePaginatedDetails(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedDetails = this.drawingDetails.slice(start, end);
    // this.count = this.paginatedDetails.length;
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
    this.drawingDetails.sort((a, b) => {
      const aValue = this.getRowValue(a, this.sortColumn);
      const bValue = this.getRowValue(b, this.sortColumn);

      // Handle sorting for numbers and strings
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return this.sortDirection === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }
      return this.sortDirection === 'asc'
        ? (aValue > bValue ? 1 : -1)
        : (aValue < bValue ? 1 : -1);
    });
    this.updatePaginatedDetails();
  }

  onProjectChange(selectedProject: any) {

    this.projectNo = selectedProject;
    //console.log('Selected project:', selectedProject);

    this.getAllProjectsData();
    this.getDrawingStatusDropDown();

  }

  getAllProjectsData() {
    const params = { status: this.status, projectNo: this.projectNo };
    // this.commonservice.getAllmaterial(params, Apiendpoint.GetAllDrawing).subscribe((res) => {
    this.commonservice.getDrawingonStatus(params, Apiendpoint.GetAllDrawing).subscribe((res) => {
      this.totalActivities = res.body?.details || [];
      this.count = res.body.count;
      this.drawingDetails = this.totalActivities;
      this.updatePaginatedDetails();
    });
  }
  getDrawingStatusDropDown() {
    if (!this.projectNo) return;
    //  const params = this.selectedProject ? { projectNo: this.selectedProject } : {};
    // this.commonservice.getAllmaterial(params, Apiendpoint.GetAllDrawing).subscribe((res) => {
    this.commonservice.getAllmaterial2(Apiendpoint.DrawingStatusDropDown).subscribe((res) => {
      this.drawingStatus = res.body?.details || [];

    });
  }


  getAllProjects() {
    this.commonservice.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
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
    this.drawingDetails = this.totalActivities.filter((act: any) => {
      return this.drawingsHeader.every(header => {
        const filterValue = this.filters[header]?.toLowerCase().trim() || '';
        const activityValue = this.getRowValue(act, header)?.toString().toLowerCase() || '';

        return activityValue.includes(filterValue);
      });
    });
    this.updatePaginatedDetails();
  }

  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'Drawing No': return row.drawingNo;
      case 'Drawing Description': return row.description;
      case 'Discipline': return row.discipline;
      case 'Design Stage': return row.designStage;
      case 'Floor Section': return row.floorSection;
      case 'Type Of Drawing': return row.typeOfDrawing;
      case 'Building': return row.ugenBuildingEQ;
      case 'Approval Status': return row.approvalStatus;
      case 'Drawings':
        if (Array.isArray(row.drawingFileLocation)) {
          return row.drawingFileLocation.map((p: string) => this.getFileName(p)).join(', ');
        }
        return this.getFileName(row.drawingFileLocation || '');
      default: return '';
    }
  }

  toggleFilter() {
    this.displayFilter = !this.displayFilter;
  }

  filterActivities() {
    const searchTerm = this.searchQuery?.toLowerCase() || '';
    if (searchTerm) {
      this.currentPage = 1;
      this.drawingDetails = this.totalActivities.filter((activity: any) => {
        return (
          activity.drawingNo?.toLowerCase().includes(searchTerm) ||
          activity.description?.toLowerCase().includes(searchTerm) ||
          activity.discipline?.toLowerCase().includes(searchTerm) ||
          activity.approvalStatus?.toLowerCase().includes(searchTerm)
          // activity.job?.toLowerCase().includes(searchTerm) 
        );
      });
    } else {
      this.drawingDetails = [...this.totalActivities];
    }
    this.updatePaginatedDetails();
  }

  // Export drawing Table data to Excel
  // exportDrawingData() {
  //   const exportData: any[] = [];

  //   this.totalActivities.forEach((drawingData: any) => {
  //     const rowData: any = {
  //       'Drawing No': drawingData.drawingNo,
  //       'Drawing Description': drawingData.description,
  //       'Discipline': drawingData.discipline,
  //       'Building': drawingData.ugenBuildingEQ,
  //       'Approval Status': drawingData.approvalStatus,
  //       'Drawings': this.getDrawingData(drawingData)
  //     }
  //     exportData.push(rowData);
  //   })
  //   this.exportXLSheet(exportData, "Drawings", "Drawings")
  // }

  // getDrawingData(drawingData: any) {
  //   let drawingStr: string = ""
  //   drawingData.drawingFileLocation.forEach((val: any) => {
  //     const baseUrl = environment.baseUrl.replace(/\/api\/$/, '/');
  //     drawingStr += baseUrl + val + ", ";
  //   })
  //   return drawingStr;
  // }

  // exportXLSheet(exportData: any, sheetName: string, fileName: string) {
  //   if (!exportData.length) {
  //     alert('No data available to export.');
  //     return;
  //   }

  //   const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);

  //   // 🔹 Auto-fit column widths
  //   const colWidths = Object.keys(exportData[0] || {}).map(key => ({
  //     wch: Math.max(
  //       key.length, // header length
  //       ...exportData.map((row: any) => (row[key] ? row[key].toString().length : 0))
  //     ) + 2
  //   }));

  //   worksheet['!cols'] = colWidths;

  //   // 🔹 Create workbook and export
  //   const workbook: XLSX.WorkBook = XLSX.utils.book_new();
  //   XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  //   XLSX.writeFile(workbook, `${fileName}.xlsx`);
  // }
async exportDrawingData() {

  if (!this.totalActivities || this.totalActivities.length === 0) {
    alert('No data available to export.');
    return;
  }

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Drawings');

  // =========================
  // ✅ LOGO (DO NOT MOVE THIS)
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

  worksheet.getRow(1).height = 20;
  worksheet.getRow(2).height = 20;
  worksheet.getRow(3).height = 20;

  worksheet.getRow(4).height = 10;

  // =========================
  // ✅ DATE & TIME
  // =========================
  const now = new Date();

  worksheet.getCell('A5').value = 'Date: ' + now.toLocaleDateString('en-GB');
  worksheet.getCell('B5').value = 'Time: ' + now.toLocaleTimeString('en-GB');

  worksheet.getCell('A5').font = { bold: true };
  worksheet.getCell('B5').font = { bold: true };

  // =========================
  // ✅ FIXED HEADERS (NO SHIFTING)
  // =========================
  const headers = [
    'S.No',
    'Drawing No',
    'Drawing Description',
    'Discipline',
    'Building',
    'Approval Status',
    'Drawings'
  ];

  const headerRow = worksheet.getRow(6);
  headerRow.values = headers;

  headerRow.eachCell(cell => {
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
  // ✅ FORCE COLUMN WIDTH (IMPORTANT FOR ALIGNMENT)
  // =========================
  worksheet.getColumn(1).width = 8;   // S.No (LEFT SIDE FIX)
  worksheet.getColumn(2).width = 20;
  worksheet.getColumn(3).width = 35;
  worksheet.getColumn(4).width = 20;
  worksheet.getColumn(5).width = 20;
  worksheet.getColumn(6).width = 20;
  worksheet.getColumn(7).width = 50;

  // =========================
  // ✅ DATA (S.NO ALWAYS FIRST COLUMN)
  // =========================
  let rowIndex = 7;
  let sno = 1;

  this.totalActivities.forEach((drawingData: any) => {

    const row = worksheet.getRow(rowIndex++);

    // 🔥 IMPORTANT: FIXED COLUMN POSITION
    row.getCell(1).value = sno++; // S.No ALWAYS LEFT

    row.getCell(2).value = drawingData.drawingNo;
    row.getCell(3).value = drawingData.description;
    row.getCell(4).value = drawingData.discipline;
    row.getCell(5).value = drawingData.ugenBuildingEQ;
    row.getCell(6).value = drawingData.approvalStatus;
    row.getCell(7).value = this.getDrawingData(drawingData);

    row.eachCell(cell => {
      cell.border = {
        top: { style: 'thin' },
        bottom: { style: 'thin' },
        left: { style: 'thin' },
        right: { style: 'thin' }
      };
    });
  });

  // =========================
  // ✅ DOWNLOAD FILE
  // =========================
  const buffer = await workbook.xlsx.writeBuffer();
  saveAs(new Blob([buffer]), 'Drawings.xlsx');
}
getDrawingData(drawingData: any) {
  let drawingStr: string = "";

  drawingData.drawingFileLocation.forEach((val: any) => {
    const baseUrl = environment.baseUrl.replace(/\/api\/$/, '/');
    drawingStr += baseUrl + val + ", ";
  });

  return drawingStr;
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
