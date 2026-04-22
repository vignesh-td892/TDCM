import { CommonModule, DatePipe, NgClass, NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { ApiService } from '../services/api.service';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-qaqc-mapping',
  standalone: true,
  imports: [FormsModule, NgClass, NgIf, NgFor, DatePipe, CommonModule, NgMultiSelectDropDownModule],
  templateUrl: './qaqc-mapping.component.html',
  styleUrl: './qaqc-mapping.component.scss'
})
export class QaqcMappingComponent implements OnInit {


  selectedqaqc: any = '';
  selectedDiscipline: any = '';
  qaqcList: any[] = [];
  disciplineList = [];
  actualSourceData: any[] = [];
  filteredSourceData: any[] = [];
  paginatedSourceData: any[] = [];
  searchQuery: string = '';
  currentPage: number = 1;
  pageSize: number = 5;
  pageSizes: number[] = [5, 10, 20, 50];
  sortColumn: string = 'Emp Id';
  sortDirection: 'asc' | 'desc' = 'asc';
  isFiltering: boolean = false;
  filters: { [key: string]: string } = {};
  tableHeader: string[] = ['Emp Id', 'Emp Name', 'Project No', 'Project Name', "Discipline", 'Action'];
  dropdownSettings = {};
  isEditMode : boolean = false;


  constructor(private datePipe: DatePipe, private apiService: ApiService, private commonService: CommonService, private toaster : ToastrService) { }


  ngOnInit(): void {
    this.fetchQaqcInfo();
    this.fetchQaqcList();
    this.fetchDisciplines();
    this.dropdownSettings = {
      singleSelection: false,
      idField: 'item_id',
      textField: 'item_text',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 3,
      allowSearchFilter: false
    };
  }

  //switch the qa/qc manager
  switchQaqc() {

  }

  onSubmit() {
    const selectedEmployee = this.qaqcList.find(emp => emp.value === this.selectedqaqc);
    if (!selectedEmployee) {
      console.error('No QA/QC employee selected');
      return;
    }
    const obj = {
      employeeId: selectedEmployee.value,
      projectNo: selectedEmployee.projectNo,  // <-- use employee's project number
      discipline: this.selectedDiscipline,
    };
    this.apiService.postApi(obj, Apiendpoint.EmployeeUpdateQAQC_MirDiscipline).subscribe((res) => {
      // console.log(res)
      // this.fetchQaqcInfo();
      if(res){
        if(this.isEditMode) this.isEditMode = false;
        this.selectedqaqc = '';
        this.selectedDiscipline = '';
        this.fetchQaqcInfo();
        this.toaster.success('Discipline mapped to QA/QC successfully!')
      }
    })


  }

  //get all information based on the qa/ac and discipline
  fetchQaqcInfo() {
    const projectNo = sessionStorage.getItem('projectNumber')
    const params: any = { projectNo: projectNo }
    this.commonService.getUpdatedDisciplineEmp(Apiendpoint.UpdatedDisciplineEmployees, params).subscribe({
      next: (resData: any) => {
        console.log(resData, 'dddd')
        this.actualSourceData = resData?.body?.details.length ? resData?.body?.details : [];
        this.filteredSourceData = structuredClone(this.actualSourceData);
        this.renderPagination()
      }
    })
  }


  //#region sorting table

  sortData(column: string) {
    if (this.isFiltering) return;
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.filteredSourceData.sort((a: any, b: any) => {
      let valA = a[column];
      let valB = b[column];
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
      return this.sortDirection === 'asc' ? (valA > valB ? 1 : -1) : (valA < valB ? 1 : -1);
    });
    this.renderPagination()
  }

  //#endregion

  //#region Pagination
  renderPagination(): void {
    const pageSize = Number(this.pageSize);
    const start = (this.currentPage - 1) * pageSize;
    const end = start + pageSize;
    this.paginatedSourceData = this.filteredSourceData?.slice(start, end);
  }


  updatePageSize(size: any): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.renderPagination();
  }
  fetchQaqcList(): void {

    const params = { projectNo: '' };

    this.commonService.getQaqc(params, Apiendpoint.QAQCManagerDashboard).subscribe({
      next: (response: { isSuccess: any; body: { details: { qaqc_engg: any[]; }; }; }) => {
        if (response?.isSuccess && response?.body?.details?.qaqc_engg) {
          this.qaqcList = response.body.details.qaqc_engg.map((item: any) => {
            console.log('qaqc', this.qaqcList);
            return {
              label: `${item.engFullNameTdc} - ${item.projectProjectName} (${item.projectProjectNumber})`,
              value: item.personNumberTdc,
              projectNo: item.projectProjectNumber
            };
          });
        }
        console.log(this.qaqcList);

      },
      error: (err) => {
        console.error('Failed to load QA/QC Engineers', err);
      }
    });
  }

  fetchDisciplines() {

    this.commonService.getAllmaterial2(Apiendpoint.GetEmployeesDiscipline).subscribe({
      next: (response) => {
        console.log('loddd', response)
        if (response?.isSuccess && response?.body?.details) {
          this.disciplineList = Array.from(
            new Set(
              response.body.details
                .map((item: any) => item.departmentManpower)
                .filter((val: string) => val && val.trim() !== '')
            )
          );
        } else {
          this.disciplineList = [];
        }
      },
      error: (err) => {
        console.error('Failed to load disciplines', err);
        this.disciplineList = [];
      }
    });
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

  totalPages(): number {
    return Math.ceil(this.filteredSourceData.length / this.pageSize);
  }
  //#endregion

  //#region Gloabl and individual search

  //toggle the individual filter
  toggleFilter() {
    this.isFiltering = !this.isFiltering
  }

  //search data by coloumn wise
  searchColoumn() {
    this.currentPage = 1
    this.filteredSourceData = this.actualSourceData.filter(row => {
      return this.tableHeader.every(header => {
        const filterValue = this.filters[header]?.trim().toLowerCase() || '';
        const rowValue = this.getRowValue(row, header)?.toString().toLowerCase() || ''; // The value from the row
        return rowValue.includes(filterValue);
      });
    });
    this.renderPagination()
  }

  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'Emp Id': return row.empId;
      case 'Emp Name': return row.engFullNameTdc;
      case 'Project No': return row.projectNo;
      case 'Project Name': return row.projectProjectName;
      case 'Discipline': return row.updated_Discipline;
      default: return '';
    }
  }

  searchGlobal(): void {
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';
    if (searchTerm) {
      this.currentPage = 1;
      this.filteredSourceData = this.actualSourceData.filter((employee: any) => {
        return (
          this.toLowerCaseSafe(employee.empId).includes(searchTerm) ||
          this.toLowerCaseSafe(employee.engFullNameTdc).includes(searchTerm) ||
          this.toLowerCaseSafe(employee.projectNo).includes(searchTerm) ||
          this.toLowerCaseSafe(employee.projectProjectName).includes(searchTerm) ||
          this.toLowerCaseSafe(employee.updated_Discipline).includes(searchTerm)
        );
      });
    } else {
      this.filteredSourceData = [...this.actualSourceData];
    }
    this.renderPagination();
  }

  private toLowerCaseSafe(value: any): string {
    if (!isNaN(Date.parse(value))) {
      return (
        this.datePipe.transform(value, 'dd MMM yyyy')?.toLowerCase() ?? ''
      );
    }
    return String(value).toLowerCase();
  }

  //#endregion

  get isShowDiscipline(): boolean {
    return (this.qaqcList.length > 0 && this.selectedqaqc) ? true : false
  }

  get isAllowSubmit(): boolean {
    return this.selectedqaqc && this.selectedDiscipline
  }

  editQaQcMapping(empData: any) {
    this.isEditMode = !this.isEditMode;
    this.selectedqaqc = empData.empId;
    this.selectedDiscipline = empData.updated_Discipline
  }

}
