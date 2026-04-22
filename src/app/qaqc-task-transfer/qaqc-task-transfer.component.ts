import { Component, OnInit } from '@angular/core';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-qaqc-task-transfer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './qaqc-task-transfer.component.html',
  styleUrl: './qaqc-task-transfer.component.scss'
})
export class QaqcTaskTransferComponent implements OnInit {

  projectNo: number | string = '';
  currentQaQcId: any = '';
  assignedQaQcId: any = '';
  selectedEngineerData: any;
  fileteredQaQcEngineer: any[] = [];
  projectList: any[] = [];
  qaqcEngineerList: any[] = [];
  reasonDescription: string = '';
  showReasonDialog: boolean = false;
  transferHistory: any[] = [];
  tableHeaders: any[] = [
    { label: 'S.No', key: '' },
    { label: 'Project Name', key: 'projectName' },
    { label: 'Current Qa/Qc Engineer', key: 'fromEmployeeName' },
    { label: 'To be Assigned', key: 'toEmployeeName' },
    { label: 'Transfer Date', key: 'transferDate' },
    { label: 'Reason', key: 'transferReason' },
    { label: 'Transfer By', key: 'transferredByAdminName' }
  ];
  sortColumn: string = 'Fir No';
  sortDirection: 'asc' | 'desc' = 'asc';
  filterSourceData: any[] = [];
  paginatedSourceData: any[] = [];
  currentPage: number = 1;
  pageSize: number = 10;
  pageSizes: number[] = [10, 25, 50, 75, 100];
  searchQuery: any;

  constructor(private commonService: CommonService, private toasterService: ToastrService, private datePipe: DatePipe) { }

  ngOnInit(): void {
    this.getAllProjects();
    this.getTransferHistory()
  }

  //get all project list
  getAllProjects() {
    this.commonService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      this.projectList = res.body.details.length ? res.body.details : [];
    })
  }

  //Fetch QA/QC Employee and Employee based on the project change
  onChangeProject(projectNo: number | string) {
    // debugger;
    this.projectNo = projectNo;
    this.currentQaQcId = '';
    this.currentQaQcId = ''
    this.getQaqcEngineer();
  }

  //get all QA/QC Engineers list
  getQaqcEngineer() {
    this.commonService.getAllTaskTransferEmployee(Apiendpoint.getQaqcEngineerList, this.projectNo).subscribe((res: any) => {
      console.log(res)
      this.qaqcEngineerList = res.body.mirPostedQaQcEngineers.length ? res.body.mirPostedQaQcEngineers : [];
      this.fileteredQaQcEngineer = res.body.qAQCEngineers.length ? res.body.qAQCEngineers : [];
    })
  }

  //on change current QA/QC Engineer
  onChangeEngineer() {
    this.assignedQaQcId = '';
    this.fileteredQaQcEngineer = this.fileteredQaQcEngineer.filter((employeeData: any) => employeeData.employeeId != this.currentQaQcId)
  }

  //open reason dialog box
  openDialogBox() {
    this.showReasonDialog = !this.showReasonDialog;
  }

  cancelDialog() {
    this.reasonDescription = ''
    this.showReasonDialog = !this.showReasonDialog;
  }

  //transfer Current  QA/QC Engineer to Another QA/QC Engineer
  transferQaQcEngineer() {
    let loggedUserId = sessionStorage.getItem('personNumberTdc')?.toString();
    let payload = {
      "fromEmployeeId": this.currentQaQcId,
      "toEmployeeId": this.assignedQaQcId,
      "roleId": 6,
      "adminId": loggedUserId,
      "transferReason": this.reasonDescription,
      "projectNumber": this.projectNo
    };
    this.commonService.transferQaQcEngg(Apiendpoint.transferQaQcEngineer, payload).subscribe((res: any) => {
      if (!res.isSuccess) {
        this.reasonDescription = '';
        this.showReasonDialog = !this.showReasonDialog;
        this.toasterService.error(res.statusText);
        return;
      };
      this.showReasonDialog = !this.showReasonDialog;
      this.reasonDescription = '';
      this.toasterService.success(res.statusText);
      this.getTransferHistory();
    })
  }

  //get all transfer history of QA/QC Engineers
  getTransferHistory() {
    this.commonService.transferHistory(Apiendpoint.transferQaQcHistory).subscribe((res: any) => {
      this.transferHistory = res.body.details.length ? res.body.details : [];
      this.filterSourceData = structuredClone(this.transferHistory);
      this.renderPagination()
    })
  }

  sortData(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.filterSourceData.sort((a: any, b: any) => {
      let aValue = a[column];
      let bValue = b[column];

      // nulls always last
      if (aValue == null) return 1;
      if (bValue == null) return -1;

      // Date check
      if (!isNaN(Date.parse(aValue)) && !isNaN(Date.parse(bValue))) {
        const dateA = new Date(aValue).getTime();
        const dateB = new Date(bValue).getTime();
        return this.sortDirection === 'asc' ? dateA - dateB : dateB - dateA;
      }

      // String check
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return this.sortDirection === 'asc'
          ? aValue.localeCompare(bValue, undefined, { sensitivity: 'base' })
          : bValue.localeCompare(aValue, undefined, { sensitivity: 'base' });
      }

      // Number fallback
      return this.sortDirection === 'asc'
        ? aValue - bValue
        : bValue - aValue;
    });

    this.renderPagination();
  }


  renderPagination(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedSourceData = this.filterSourceData.slice(start, end);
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
    if (!this.filterSourceData || this.filterSourceData.length === 0) {
      return 1;
    }
    return Math.ceil(this.filterSourceData.length / this.pageSize);
  }

  searchTableData(): void {
    const searchTerm = (this.searchQuery || '').toLowerCase().trim();

    if (!searchTerm) {
      this.filterSourceData = [...this.transferHistory];
      this.renderPagination();
      return;
    }

    this.filterSourceData = this.transferHistory.filter((data: any) =>
      [
        data.projectName,
        data.fromEmployeeName,
        data.toEmployeeName,
        data.transferDate,
        data.transferReason,
        data.transferredByAdminName,
        data.fromEmployeeId,
        data.toEmployeeId,
        data.transferredByAdminId

      ].some(value => this.normalizeValue(value).includes(searchTerm))
    );

    this.renderPagination();
  }


  private normalizeValue(value: any): string {
    if (value === null || value === undefined) return '';

    // handle Date object only
    if (value instanceof Date) {
      return (
        this.datePipe.transform(value, 'd MMM yyyy')?.toLowerCase() ?? ''
      );
    }

    return String(value).toLowerCase();
  }

  // Export drawing Table data to Excel
  exportTransferHistory() {
    const exportData: any[] = [];

    this.transferHistory.forEach(data => {
      const rowData: any = {
        'Project Name': data.projectName,
        'Current Qa/Qc Engineer': data.fromEmployeeId + " - " + data.fromEmployeeName,
        'To be Assigned': data.toEmployeeId + " - " + data.toEmployeeName,
        'Transfer Date': this.datePipe.transform(data.transferDate, 'dd MMM yyyy'),
        'Reason': data.transferReason,
        'Transfer By': data.transferredByAdminId + " - " + data.transferredByAdminName,
      };
      exportData.push(rowData);
    });
    this.exportXLSheet(exportData, "QA_QC_Task_Transfer", "QA/QC Task Transfer");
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
