import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { FormsModule } from '@angular/forms';
import { environment } from '../environment/environment';
import { RouterLink } from '@angular/router';
import { Location } from '@angular/common';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';
@Component({
  selector: 'app-material-approval',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  providers: [DatePipe],
  templateUrl: './material-approval.component.html',
  styleUrls: ['./material-approval.component.scss']
})
export class MaterialApprovalComponent implements OnInit {
  sortColumn: string = 'MAR Reference no';
  sortDirection: 'asc' | 'desc' = 'asc';
  selectedProject: any = 'undefined';
  paginatedDetails: any[] = [];
  currentPage: number = 1;
  pageSize: number = 5;
  pageSizes: number[] = [5, 10, 20, 50];
  searchQuery: string = '';
  totalActivities: any;
  projects: any[] = [];
  displayFilter: boolean = false;
  filters: { [key: string]: string } = {};
  isFiltering: boolean = false;
  filteredData: any[] = [];

  // materialHeader: any[] = ['MAR Reference no', 'Package Description', 'Discipline', 'Supplier', 'Status', 'Date','File'];
  materialHeader: string[] = ['MIR no', 'Description', 'BOQ No', 'BOQ description', 'Item Code', 'Item Description', 'UOM', 'Discipline', 'MIR Qty', 'Inspection Date', 'Client Approved Date', 'Revision No', 'Status'];
  // materialHeader: string[] = ['MIR no', 'Description', 'BOQ No', 'BOQ description', 'Discipline', 'MIR Qty', 'Inspection Date', 'Client Approved Date', 'Revision No', 'Status'];

  getMir: any[] = [];
  count: any;
  projectNumber: any;
  roleName: any;
  expandedDescription: boolean[] = [];
  expandedBoqDescription: boolean[] = [];
  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50


  constructor(private toastr: ToastrService, private commonService: CommonService, private datePipe: DatePipe,
    private location:Location
  ) { }

  ngOnInit() {
    this.projectNumber = history.state.projectId ? history.state.projectId : sessionStorage.getItem('projectNumber');
    this.roleName = sessionStorage.getItem('roleName');
    this.getAllProjects();
    this.getIssueStatuses();
  }

  getIssueStatuses() {
    if (!this.projectNumber) return;
    // const param = { projectId: this.projectNumber };
    const cm = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleId');
    const param = { projectNo: this.projectNumber };
    this.commonService.getAllmirrecipetStatus(param, Apiendpoint.MIRGetMaterialReceiptForQs).subscribe((res: any) => {
      this.getMir = res.body.details;
      this.count = res.body.count;
      this.filteredData = [...this.getMir]
      // console.log(this.getMir, "Mir Details")
      this.updatePaginatedDetails();
    }, (error) => {
      this.toastr.error('Failed to fetch material details', 'Error', {
        timeOut: 3000,
        progressBar: true,
        extendedTimeOut: 2000,
      });
    });
  }
  getAllProjects() {
    this.commonService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      //console.log('projects', res.body.details)
      this.projects = res.body?.details;
      // if(this.userRole == 'Super Admin'){
      //   this.selectedProject = this.projects[0].id;
      // }
      //console.log('projects', this.projects);

    })
  }
  toggleExpandBoqDescription(index: number, event: MouseEvent): void {
    event.stopPropagation();
    this.expandedBoqDescription[index] = !this.expandedBoqDescription[index];
  }
  onProjectChange(selectedProject: any) {

    this.projectNumber = selectedProject;
    //console.log('Selected project:', selectedProject,this.projectNumber);

    // this.getAllProjectsData();
    this.getIssueStatuses();
  }

  updatePaginatedDetails(): void {
    const pageSize = Number(this.pageSize);
    const start = (this.currentPage - 1) * pageSize;
    const end = start + pageSize;
    this.paginatedDetails = this.filteredData?.slice(start, end);
  }


  updatePageSize(size: any): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.updatePaginatedDetails();
  }
  toggleExpandDescription(index: number, event: MouseEvent): void {
    event.stopPropagation();
    this.expandedDescription[index] = !this.expandedDescription[index];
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

  totalPages(): number {
    return Math.ceil(this.filteredData.length / this.pageSize);
  }

  sortData(column: string): void {
    if (this.isFiltering) return;
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.paginatedDetails.sort((a: any, b: any) => {
      let valA = a[column];
      let valB = b[column];
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
      return this.sortDirection === 'asc' ? (valA > valB ? 1 : -1) : (valA < valB ? 1 : -1);
    });
    // this.updatePaginatedDetails();
  }

  filterActivities(): void {
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';
    if (searchTerm) {
      this.filteredData = this.getMir.filter((activity: any) => {
        return (
          this.toLowerCaseSafe(activity.referenceNo).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.description).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.boqNo).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.boqDescription).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.discipline).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.mirQty).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.inseptionDate).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.clientApprovalDate).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.revisionNo).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.clientApprovalStatus).includes(searchTerm)
        );
      });
    } else {
      this.filteredData = [...this.getMir];
    }
    this.updatePaginatedDetails();
  }
  // private toLowerCaseSafe(value: any): string {
  //   return typeof value === 'string' ? value.toLowerCase() : String(value).toLowerCase();
  // }
  private toLowerCaseSafe(value: any): string {
    if (!isNaN(Date.parse(value))) {
      return (
        this.datePipe.transform(value, 'dd MMM yyyy')?.toLowerCase() ?? ''
      );
    }
    return String(value).toLowerCase();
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

  toggleFilter() {
    this.displayFilter = !this.displayFilter;
  }

  //#region Individual filter

  applyFilter() {
    this.currentPage = 1
    this.filteredData = this.getMir.filter(row => {
      return this.materialHeader.every(header => {
        const filterValue = this.filters[header]?.trim().toLowerCase() || '';
        const rowValue = this.getRowValue(row, header)?.toString().toLowerCase() || ''; // The value from the row
        return rowValue.includes(filterValue);
      });
    });
    this.updatePaginatedDetails()
  }

  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'MIR no': return row.referenceNo;
      case 'Description': return row.description;
      case 'BOQ No': return row.boqNo;
      case 'BOQ description': return row.boqDescription;
      case 'Discipline': return row.discipline;
      case 'MIR Qty': return row.mirQty;
      // case 'Inspection Date': return row.inseptionDate ? new Date(row.inseptionDate).toLocaleDateString('en-GB')?.toLowerCase() : '' ;
      case 'Inspection Date': return row.inseptionDate ? this.datePipe.transform(row.inseptionDate, 'dd MMM YYYY')?.toLowerCase() : '';
      case 'Client Approved Date': return (row.clientApprovalDate &&
        row.clientApprovalDate !== '0001-01-01T00:00:00' &&
        row.clientApprovalDate !== '0001-01-01')
        ? this.datePipe.transform(row.clientApprovalDate, 'dd MMM YYYY')?.toLowerCase()
        : '';
      case 'Revision No': return row.revisionNo;
      case 'Status': return row.clientApprovalStatus;
      default: return '';
    }
  }

  //#endregion

  goBack(){
    this.location.back();
  }


downloadExcel(): void {
  if (!this.filteredData || this.filteredData.length === 0) {
    this.toastr.warning('No data to export');
    return;
  }

  // ✅ Format data for Excel
  const excelData = this.filteredData.map((item, index) => ({
    'S.No': index + 1,
    'MIR No': item.referenceNo,
    'Description': item.description,
    'BOQ No': item.boqNo,
    'BOQ Description': item.boqDescription,
    'Item Code': item.itemCode,
    'Item Description': item.itemDescription,
    'UOM': item.uom,
    'Discipline': item.discipline,
    'MIR Qty': item.mirQty,
    'Inspection Date': this.formatDate(item.inseptionDate),
    'Client Approved Date': this.formatDate(item.clientApprovalDate),
    'Revision No': item.revisionNo,
    'Status': item.clientApprovalStatus
  }));

  // ✅ Convert to worksheet
  const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excelData);

  // ✅ Create workbook
  const workbook: XLSX.WorkBook = {
    Sheets: { 'Material Approval': worksheet },
    SheetNames: ['Material Approval']
  };

  // ✅ Write file
  const excelBuffer: any = XLSX.write(workbook, {
    bookType: 'xlsx',
    type: 'array'
  });

  this.saveExcelFile(excelBuffer, 'Material_Approval');
}
saveExcelFile(buffer: any, fileName: string): void {
  const data: Blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8'
  });

  FileSaver.saveAs(data, `${fileName}_${new Date().getTime()}.xlsx`);
}
formatDate(date: any): string {
  if (!date || date === '0001-01-01T00:00:00') return '';
  return this.datePipe.transform(date, 'dd MMM yyyy') || '';
}
}
