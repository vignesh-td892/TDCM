import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonService } from '../services/common.service';
import { ToastrService } from 'ngx-toastr';
import { Apiendpoint } from '../api/apiendpoint';
import { empty, Subject, takeUntil } from 'rxjs';
import { NgClass, DatePipe, NgFor, NgIf, NgStyle } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'app-iqama-approval',
  standalone: true,
  imports: [FormsModule, NgClass, DatePipe, NgFor, NgIf, NgSelectModule, NgStyle],
  templateUrl: './iqama-approval.component.html',
  styleUrl: './iqama-approval.component.scss'
})
export class IqamaApprovalComponent implements OnInit, OnDestroy {

  projectList: any[] = [];
  selectedProject: any = '';
  monthCollection: { monthName: string, monthCode: any }[] = [];
  yearCollection: number[] = [];
  selectedMonth: number | string = '';
  selectedYear: number | string = '';
  destroy$ = new Subject<void>();
  pageSize: number = 10;
  pageSizes: number[] = [10, 20, 50, 100];
  currentPage: number = 1;
  sortColumn: string = 'Employee Id';
  sortDirection: 'asc' | 'desc' = 'asc';
  searchQuery: string = '';
  showPagination: boolean = true;
  editMode: string = '';
  isEditing: boolean = false;
  globalCount: number = 0;
  hasUnsavedChanges: boolean = false;
  globalSelect: boolean = false;
  isShowDialog: boolean = false;
  isShowDialog2: boolean = false;
  dialogBody: string = '';
  dialogTitle: string = '';
  actionType: string = '';
  remarksDescription: string = '';
  selectedEmployee: any;
  remarkEditIndex: any;



  tableHeaders = [
    "S.No",
    "Subcont ID#",
    "Name",
    "Position",
    "Discipline",
    "Nationality",
    "Assigned Project",
    "Iqama No",
    "Assigned Date",
    "Working with TDC (Y.M.D)",
    "Iqama Renew Period",
    "Iqama Expiry From",
    "Iqama Renewal Until",
    "Eval. Aug 24",
    "Eval. Sep 24",
    "Eval. Oct 24",
    "Eval. Avg.",
    "Sadik's Remarks"
  ];

  tableItems: any = {
    'Emp Id': 'empId',
    "Emp Name": 'employeeName',
    "Position": 'position',
    "Basic Pay": 'basicSalary',
    "Approved Regular Hrs": 'totalWorkingHrs',
    "Regular Hrs": 'actualWorkingHrs',
    "Approved OT Hrs": 'totalOtHrs',
    "OT Hrs": 'actualOtHrs',
    "Cal OT Hrs": 'otCalculatedHrs',
    "Total Ot Amt": 'totalOTAmount',
    "Approved Calc Ot Hrs": 'approvedOTCalcHours',
    "Approved Ot Amt": 'totalOTApprovedAmount',
    "Status": 'otApprovalDone'
  }

  actualSourceData: any[] = [];
  filteredSourceData: any[] = [];
  paginatedSourceData: any[] = [];

  constructor(private commonService: CommonService, private toaster: ToastrService,) {
    this.monthCollection = [
      { monthName: "January", monthCode: 1 },
      { monthName: "February", monthCode: 2 },
      { monthName: "March", monthCode: 3 },
      { monthName: "April", monthCode: 4 },
      { monthName: "May", monthCode: 5 },
      { monthName: "June", monthCode: 6 },
      { monthName: "July", monthCode: 7 },
      { monthName: "August", monthCode: 8 },
      { monthName: "September", monthCode: 9 },
      { monthName: "October", monthCode: 10 },
      { monthName: "November", monthCode: 11 },
      { monthName: "December", monthCode: 12 },
    ];
  }


  ngOnInit(): void {
    this.generateYears();
    this.getAllPjt();
    this.fetchAllEmpList()
  }

  //generate last three years
  generateYears() {
    for (let i = 0; i < 3; i++) {
      this.yearCollection.push(new Date().getFullYear() - i)
    }
  }


  //get allProjects 
  getAllPjt() {
    this.commonService.getAllProject({}, Apiendpoint.getAllProjects);
    this.commonService.allProject$
      .pipe(takeUntil(this.destroy$))
      .subscribe((pjtData: any[]) => {
        this.projectList = pjtData;
      });
  }

  //switch project fetch employees against the project
  swtichPjt() {

  }

  //fetch all employee against the project
  fetchAllEmpList() {
    this.actualSourceData = [
      {
        subcontId: "SC101",
        name: "Ali Khan",
        position: "Welder",
        discipline: "Mechanical",
        nationality: "Indian",
        assignedProject: "Pipeline Project",
        iqamaNo: "IQ12345",
        assignedDate: new Date(2022, 2, 12),
        workingWithTdc: "3.1.21",
        iqamaRenewPeriod: 3,
        iqamaExpiryFrom: new Date(2024, 2, 12),
        iqamaRenewalUntil: new Date(2024, 5, 12),
        evalAug24: "A",
        evalSep24: "B",
        evalOct24: "A",
        evalAvg: "A",
        sadiksRemarks: ""
      },
      {
        subcontId: "SC102",
        name: "Mohammed Faisal",
        position: "Pipe Fitter",
        discipline: "Mechanical",
        nationality: "Bangladeshi",
        assignedProject: "Tank Construction",
        iqamaNo: "IQ67890",
        assignedDate: new Date(2023, 7, 1),
        workingWithTdc: "15.8.23",
        iqamaRenewPeriod: 6,
        iqamaExpiryFrom: new Date(2024, 7, 1),
        iqamaRenewalUntil: new Date(2025, 1, 1),
        evalAug24: "B",
        evalSep24: "B",
        evalOct24: "C",
        evalAvg: "B",
        sadiksRemarks: "Removed - Not performing well"
      },
      {
        subcontId: "SC103",
        name: "John Mathew",
        position: "Supervisor",
        discipline: "Civil",
        nationality: "Indian",
        assignedProject: "Bridge Project",
        iqamaNo: "IQ54321",
        assignedDate: new Date(2021, 10, 21),
        workingWithTdc: "21.11.21",
        iqamaRenewPeriod: 6,
        iqamaExpiryFrom: new Date(2024, 10, 21),
        iqamaRenewalUntil: new Date(2025, 4, 21),
        evalAug24: "A",
        evalSep24: "A",
        evalOct24: "A",
        evalAvg: "A",
        sadiksRemarks: ""
      },
      {
        subcontId: "SC104",
        name: "Salman Ahmed",
        position: "Electrician",
        discipline: "Electrical",
        nationality: "Pakistani",
        assignedProject: "Power Station",
        iqamaNo: "IQ99999",
        assignedDate: new Date(2023, 4, 15),
        workingWithTdc: "15.5.23",
        iqamaRenewPeriod: 3,
        iqamaExpiryFrom: new Date(2024, 4, 15),
        iqamaRenewalUntil: new Date(2024, 7, 15),
        evalAug24: "C",
        evalSep24: "B",
        evalOct24: "B",
        evalAvg: "B",
        sadiksRemarks: ""
      },
      {
        subcontId: "SC105",
        name: "Hassan Ali",
        position: "Driver",
        discipline: "Logistics",
        nationality: "Nepali",
        assignedProject: "Transport",
        iqamaNo: "IQ77777",
        assignedDate: new Date(2022, 8, 30),
        workingWithTdc: "30.9.22",
        iqamaRenewPeriod: 6,
        iqamaExpiryFrom: new Date(2024, 8, 30),
        iqamaRenewalUntil: new Date(2025, 2, 30),
        evalAug24: "B",
        evalSep24: "B",
        evalOct24: "B",
        evalAvg: "B",
        sadiksRemarks: "Removed - Left the company"
      },
      {
        subcontId: "SC106",
        name: "Rajesh Kumar",
        position: "Foreman",
        discipline: "Civil",
        nationality: "Indian",
        assignedProject: "Road Expansion",
        iqamaNo: "IQ33333",
        assignedDate: new Date(2023, 1, 10),
        workingWithTdc: "10.2.23",
        iqamaRenewPeriod: 3,
        iqamaExpiryFrom: new Date(2024, 1, 10),
        iqamaRenewalUntil: new Date(2024, 4, 10),
        evalAug24: "A",
        evalSep24: "A",
        evalOct24: "B",
        evalAvg: "A",
        sadiksRemarks: ""
      },
      {
        subcontId: "SC107",
        name: "Abdul Rahman",
        position: "Helper",
        discipline: "General",
        nationality: "Sudanese",
        assignedProject: "Warehouse",
        iqamaNo: "IQ88888",
        assignedDate: new Date(2024, 0, 5),
        workingWithTdc: "5.1.24",
        iqamaRenewPeriod: 6,
        iqamaExpiryFrom: new Date(2025, 0, 5),
        iqamaRenewalUntil: new Date(2025, 6, 5),
        evalAug24: "C",
        evalSep24: "C",
        evalOct24: "C",
        evalAvg: "C",
        sadiksRemarks: ""
      }
    ];
    this.actualSourceData = this.actualSourceData.map((empData: any) => {
      empData.baseRenewPeriod = empData.iqamaRenewPeriod;
      empData.count = empData.iqamaRenewPeriod;
      empData.select = false;
      return empData
    })
    this.filteredSourceData = structuredClone(this.actualSourceData);
    this.renderPagination();

  }

  //#region Edit iqama details

  toggleEdit() {
    this.isEditing = true;
    setTimeout(() => {
      const input = document.getElementById('attInput') as HTMLInputElement;
      input?.focus();
      input?.select();
    }, 0);
  }

  //hide input value
  hideInput() {
    this.isEditing = false;
    this.globalCount = this.globalCount ? this.globalCount : 0;
  }
  editIqamaDetails(editMode: string) {
    this.editMode = editMode;
    if (editMode === 'Separate') {
      this.tableHeaders.push('Action')
    }
  }

  incDecRenewPeriod(updateType: string, editMode: string, index: number) {
    debugger;
    const globalIndex = this.showPagination ? (this.currentPage - 1) * this.pageSize + index : index;
    if (editMode === 'global') {
      updateType === 'inc' ? this.globalCount++ : this.globalCount--;
      this.updateEmpIqamaDetails(0)
    }
    else if (editMode === 'separate') {
      updateType === 'inc' ? this.filteredSourceData[globalIndex].count++ : this.filteredSourceData[globalIndex].count--;
      this.updateEmpIqamaDetails(globalIndex)
    }

  }

  saveValue(event: any, type: string, index: number) {
    this.hasUnsavedChanges = true;
    let inputValue: any = parseFloat(event.target.value || 0);
    if (type == 'global') {
      this.globalCount = inputValue;
      this.updateEmpIqamaDetails(0);
    }
  }

  resetChanges() {
    if (this.editMode === 'Separate') {
      this.tableHeaders.pop()
    }
    this.editMode = '';
    this.globalCount = 0;
    this.globalSelect = false;
    this.filteredSourceData = structuredClone(this.actualSourceData);
    this.resetCount()
    this.renderPagination();
  }

  resetCount() {
    this.actualSourceData = this.actualSourceData.map((empData: any) => {
      empData.count = 0;
      empData.select = false;
      return empData;
    })
  }

  //#endregion

  //#region Month increase / decrease
  updateEmpIqamaDetails(index: number) {
    if (this.editMode === 'Global') {
      this.filteredSourceData = this.filteredSourceData.map((empData: any) => {
        return this.updateExpiryDate(empData, this.globalCount)
      })
    }
    else if (this.editMode === 'Separate') {
      this.filteredSourceData[index] = this.updateExpiryDate(this.filteredSourceData[index], this.filteredSourceData[index].count)
    }
    else if (this.editMode === 'Select') {
      this.filteredSourceData = this.filteredSourceData.map((empData: any) => {
        if (empData.select) {
          return this.updateExpiryDate(empData, this.globalCount)
        }
        else {
          return empData
        }
      })
    }
    this.renderPagination()
  }

  updateExpiryDate(empData: any, months: number) {
    const newDate = new Date(empData.iqamaExpiryFrom);
    return {
      ...empData,
      iqamaRenewPeriod: this.editMode === 'Separate' ? empData.count : parseFloat(empData.baseRenewPeriod) + months,
      iqamaRenewalUntil: newDate.setMonth(newDate.getMonth() + (parseFloat(empData.baseRenewPeriod) + months)),
    }
  }
  //#endregion

  //#region Update iqama details

  updateIqamaDetails() {
    this.toaster.success("Renewal period updated successfully.");
    if (this.editMode === 'Separate') {
      this.tableHeaders.pop()
    }
    this.editMode = '';
    this.globalCount = 0;
    this.currentPage = 1;
    this.resetCount();
    this.hasUnsavedChanges = false;
    this.cancelDialog();
  }

  //#endregion

  //#region Iqama removal

  openRemarkDialog(empData: any, index: number) {
    if (empData.sadiksRemarks.length > 0) return;
    this.isShowDialog2 = true;
    this.selectedEmployee = empData
    this.remarkEditIndex = index;
  }

  removeIqamaApproval() {
     const globalIndex = this.showPagination ? (this.currentPage - 1) * this.pageSize + this.remarkEditIndex :  this.remarkEditIndex;
     this.filteredSourceData[globalIndex].sadiksRemarks = this.remarksDescription;
      console.log(this.filteredSourceData[globalIndex])
     this.cancelDialog2();
     this.renderPagination();
     this.toaster.success('Iqama period removed successfully.')
  }

  //#endregion


  //#region Pagination

  switchPagination(event: any) {
    if (event.target.checked) {
      this.showPagination = true;
      this.currentPage = 1;
      this.renderPagination();
    }
    else {
      this.paginatedSourceData = this.filteredSourceData;
    }
  }

  renderPagination(): void {
    if (this.showPagination) {
      const pageSize = this.pageSize;
      const start = (this.currentPage - 1) * pageSize;
      const end = start + pageSize;
      this.paginatedSourceData = this.filteredSourceData.slice(start, end)
    }
    else {
      this.paginatedSourceData = this.filteredSourceData;
    }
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
    return Math.ceil(this.filteredSourceData.length / this.pageSize);
  }

  trackByFn(index: number, item: any): any {
    return item.id ?? index;
  }


  //#endregion

  //#region Sorting

  sortData(column: string) {
    if (column === 'Action') return
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.paginatedSourceData.sort((a, b) => {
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

  //#endregion

  //#region global search

  searchEmployee() {

  }

  //#endregion

  //#region table select

  get isAnySelected() {
    return this.filteredSourceData.some((empData: any) => empData.select)
  }

  //select employees by using checkbox
  selectEmployees(event: any) {
    const isChecked = event.target.checked;
    this.filteredSourceData.forEach((val: any, i: number) => {
      val.select = isChecked;
      if (!isChecked) {
        // reset row data if unselected
        this.filteredSourceData[i] = structuredClone(this.actualSourceData[i]);
        this.filteredSourceData[i].select = false;
      }
    });
    if (isChecked) {
      this.updateEmpIqamaDetails(0);
    }
    this.renderPagination();
  }


  selectEmployee(event: any, index: any) {
    if (!this.isAnySelected) {
      this.globalSelect = false;
    }
    const currentIndex: number = this.showPagination ? (this.currentPage - 1) * this.pageSize + index : index;
    this.filteredSourceData[currentIndex].select = event.target.checked;
    if (!event.target.checked) {
      this.filteredSourceData[currentIndex] = {
        ...structuredClone(this.actualSourceData[currentIndex]),
        select: false
      }
      this.renderPagination();
      return;
    }
    this.updateEmpIqamaDetails(0)
  }

  //#region 

  //#region Dialog

  isFinalize(type: 'update') {
    this.isShowDialog = true;
    const config = {
      update: {
        dialogTitle: 'Update Renewal Period?',
        dialogBody:
          'Are you sure you want to extend the Iqama renewal period? This will update the renewal duration and automatically adjust the new expiry date based on the selected number of months.',

      }
    };
    this.dialogTitle = config[type].dialogTitle;
    this.dialogBody = config[type].dialogBody;
    this.actionType = type;
  }

  cancelDialog() {
    this.isShowDialog = false;
    this.dialogBody = "";
    this.dialogTitle = "";
    this.actionType = ''
  }

  cancelDialog2() {
    this.remarksDescription = '';
    this.isShowDialog2 = false;;
    this.remarkEditIndex = null;
    this.selectedEmployee = null
  }

  confirmDialog() {
    switch (this.actionType) {
      case 'update':
        this.updateIqamaDetails()
        return;
    }
  }

  //#endregion




  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

}
