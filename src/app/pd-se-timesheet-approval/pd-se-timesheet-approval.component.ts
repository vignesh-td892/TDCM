import { CommonModule, DatePipe, NgClass, NgFor, NgIf, NgStyle, NgSwitch } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { count, Subject, takeUntil } from 'rxjs';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { ToastrService } from 'ngx-toastr';
import { NgApexchartsModule } from 'ng-apexcharts';
import {
  ApexAxisChartSeries,
  ApexChart,
  ChartComponent,
  ApexDataLabels,
  ApexPlotOptions,
  ApexYAxis,
  ApexTitleSubtitle,
  ApexXAxis,
  ApexFill
} from "ng-apexcharts";
import { LoadingService } from '../loading.service';
import { NgbTooltip } from '@ng-bootstrap/ng-bootstrap';

export type otHour = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  responsive: ApexResponsive[];
  plotOptions: ApexPlotOptions;
  labels: any;
  legend: ApexLegend;
  colors: string[]
};

export type otAmount = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  responsive: ApexResponsive[];
  plotOptions: ApexPlotOptions;
  labels: any;
  legend: ApexLegend;
  colors: string[]
};

export type updateOtAmt = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  responsive: ApexResponsive[];
  plotOptions: ApexPlotOptions;
  labels: any;
  legend: ApexLegend;
  colors: string[]
};

@Component({
  selector: 'app-pd-se-timesheet-approval',
  standalone: true,
  imports: [FormsModule, NgClass, DatePipe, NgFor, NgIf, NgSwitch, NgSelectModule, NgStyle, NgApexchartsModule, CommonModule, NgbTooltip],
  providers: [],
  templateUrl: './pd-se-timesheet-approval.component.html',
  styleUrl: './pd-se-timesheet-approval.component.scss'
})
export class PdSeTimesheetApprovalComponent implements OnInit, OnDestroy {

  tableHeaders = [
    'Emp Id',
    "Emp Name",
    "Project No",
    "Project Name",
    "Position",
    "Basic Pay",
    'WeekOff Hrs',
    'Holiday Hrs',
    // "Approved Regular Hrs",
    // "Regular Hrs",
    "Approved OT Hrs",
    "OT Hrs",
    "Cal OT Hrs",
    "Total OT Amt",
    "Approved Calc OT Hrs",
    "Approved OT Amt",
    "Status"
  ];

  tableHeaders2 = [
    'Emp Id',
    "Emp Name",
    "Project No",
    "Project Name",
    "Position",
    "Basic Pay",
    "Approved Regular Hrs",
    "Regular Hrs",
    'WeekOff Hrs',
    'Holiday Hrs',
  ];
tableHeadersMerged: string[] = [
  'Emp Id',
  'Emp Name',
  'Position',
  'Basic Pay',
  'Approved Regular Hrs',
  'Regular Hrs',
  'WeekOff Hrs',
  'Holiday Hrs',
  'OT Hrs',
  'Cal OT Hrs',
  'Approved OT Hrs',
  'Total OT Amt',
  'Approved OT Amt',
  'Status'
];
  tableItems: any = {
    'Emp Id': 'empID',
    "Emp Name": 'employeeName',
    "Project No": 'workLocationCode',
    "Project Name": 'worklocation',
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
  projectList: any[] = [];
  selectedProject: any = '';
  monthCollection: { monthName: string, monthCode: any }[] = [];
  yearCollection: number[] = [];
  selectedMonth: number | string = '';
  selectedYear: number | string = '';
  editMode: string = '';
  globalAttCount: number = 0;
  isEditing: boolean = false;
  tableIndex!: number;
  pageSize: number = 10;
  pageSizes: number[] = [10, 20, 50, 100];
  currentPage: number = 1;
  showPagination: boolean = true;
  globalSelect: boolean = false;
  sortColumn: string = 'Employee Id';
  sortDirection: 'asc' | 'desc' = 'asc';
  searchQuery: string = '';
  isPmRegularApproved: boolean = true;
  isPmOtApproved: boolean = true;
  canAssignData: boolean = false;


  //
  actualSourceData: any[] = [];
  filteredSourceData: any[] = [];
  paginatedSourceData: any[] = [];

  //chart data properties
  otHrsChartData: { totalOtHrs: number, workedOtHrs: number } = { totalOtHrs: 0, workedOtHrs: 0 };
  otAmtChartData: { actualOtAmt: number, approvedOtAmt: number, updatedApprovedOtAmt: number } = { actualOtAmt: 0, approvedOtAmt: 0, updatedApprovedOtAmt: 0 };
  chartInterval: any;

  private destroy$ = new Subject<void>();
  otHoursChart!: otHour;
  otAmountChart!: otAmount;
  updateOtAmountChart!: updateOtAmt;

  isColumnEdit: boolean = false;
  editColumnIndex: number | null = null;
  isShowDialog: boolean = false;
  dialogTitle: string = '';
  dialogBody: string = '';
  isUpdateOverAll: boolean = true;
  actionType: string = ''
  hasUnsavedChanges: boolean = false;
  isFinalizeAttandance: boolean = false;
  isFinalizeRegAttandance: boolean = false;
  isPreviousMonth: boolean = false;

  currentTab: string = 'regular';
  isShowFilter: boolean = false;
  filters: { [key: string]: string } = {};
  isFiltering: boolean = false;
  initialAmount: any;
  projectListForBar: any[] = [];
  projectData: any[] = [];

  tooltip = {
    visible: false,
    x: 0,
    y: 0,
    data: null as any,
  };
  staticColors = ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#F44336'];
  totalCost: number = 0;
  costByMonth: number | string = '';
  costByYear: number | string = '' ;
  filterMonthCollection: any[] = [];



  constructor(private commonService: CommonService, private toaster: ToastrService, private loaderSer: LoadingService) {
    this.monthCollection = [
      // { monthName: "January", monthCode: 1 },
      // { monthName: "February", monthCode: 2 },
      // { monthName: "March", monthCode: 3 },
      // { monthName: "April", monthCode: 4 },
      // { monthName: "May", monthCode: 5 },
      // { monthName: "June", monthCode: 6 },
      // { monthName: "July", monthCode: 7 },
      // { monthName: "August", monthCode: 8 },
      // { monthName: "September", monthCode: 9 },
      // { monthName: "October", monthCode: 10 },
      // { monthName: "November", monthCode: 11 },
      // { monthName: "December", monthCode: 12 },
    ];

    const currentMonth = new Date().getMonth() + 1; // 1–12
    const previousMonth = currentMonth === 1 ? 12 : currentMonth - 1;

    // // Filter the objects
    // this.filterMonthCollection = this.monthCollection.filter(m =>
    //   m.monthCode === currentMonth || m.monthCode === previousMonth
    // );

    // this.costByMonth = this.filterMonthCollection[this.filterMonthCollection.length - 1].monthCode
  }

  ngOnInit(): void {
    const now = new Date();
    this.costByMonth = this.costByMonth || (now.getMonth() + 1);
    this.costByYear = this.costByYear || now.getFullYear();
    this.selectedProject = this.selectedProject || sessionStorage.getItem('projectNumber') || '';

    this.fetchTimeSheet();
    // const total = this.projectListForBar.reduce((sum : any, p : any) => sum + p.amount, 0);
    // this.prepareProjectData()
  }

  //get all the years for upcoming payroll
  getAllYears(){
    this.commonService.getAllYears(Apiendpoint.getYearsForTimesheet).subscribe((res : any) =>{
      this.yearCollection = res.body.length ? res.body.map((val : any) => val.payorlYear) : []
    })
  }

  // 🔽 DROPDOWN API
  getDropdown() {
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    this.commonService
      .getAllData({}, Apiendpoint.Td_HrmsGetApprovalPayrollPeriod)
      .subscribe((res) => {
        // ---------------- YEAR COLLECTION ----------------
        this.yearCollection = Array.from(
          new Set<number>(res.body.map((i: { payorlYear: number }) => i.payorlYear))
        );

        // default first year
        if (this.yearCollection.length > 0) {
          this.costByYear = this.yearCollection[0];
        }

        // ---------------- MONTH COLLECTION ----------------
        this.filterMonthCollection = res.body.map((item: any) => ({
          monthCode: item.payrollMonth,
          monthName: monthNames[item.payrollMonth - 1]
        }));

        // default month
        if (this.filterMonthCollection.length > 0) {
          this.costByMonth = this.filterMonthCollection[this.filterMonthCollection.length - 1].monthCode;
        }

        console.log("Month & Year Loaded", this.filterMonthCollection, this.yearCollection);

        // Load progress report after dropdown values are ready
        // this.getProgressReport();
      });
  }

  //generate last three years
  generateYears() {
    for (let i = 0; i < 3; i++) {
      this.yearCollection.push(new Date().getFullYear() - i)
    }
  }

  //#region get employee time sheet region & Get all projects

  switchYear(){
    // this.monthCollection = [];
     this.costByMonth = '';
    this.commonService.getAllMonthByYear(Apiendpoint.getMonthForTimesheet, this.costByYear).subscribe((res : any) => {
      console.log(res)
      this.filterMonthCollection = res.body.length ? res.body.map((val : any) => {
        let monthObj = { monthName: val.monthName, monthCode: val.payrollMonth };
        return monthObj
      }) : []
    });
    this.swtichPjt()
  }

  swtichPjt() {
    // this.isPreviousMonth = new Date().getMonth() > (Number(this.selectedMonth) - 1); //Needs to revert if needs
    if (this.actualSourceData.length) {
      this.searchQuery = '';
      if (this.editMode == 'Separate') {
        this.tableHeaders.pop();
      }
      this.editMode = '';
      this.globalAttCount = 0;
      this.globalSelect = false;
      this.currentPage = 1;
    }

    this.fetchTimeSheet();
  }

  //get allProjects 
  getAllPjt() {
    this.commonService.getAllProject({ viewScreen: 'timesheetapproval' }, Apiendpoint.getAllProjects);
    this.commonService.allProject$
      .pipe(takeUntil(this.destroy$))
      .subscribe((pjtData: any[]) => {
        this.projectList = pjtData;
      });
  }

  //get all employee data by project and month wise
  fetchTimeSheet() {
    this.commonService.getQuickPayDetails(Apiendpoint.GetQuickPayDetails).subscribe({
      next: (res: any) => {
        const body = res?.body ?? res;
        const details = body?.details ?? body;

        this.isFinalizeAttandance = body?.isFinalize ?? false;
        this.isFinalizeRegAttandance = body?.isRegularFinalize ?? false;
        this.isPmRegularApproved = true;
        this.isPmOtApproved = true;
        this.canAssignData = true;

        this.actualSourceData = Array.isArray(details) ? details?.filter((empData: any) => {
          empData.empID = empData.empID ?? empData.empId ?? empData.employeeId;
          empData.employeeName = empData.employeeName ?? empData.name;
          empData.actualPosition = empData.actualPosition ?? empData.actualJobWorkPostion ?? empData.position;
          empData.position = this.getCleanPosition(empData.position ?? '');
          empData.select = false;
          empData.count = empData.otPercentage || 0;
          empData.basicSalary = empData.basicSalary || 0;
          empData.otCalculatedHrs = empData.otCalculatedHrs || 0;
          empData.totalOTAmount = this.otAmount(empData.otCalculatedHrs, empData.basicSalary, empData.otDayHours);
          empData.approvedOTCalcHours = body?.isFinalize ? empData.approvedOTCalcHours : (empData.otApprovedHrs || empData.otApprovedHours || empData.otCalculatedHrs);
          // empData.approvedOTCalcHours = this.updateOtCalc(this.updateOtAmount(baseAmount, percent), rowData.basicSalary, rowData.otDayHours) ;
          empData.totalOTApprovedAmount = empData.totalOTApprovedAmount || empData.totalOTAmount;
          const otBasis = (empData.otCalculatedHrs || 0) + (empData.otApprovedHours || 0) + (empData.totalOTApprovedAmount || 0);
          empData.isOtEligible = otBasis > 0;
          return empData;
        }) : [];
        this.filteredSourceData = structuredClone(this.actualSourceData);
        this.renderPagination();
      },
      error: (err: any) => {
        this.toaster.error("Unable to fetch the employee list")
      }
    })
    console.log('this.selectedProject, this.costByMonth, this.costByYear',this.filteredSourceData,this.actualSourceData)
  }

  getInitialValueForChart() {

    const modifiedArray = this.filteredSourceData.map((val: any) => {
      const modifiedAmount = val.totalOTApprovedAmount * (1 + val.otPercentage / 100);
      return modifiedAmount;
    });
    this.initialAmount = modifiedArray.reduce((acc, curr) => {
      acc += curr;
      return acc
    }, 0)
    console.log(modifiedArray, this.initialAmount)
    this.initChart();
  }

  getPjtChartCount() {
    this.otHrsChartData = { totalOtHrs: 0, workedOtHrs: 0 };
    this.otAmtChartData = { actualOtAmt: 0, approvedOtAmt: 0, updatedApprovedOtAmt: 0 };
    this.filteredSourceData.forEach((empData: any) => {
      this.otHrsChartData.totalOtHrs += parseFloat(empData.totalOtHrs || 0);
      this.otHrsChartData.workedOtHrs += parseFloat(empData.actualOtHrs || 0);
      this.otAmtChartData.actualOtAmt += parseFloat(empData.totalOTAmount || 0);
      this.otAmtChartData.approvedOtAmt += parseFloat(empData.totalOTApprovedAmount || 0);
      this.otAmtChartData.updatedApprovedOtAmt += parseFloat(empData.totalOTApprovedAmount || 0);
    });
    this.otHrsChartData.totalOtHrs = parseFloat(this.otHrsChartData.totalOtHrs.toFixed(2));
    this.otHrsChartData.workedOtHrs = parseFloat(this.otHrsChartData.workedOtHrs.toFixed(2));
    this.otAmtChartData.actualOtAmt = parseFloat(this.otAmtChartData.actualOtAmt.toFixed(2));
    this.otAmtChartData.approvedOtAmt = parseFloat(this.otAmtChartData.approvedOtAmt.toFixed(2));
    this.otAmtChartData.updatedApprovedOtAmt = parseFloat(this.otAmtChartData.updatedApprovedOtAmt.toFixed(2));
    this.initChart();
    this.updateAmtChart();
    console.log(this.otHrsChartData, this.otAmtChartData)
  }

  getUpdatedPjtCount() {
    this.otAmtChartData = { actualOtAmt: this.otAmtChartData.actualOtAmt, approvedOtAmt: this.otAmtChartData.approvedOtAmt, updatedApprovedOtAmt: 0 };
    this.filteredSourceData.forEach((empData: any) => {
      this.otAmtChartData.updatedApprovedOtAmt += parseFloat(empData.totalOTApprovedAmount || 0);
    });
    this.otAmtChartData.updatedApprovedOtAmt = parseFloat(this.otAmtChartData.updatedApprovedOtAmt.toFixed(2));
    this.chartInterval = setTimeout(() => {
      clearInterval(this.chartInterval)
      this.updateAmtChart();
    }, 500)
  }
  //#region 

  //#region Edit , update and reset

  //Based on the edit mode, replace the header and controls
  editTimeSheet(editMode: string) {
    this.editMode = editMode;
    this.hasUnsavedChanges = true;
    this.searchQuery = '';
    this.searchEmployee();
    if (this.editMode == 'Separate') {
      this.tableHeaders.push('Action')
    }
  }

  // revert the edit changes
  resetChanges() {
    this.otAmtChartData.updatedApprovedOtAmt = this.otAmtChartData.approvedOtAmt;
    if (this.editMode == 'Separate') {
      this.tableHeaders.pop();
      this.fetchTimeSheet()
    }
    this.hasUnsavedChanges = false;
    this.editMode = '';
    this.globalAttCount = 0;
    this.globalSelect = false;
    this.resetCount();
    this.hideColumnInput();
    this.filteredSourceData = structuredClone(this.actualSourceData)
    this.renderPagination();
    this.updateAmtChart()
  }

  //reset employee list count
  resetCount() {
    this.actualSourceData.forEach((emp: any) => {
      emp.count = 0;
      emp.isNewPercent = null;
      emp.count = emp.otPercentage || 0
      emp.select = false;
      emp.baseOtHrs = '';
    });
  }

  //switch input to span and span to input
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
    this.globalAttCount = this.globalAttCount ? this.globalAttCount : 0;
  }

  hideColumnInput() {
    this.isColumnEdit = false;
    this.editColumnIndex = null;
  }

  enableColumnEdit(index: number) {
    this.isColumnEdit = true;
    const pageOffset = this.showPagination ? (this.currentPage - 1) * this.pageSize : 0;
    this.editColumnIndex = pageOffset + index;
  }

  // Based on lthe increae / decrease % add style to the class
  setStyleClass(value: number): string {
    if (value > 0) return 'positive';
    if (value < 0) return 'negative';
    return 'neutral';
  }

  //#endregion


  updateGlobalHours(type: 'inc' | 'dec') {
    this.hasUnsavedChanges = true;
    if (this.editMode === 'Select') {
      if (!this.isAnySelected) {
        this.toaster.error("Please select atleast one employee.");
        this.globalAttCount = 0;
        return
      }
    }
    if (type === 'inc' && this.globalAttCount < 100) {
      this.globalAttCount++;
      this.updateEmpOtDetails(0);
    } else if (type === 'dec' && this.globalAttCount > -100) {
      this.globalAttCount--;
      this.updateEmpOtDetails(0);
    }
    this.renderPagination();
  }

  updateSeparateHours(type: 'inc' | 'dec', index: number) {
    this.hasUnsavedChanges = true;
    const row = this.paginatedSourceData[index];
    if (!row) return;

    const actualIndex = this.filteredSourceData.findIndex(
      (emp: any) => emp.id === row.id
    );

    if (actualIndex === -1) return;

    const emp = this.filteredSourceData[actualIndex];
    emp.count = emp.count ?? emp.otPercentage ?? 0;

    if (type === 'inc' && emp.count < 100) {
      emp.count++;
    } else if (type === 'dec' && emp.count > -100) {
      emp.count--;
    }

    this.filteredSourceData[actualIndex] =
      this.updateEmployeeAmt(emp, emp.count);

    this.getUpdatedPjtCount();
    this.renderPagination();
  }

  // updateSeparateHours(type: 'inc' | 'dec', index: number) {
  //   this.hasUnsavedChanges = true;

  //   // 1️⃣ Get row from paginated (visible) data
  //   const row = this.paginatedSourceData[index];
  //   if (!row || !row.isOtEligible) return;

  //   // 2️⃣ Find same employee in filteredSourceData using unique id
  //   const actualIndex = this.filteredSourceData.findIndex(
  //     (emp: any) => emp.id === row.id
  //   );

  //   if (actualIndex === -1) return;

  //   const emp = this.filteredSourceData[actualIndex];

  //   // 3️⃣ Safe initialization
  //   emp.count = emp.count ?? emp.otPercentage ?? 0;

  //   // 4️⃣ Increment / Decrement logic
  //   if (type === 'inc' && emp.count < 100) {
  //     emp.count++;
  //   }

  //   if (type === 'dec' && emp.count > -100) {
  //     emp.count--;
  //   }

  //   // 5️⃣ Update OT amount calculation
  //   this.filteredSourceData[actualIndex] =
  //     this.updateEmployeeAmt(emp, emp.count);

  //   // 6️⃣ Refresh totals, charts & pagination
  //   this.getUpdatedPjtCount();
  //   this.renderPagination();
  // }


  // saveValue(event: any, type: string, index: number) {
  //   this.hasUnsavedChanges = true;
  //   let inputValue: any = parseFloat(event.target.value || 0);
  //   const otEligibleData = this.filteredSourceData.filter(x => x.isOtEligible);
  //   if (this.editMode === 'Select') {
  //     if (!this.isAnySelected) {
  //       this.toaster.error("Please select atleast one employee.")
  //       return
  //     }
  //   }
  //   if (type == 'global') {
  //     if (this.globalAttCount > 100) {
  //       this.globalAttCount = 100;
  //       event.target.value = 100;
  //       return;
  //     }
  //     if (this.globalAttCount < -100) {
  //       this.globalAttCount = -100;
  //       event.target.value = -100;
  //       return;
  //     }
  //     this.globalAttCount = inputValue;
  //     this.updateEmpOtDetails(0);
  //   }
  //   else {
  //     const globalIndex = this.showPagination ? (this.currentPage - 1) * this.pageSize + index : index;
  //     if (otEligibleData[globalIndex].count > 100) {
  //       otEligibleData[globalIndex].count = 100;
  //       event.target.value = 100;
  //       return;
  //     }
  //     if (otEligibleData[globalIndex].count < -100) {
  //       otEligibleData[globalIndex].count = -100;
  //       event.target.value = -100;
  //       return;
  //     }
  //     otEligibleData[globalIndex].count = inputValue;
  //     this.updateEmpOtDetails(globalIndex, otEligibleData[this.tableIndex].id);
  //     this.renderPagination();
  //   }
  // }

  saveValue(event: any, type: string, index: number) {
    this.hasUnsavedChanges = true;

    let inputValue = Number(event.target.value || 0);

    // Clamp value
    if (inputValue > 100) inputValue = 100;
    if (inputValue < -100) inputValue = -100;
    event.target.value = inputValue;

    // 🔹 SELECT MODE VALIDATION
    if (this.editMode === 'Select' && !this.isAnySelected) {
      this.toaster.error('Please select atleast one employee.');
      return;
    }

    // 🔹 GLOBAL MODE (NO CHANGE IN LOGIC)
    if (type === 'global') {
      this.globalAttCount = inputValue;
      this.updateEmpOtDetails(0);
      return;
    }

    // =====================================================
    // 🔥 SEPARATE MODE (FIXED — NO INDEX BUG)
    // =====================================================

    // 1️⃣ Get visible row from pagination
    const row = this.paginatedSourceData[index];
    if (!row || !row.isOtEligible) return;

    // 2️⃣ Find SAME row in filteredSourceData using ID
    const actualIndex = this.filteredSourceData.findIndex(
      (emp: any) => emp.id === row.id
    );

    if (actualIndex === -1) return;

    // 3️⃣ Update count safely
    this.filteredSourceData[actualIndex].count = inputValue;

    // 4️⃣ Recalculate OT amount
    this.filteredSourceData[actualIndex] =
      this.updateEmployeeAmt(
        this.filteredSourceData[actualIndex],
        inputValue
      );

    // 5️⃣ Refresh UI
    this.getUpdatedPjtCount();
    this.renderPagination();
  }


  setColumnValue(event: any, index: number, initialAmount: any) {
    this.hasUnsavedChanges = true;
    const row = this.paginatedSourceData[index];
    if (!row) return;

    const tableIndex = this.filteredSourceData.findIndex(
      (emp: any) => emp.id === row.id
    );
    if (tableIndex === -1) return;

    const fullPercentAmt = this.updateOtAmount(initialAmount, 100); //maximum column value
    let rawValue = event.target.value.replace(/[^0-9.]/g, '');
    let enterValue = parseFloat(rawValue);

    // Handle invalid input, negative, or zero
    if (isNaN(enterValue) || enterValue <= 0) {
      enterValue = 0;
    }
    // Clamp to max allowed
    if (enterValue > fullPercentAmt) {
      enterValue = fullPercentAmt;
    }
    this.updateColVal(tableIndex, enterValue, initialAmount);
    event.target.value = enterValue.toString();
    // this.filteredSourceData[index] = this.updateColVal(this.filteredSourceData[index], enterValue, initialAmount)
    this.getUpdatedPjtCount()
  }

  updateColVal(index: any, enterVal: number, initialVal: number) {
    const row = this.filteredSourceData[index];
    if (!row) return;
    const baseAmount = row.baseOTAmount ?? row.totalOTAmount;
    row.totalOTApprovedAmount = enterVal;
    row.otPercentage = this.percentCalc(enterVal, initialVal);
    row.approvedOTCalcHours = this.updateOtCalc(this.updateOtAmount(baseAmount, row.otPercentage), row.basicSalary, row.otDayHours)
    row.count = row.otPercentage;
    row.isNewPercent = row.otPercentage;
    this.renderPagination()
  }



  updateEmpOtDetails(index: number, id?: any) {

    if (this.editMode === 'Global') {
      // this.filteredSourceData = this.filteredSourceData.map((empData: any) => {
      //   let percentCount: any = empData?.otPercentage ? (empData?.otPercentage + this.globalAttCount) : this.globalAttCount
      //   return this.updateEmployeeAmt(empData, this.globalAttCount);
      // })
      this.filteredSourceData = this.filteredSourceData.map((empData: any) => {
        const basePercent = empData?.basePercentage ?? empData?.otPercentage ?? 0;
        let percentCount: number = basePercent + this.globalAttCount;
        if (percentCount < -100) {
          percentCount = -100;
        } else if (percentCount > 100) {
          percentCount = 100;
        }
        return this.updateEmployeeAmt(
          { ...empData, basePercentage: basePercent },
          percentCount
        );
      });
      this.getUpdatedPjtCount()
    }
    else if (this.editMode == 'Separate') {

      console.log(this.filteredSourceData)
      const indexNumber = id != null
        ? this.filteredSourceData.findIndex((val: any) => val.id === id)
        : index;
      if (indexNumber === -1) return;
      const empData = this.filteredSourceData[indexNumber];
      const nextPercent = empData?.count ?? empData?.otPercentage ?? 0;
      this.filteredSourceData[indexNumber] = this.updateEmployeeAmt(empData, nextPercent);
    }
    else if (this.editMode == 'Select') {
      // this.filteredSourceData = this.filteredSourceData.map((empData: any) =>
      //   empData?.select
      //     ? this.updateEmployeeAmt(empData, this.globalAttCount)
      //     : empData
      // );
      this.filteredSourceData = this.filteredSourceData.map((empData: any) => {
        if (empData?.select) {
          const basePercent = empData?.basePercentage ?? empData?.otPercentage ?? 0;
          let percentCount = basePercent + this.globalAttCount;
          if (percentCount < -100) {
            percentCount = -100;
          } else if (percentCount > 100) {
            percentCount = 100;
          }
          return this.updateEmployeeAmt(
            { ...empData, basePercentage: basePercent },
            percentCount
          );
        }
        return empData;
      });
    }
    this.getUpdatedPjtCount()
    this.renderPagination();
  }

  //#region Increase / decrease amount, ot hrs
  updateEmployeeAmt(rowData: any, percent: number) {
    const baseAmount = rowData.baseOTAmount ?? rowData.totalOTAmount; // keep base amount safe
    percent = rowData.isOtEligible ? percent : 0;
    return {
      ...rowData,
      otPercentage: percent,
      isNewPercent: percent,
      baseOTAmount: baseAmount, // store original value
      totalOTApprovedAmount: this.updateOtAmount(baseAmount, percent),
      approvedOTCalcHours: this.updateOtCalc(this.updateOtAmount(baseAmount, percent), rowData.basicSalary, rowData.otDayHours)
    };
  }

  //update the ot approval details
  updateOtDetails() {
    let payload: any[] = [];

    if (this.editMode === 'Global') {
      console.log('filtered', this.filteredSourceData);
      this.filteredSourceData.forEach((empData: any) => {
        payload.push({
          id: empData?.id,
          requestId: empData?.requestId ?? '',
          otPercentage: empData.otPercentage,
          totalOTApprovedAmount: empData?.totalOTApprovedAmount ?? 0,
          otApprovalDone: true,
          otApprovedHours: empData?.approvedOTCalcHours ?? empData?.otApprovedHours ?? 0,
          isFinalize: false
        });
      });
    }
    else if (this.editMode === 'Select') {
      this.filteredSourceData.forEach((empData: any) => {
        if (empData.select) {
          payload.push({
            id: empData?.id,
            requestId: empData?.requestId ?? '',
            otPercentage: empData.otPercentage,
            totalOTApprovedAmount: empData?.totalOTApprovedAmount ?? 0,
            otApprovalDone: true,
            otApprovedHours: empData?.approvedOTCalcHours ?? empData?.otApprovedHours ?? 0,
            isFinalize: false
          });
        }
      });
    }
    else if (this.editMode === 'Separate') {
      this.filteredSourceData.forEach((empData: any) => {
        console.log(empData.isNewPercent)
        if (empData.isNewPercent == 0 || empData.isNewPercent) {
          payload.push({
            id: empData?.id,
            requestId: empData?.requestId ?? '',
            otPercentage: empData.otPercentage,
            totalOTApprovedAmount: empData?.totalOTApprovedAmount ?? 0,
            otApprovalDone: true,
            otApprovedHours: empData?.approvedOTCalcHours ?? empData?.otApprovedHours ?? 0,
            isFinalize: false
          });
        }
      });
    }
    console.log('dkdwasd',payload)
    this.commonService.updateEmployeeQuickPayDetails(Apiendpoint.UpdateEmployeeQuickPayDetails, payload).subscribe({
      next: (res: any) => {
        if (this.editMode == 'Separate') {
          this.tableHeaders.pop();
        }
        this.editMode = '';
        this.globalAttCount = 0;
        this.currentPage = 1;
        this.resetCount();
        this.hasUnsavedChanges = false;
        this.toaster.success('OT details updated successfully');
        this.cancelDialog()
        this.fetchTimeSheet();

      },
      error: (err: any) => {
        this.toaster.error('Failed to update OT details');
      }
    });
  }
  isFinalize(type: 'overall' | 'update' | 'reset' | 'overallRegular') {
    this.hideColumnInput();
    this.isShowDialog = true;
    const config = {
      overall: {
        isUpdateOverAll: true,
        actionType: 'overall',
        title: 'Finalize OT Hours?',
        body: `Are you sure you want to finalize the overtime hours for this period?
         Once finalized, no further edits or changes will be allowed.`
      },
      update: {
        isUpdateOverAll: false,
        actionType: 'update',
        title: 'Update OT Hours?',
        body: `Are you sure you want to update the OT hours record?
         These hours are not finalized yet.
         Once you have made all necessary changes, please finalize the OT hours
         to ensure the records are saved permanently.
         If you do not finalize, your updates may be lost or overwritten later.`
      },
      reset: {
        isUpdateOverAll: false,
        actionType: 'reset',
        title: 'Reset OT Hours?',
        body: `Are you sure you want to reset the OT hours data for this period?
         This action will clear all OT hour records for the selected period
         and cannot be undone. Please confirm before proceeding.`
      },
      overallRegular: {
        isUpdateOverAll: false,
        actionType: 'overallRegular',
        title: 'Finalize Regular Hours?',
        body: `Are you sure you want to finalize the regular working hours for this period?
         Once finalized, the records will be locked and further edits will not be allowed.
         Please confirm before proceeding.`
      }
    };

    const { isUpdateOverAll, actionType, title, body } = config[type];
    this.isUpdateOverAll = isUpdateOverAll;
    this.actionType = actionType;
    this.dialogTitle = title;
    this.dialogBody = body;
  }


  cancelDialog() {
    this.isShowDialog = false;
    this.dialogBody = "";
    this.dialogTitle = "";
  }

  confirmDialog() {
    // this.isUpdateOverAll ? this.finalizeAttendance() : this.updateOtDetails()
    switch (this.actionType) {
      case 'overall':
        // this.finalizeAttendance();
        if (this.currentTab === 'regular') {
          this.updateRegularHrs();
        } else {
          this.finalizeAllProject();
        }
        break;

      case 'update':
        this.updateOtDetails();
        break;

      case 'reset':
        this.resetEmpOtDetails();
        break;

      case 'overallRegular':
        this.updateRegularHrs();
        break;
    }
  }

  //finalize the ot details and update to hrms db
  finalizeAttendance() {
    let payload: any[] = [];
    this.filteredSourceData.forEach((empData: any) => {
      payload.push({
        id: Number(empData?.id),
        requestId: empData?.requestId ?? '',
        otPercentage: empData.otPercentage || 0,
        totalOTApprovedAmount: empData?.totalOTApprovedAmount ?? 0,
        otApprovalDone: true,
        otApprovedHours: empData?.approvedOTCalcHours ?? empData?.otApprovedHours ?? 0,
        isFinalize: true
      })
    });
    console.log(payload, payload.length)
    this.commonService.postEmployeeQuickPayDetailsToHRMS(Apiendpoint.PostEmployeeQuickPayDetailsToHRMS, payload).subscribe({
      next: (res: any) => {
        this.hasUnsavedChanges = false;
        this.cancelDialog()
        this.fetchTimeSheet()
        this.toaster.success('OT hours finalized successfully.');
      },
      error: (err: any) => {
        this.cancelDialog()
        this.toaster.error("Unable to finalize OT hours", err)
      }
    })
  }

  //reset timesheet changes
  resetEmpOtDetails() {
    // const params: any = { projectId: this.selectedProject, month: this.selectedMonth, year: this.selectedYear }; //Needs to revert if needs
    const params: any = { projectId: this.selectedProject, month: this.costByMonth, year: this.costByYear };
    this.commonService.resetOtChanges(Apiendpoint.resetOtDeails, params).subscribe({
      next: (data: any) => {
        this.hasUnsavedChanges = false;
        this.fetchTimeSheet();
        this.cancelDialog();
        this.toaster.success('Changes reset successfully.')
      },
      error: (err: any) => {
        this.toaster.error('Error: Unable to reset changes.')
      }
    })
  }
  //#endregion


  //#region new calculation

  // Round OT hours to nearest 0.5
  otCalc(otTime: number) {
    const otHrs = otTime / 2 + otTime;
    return Number(otHrs.toFixed(2));
  }

  // OT amount
  otAmount(finalOtTime: number, basicPay: number, workingHrs: number) {
    if (!finalOtTime || !basicPay || !workingHrs) return 0;
    const amount = (finalOtTime * basicPay) / workingHrs;
    return Number.isFinite(amount) ? Number(amount.toFixed(2)) : 0;
  }

  // Increase/Decrease OT amount by %
  updateOtAmount(finalOtAmt: number, percent: number) {
    if (!finalOtAmt) return 0;
    const otAmount = finalOtAmt * (1 + (percent ?? 0) / 100);
    return Number.isFinite(otAmount) ? Number(otAmount.toFixed(2)) : 0;
  }

  // Recalculate hours from OT amount
  updateOtCalc(finalOtAmt: number, basicPay: number, workingHrs: number) {
    if (!finalOtAmt || !basicPay || !workingHrs) return 0;
    const otCalc = finalOtAmt / (basicPay / workingHrs);
    return Number.isFinite(otCalc) ? Number(otCalc.toFixed(2)) : 0;
  }

  //percentage calucution
  percentCalc(enterVal: number, initialVal: number) {
    const finalVal: number = ((enterVal - initialVal) / initialVal) * 100;
    return Math.round(finalVal);
  }

  //#endregion

  //#region table select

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
      this.updateEmpOtDetails(0);
    }
    this.renderPagination();
  }


  selectEmployee(event: any, index: any, id: any) {
    if (!this.isAnySelected) {
      this.globalSelect = false;
    }
    const currentIndex: number = this.showPagination ? (this.currentPage - 1) * this.pageSize + index : index;
    const indexNumber = this.filteredSourceData.findIndex((val: any) => val.id === id)
    this.filteredSourceData[indexNumber].select = event.target.checked;
    if (!event.target.checked) {
      this.filteredSourceData[indexNumber] = {
        ...structuredClone(this.actualSourceData[indexNumber]),
        select: false
      }
      this.renderPagination();
      return;
    }
    this.updateEmpOtDetails(0)
  }

  //#region 

  //#region Sorting

  sortData(column: string) {
    if (this.isFiltering) return;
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

  //#region Search employeee



  searchEmployee() {
    const searchTerm = this.searchQuery?.toLowerCase() || '';
    if (searchTerm) {
      this.currentPage = 1;
      const sourceData = this.actualSourceData;

      this.filteredSourceData = sourceData.filter((employee: any) => {
        if (this.currentTab === 'regular') {
          return (
            employee.id?.toString().toLowerCase().includes(searchTerm) ||
            employee.empID?.toString().toLowerCase().includes(searchTerm) ||
            employee.employeeName?.toString().toLowerCase().includes(searchTerm) ||
            employee.workLocationCode?.toString().toLowerCase().includes(searchTerm) ||
            employee.worklocation?.toString().toLowerCase().includes(searchTerm) ||
            employee.position?.toString().toLowerCase().includes(searchTerm) ||
            employee.actualPosition?.toString().toLowerCase().includes(searchTerm) ||
            employee.basicSalary?.toString().toLowerCase().includes(searchTerm) ||
            employee.totalWorkingHrs?.toString().toLowerCase().includes(searchTerm) ||
            employee.actualWorkingHrs?.toString().toLowerCase().includes(searchTerm) ||
            employee.weekOffHrs?.toString().toLowerCase().includes(searchTerm) ||
            employee.holidayHrs?.toString().toLowerCase().includes(searchTerm)
          );
        }

        return (
          employee.id?.toString().toLowerCase().includes(searchTerm) ||
          employee.empID?.toString().toLowerCase().includes(searchTerm) ||
          employee.employeeName?.toString().toLowerCase().includes(searchTerm) ||
          employee.workLocationCode?.toString().toLowerCase().includes(searchTerm) ||
          employee.worklocation?.toString().toLowerCase().includes(searchTerm) ||
          employee.position?.toString().toLowerCase().includes(searchTerm) ||
          employee.actualPosition?.toString().toLowerCase().includes(searchTerm) ||
          employee.basicSalary?.toString().toLowerCase().includes(searchTerm) ||
          employee.actualOtHrs?.toString().toLowerCase().includes(searchTerm) ||
          employee.totalOtHrs?.toString().toLowerCase().includes(searchTerm) ||
          employee.otCalculatedHrs?.toString().toLowerCase().includes(searchTerm) ||
          employee.totalOTAmount?.toString().toLowerCase().includes(searchTerm) ||
          employee.approvedOTCalcHours?.toString().toLowerCase().includes(searchTerm) ||
          employee.totalOTApprovedAmount?.toString().toLowerCase().includes(searchTerm) ||
          (employee.otApprovalDone ? "OT Amt Changed" : 'OT Amt Unchanged')?.toString().toLowerCase().includes(searchTerm)
        );
      });
    } else {
      this.filteredSourceData = [...this.actualSourceData];
    }
    this.renderPagination();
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
    const sourceData = this.filteredSourceData;
    // Apply pagination logic
    if (this.showPagination) {
      const pageSize = this.pageSize;
      const start = (this.currentPage - 1) * pageSize;
      const end = start + pageSize;
      this.paginatedSourceData = sourceData.slice(start, end);
    } else {
      this.paginatedSourceData = sourceData;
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
    const totalCount: any = this.currentTab === 'regular' ? this.regularCount : this.otCount;
    return Math.ceil(totalCount.length / this.pageSize);
  }

  trackByFn(index: number, item: any): any {
    return item.id ?? index;
  }

  //#endregion

  //#region charts

  initChart() {
    this.otHoursChart = {
      series: [this.otHrsChartData.totalOtHrs || 0, this.otHrsChartData.workedOtHrs || 0],
      chart: {
        height: 300,
        type: "pie"
      },
      labels: ["Approved OT Hours", "Actual OT Hours"],
      plotOptions: {
        pie: {
          donut: {
            size: '70%',
          }
        }
      },
      colors: ['#3B82F6', '#22C55E'],
      legend: {
        position: 'bottom',
        horizontalAlign: 'center',
        fontSize: '13px',
        fontWeight: '600',
        formatter: (seriesName: string, opts: any) => {
          const value = opts.w.globals.series[opts.seriesIndex];
          return `${seriesName} - ${value} HRS`;
        }
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: '100%',
            },
            legend: {
              position: 'bottom',
              horizontalAlign: 'center',
              fontSize: '13px',

            }
          }
        }
      ]
    };
    console.log(this.initialAmount)
    this.otAmountChart = {
      series: [this.otAmtChartData.actualOtAmt || 0, this.initialAmount || 0],
      chart: {
        height: 300,
        type: "pie"
      },
      labels: ["Actual OT Amt", "Approved OT Amt"],
      plotOptions: {
        pie: {
          donut: {
            size: '80%',
          }
        }
      },
      colors: ['#3B82F6', '#22C55E'],
      legend: {
        position: 'bottom',
        horizontalAlign: 'center',
        fontSize: '12px',
        fontWeight: '600',
        formatter: (seriesName: string, opts: any) => {
          const toNumber = (v: any) => {
            if (Array.isArray(v)) return v.reduce((s: number, n: any) => s + Number(n || 0), 0);
            return Number(v || 0);
          };
          const seriesValues = opts.w.globals.series;
          const idx = opts.seriesIndex;
          const current = toNumber(seriesValues[idx]);
          const base = toNumber(seriesValues[0]);
          if (idx === 0) return `${seriesName}: SAR ${current.toFixed(2)}`
          if (idx === 1) {
            if (base === 0) return `${seriesName}: SAR ${current.toFixed(2)} (N/A)`;
            let pct = ((current - base) / base) * 100;
            pct = Math.max(-100, Math.min(100, pct));
            const sign = pct > 0 ? '+' : '';
            return `${seriesName}: SAR ${current.toFixed(2)} (${sign}${pct.toFixed(2)}%)`;
          }

          return `${seriesName}: ${current.toFixed(2)}`;
        }
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: '100%',
            },
            legend: {
              position: 'bottom',
              horizontalAlign: 'center',
              fontSize: '13px',
            }
          }
        }
      ]
    };
  }

  updateAmtChart() {
    this.updateOtAmountChart = {
      series: [
        this.otAmtChartData.actualOtAmt || 0,
        this.otAmtChartData.updatedApprovedOtAmt || 0
      ],
      chart: {
        height: 300,
        type: "pie"
      },
      labels: ["Actual OT Amt", "Approved OT Amt"],
      plotOptions: {
        pie: {
          donut: {
            size: '80%',
          }
        }
      },
      colors: ['#3B82F6', '#22C55E'],
      legend: {
        position: 'bottom',
        horizontalAlign: 'center',
        fontSize: '12px',
        fontWeight: '600',
        formatter: (seriesName: string, opts: any) => {
          const toNumber = (v: any) => {
            if (Array.isArray(v)) return v.reduce((s: number, n: any) => s + Number(n || 0), 0);
            return Number(v || 0);
          };
          const seriesValues = opts.w.globals.series;
          const idx = opts.seriesIndex;
          const current = toNumber(seriesValues[idx]);
          const base = toNumber(seriesValues[0]);
          if (idx === 0) return `${seriesName}: SAR ${current.toFixed(2)}`
          if (idx === 1) {
            if (base === 0) return `${seriesName}: ${current.toFixed(2)} (N/A)`;
            let pct = ((current - base) / base) * 100;
            pct = Math.max(-100, Math.min(100, pct));
            const sign = pct > 0 ? '+' : '';
            return `${seriesName}: SAR ${current.toFixed(2)} (${sign}${pct.toFixed(2)}%)`;
          }

          return `${seriesName}: ${current.toFixed(2)}`;
        }
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: '100%',
            },
            legend: {
              position: 'bottom',
              horizontalAlign: 'center',
              fontSize: '13px',
            }
          }
        }
      ]
    };
  }


  //#endregion

  get isAnySelected() {
    return this.filteredSourceData.some((empData: any) => empData.select)
  }

  getCleanPosition(position: string): string {
    if (position.includes(" - ")) {
      const parts = position.split(" - ");
      return parts[parts.length - 1].trim(); // last part will always be job title
    }
    return position.trim();
  }



  //#region Regular hours changes

  tabChange(tabName: string) {
    this.currentTab = tabName;
    this.currentPage = 1;
    this.isFiltering = false;
    this.isShowFilter = false;
    this.filters = {}
    this.fetchTimeSheet()
    this.renderPagination();
    this.getOverallAmount();

  }

  updateRegularHrs() {
    const payload: any[] = [];
    this.filteredSourceData.forEach((empData: any) => {
      payload.push({
        id: Number(empData?.id),
        requestId: empData?.requestId ?? '',
        otPercentage: empData.otPercentage || 0,
        totalOTApprovedAmount: empData?.totalOTApprovedAmount ?? 0,
        otApprovalDone: true,
        otApprovedHours: empData?.approvedOTCalcHours ?? empData?.otApprovedHours ?? 0,
        isFinalize: true
      });
    });

    this.commonService.postEmployeeQuickPayDetailsToHRMS(Apiendpoint.PostEmployeeQuickPayDetailsToHRMS, payload).subscribe({
      next: (res: any) => {
        this.cancelDialog()
        this.fetchTimeSheet();
        this.toaster.success('Regular hours finalized successfully.');
      },
      error: (err: any) => {
        this.cancelDialog()
        this.toaster.error("Unable to finalize regular hours.", err)
      }
    })
  }


  //#endregion

  canDeactivate(): boolean {
    if (this.hasUnsavedChanges) {
      return confirm('You have unsaved changes. Do you really want to leave?');
    }
    return true;
  }


  //#region New enhancement


  //individual table search
  toggleSearch() {
    this.isShowFilter = !this.isShowFilter
  }

  // applyFilter() {
  //   this.currentPage = 1;
  //   const filterHeaders = this.currentTab === 'regular' ? 'tableHeaders2' : 'tableHeaders';
  //   const filterMethod = this.currentTab === 'regular' ? 'getRowValue' : 'getRowValue2'

  //   this.filteredSourceData = this.actualSourceData.filter(activity => {
  //     if (activity.isOtEligible) {
  //       return (this as any)[filterHeaders].every((header: any) => {
  //         const filterValue =
  //       (this.filters[header] || '').toString().toLowerCase().trim();
  //         const activityValue = (this as any)[filterMethod](activity, header)?.toString().toLowerCase() || '';

  //         return activityValue.includes(filterValue);
  //       });
  //     }
  //   });
  //   this.renderPagination();
  // }

  applyFilter() {
    this.currentPage = 1;

    const filterHeaders = this.currentTab === 'regular'
      ? this.tableHeaders2
      : this.tableHeaders;

    const filterMethod = this.currentTab === 'regular'
      ? this.getRowValue
      : this.getRowValue2;

    // Check if ALL filters are empty → return full data
    const hasAnyFilter = filterHeaders.some(header => {
      const value = (this.filters[header] || '').toString().trim();
      return value !== '';
    });

    if (!hasAnyFilter) {
      // No filters → return all data
      this.filteredSourceData = [...this.actualSourceData];
      this.renderPagination();
      return;
    }

    // Apply filtering only when filter has values
    this.filteredSourceData = this.actualSourceData.filter(activity => {
      return filterHeaders.every(header => {
        const filterValue =
          (this.filters[header] || '').toString().toLowerCase().trim();

        if (!filterValue) return true; // empty filter → ignore

        const activityValue =
          (filterMethod.call(this, activity, header) || '')
            .toString()
            .toLowerCase();

        return activityValue.includes(filterValue);
      });
    });

    this.renderPagination();
  }



  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'Emp Id': return row.empID;
      case 'Emp Name': return row.employeeName;
      case 'Project No': return row.workLocationCode;
      case 'Project Name': return row.worklocation;
      case 'Position': return row.position;
      case 'Basic Pay': return row.basicSalary;
      case 'Approved Regular Hrs': return row.totalWorkingHrs;
      case 'Regular Hrs': return row.actualWorkingHrs;
      default: return '';
    }
  }

  getRowValue2(row: any, header: string): any {
    switch (header) {
      case 'Emp Id': return row.empID;
      case 'Emp Name': return row.employeeName;
      case 'Project No': return row.workLocationCode;
      case 'Project Name': return row.worklocation;
      case 'Position': return row.position;
      case 'Basic Pay': return row.basicSalary;
      case 'Approved OT Hrs': return row.totalOtHrs;
      case 'OT Hrs': return row.actualOtHrs;
      case 'Cal OT Hrs': return row.otCalculatedHrs;
      case 'Total OT Amt': return row.totalOTAmount;
      case 'Approved Calc OT Hrs': return row.approvedOTCalcHours;
      case 'Approved OT Amt': return row.totalOTApprovedAmount;
      case 'Status': return row.otApprovalDone ? 'OT Amt Changed' : 'OT Amt Unchanged';
      default: return '';
    }
  }

  //#endregion

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get regularCount() {
    return this.filteredSourceData;
  }

  get otCount() {
    return this.filteredSourceData;
  }

  //get overall ot  / regular amount
  getOverallAmount() {
    const params: any = { projectId: '', month: this.costByMonth, year: this.costByYear };
    const api = Apiendpoint.GetQuickPayDetails;

    this.commonService.getOverallAmount(api, params).subscribe((res: any) => {
      if (!res) return;

      const details = res?.details ?? res?.body?.details ?? res;
      if (!Array.isArray(details)) {
        this.projectListForBar = [];
        this.prepareProjectData();
        return;
      }

      this.projectListForBar = details.map((val: any) => ({
        ...val,
        projectId: val.projectId ?? val.requestId ?? val.empId ?? val.id,
        projectName: val.projectName ?? val.name ?? val.actualJobWorkPostion ?? val.position,
        amount: this.currentTab === 'ot'
          ? (val.totalOTApprovedAmount ?? val.otApprovedHours ?? val.totalOTAmount ?? 0)
          : (val.totalWorkingHrs ?? val.actualWorkingHrs ?? 0),
        isManagerOTStatus: val.isManagerOTStatus ?? true,
        isManagerRegularAmount: val.isManagerRegularAmount ?? true
      }));

      this.prepareProjectData();
    });
  }

  prepareProjectData() {

    const filteredList = this.projectListForBar.filter((val: any) => {
      if (this.currentTab === 'ot') {
        return val.isManagerOTStatus === true;
      }

      if (this.currentTab === 'regular') {
        return val.isManagerRegularAmount === true;
      }

      return false;
    });

    this.totalCost = filteredList.reduce(
      (sum, item) => sum + (item.amount || 0),
      0
    );

    this.projectData = filteredList.map((p, i) => ({
      ...p,
      percentage: this.totalCost > 0
        ? (p.amount / this.totalCost) * 100
        : 0,
      color: this.getDynamicColor(i)
    }));

    // this.totalCost = this.projectListForBar.reduce((s, p) => s + p.amount, 0);

    // this.projectData = this.projectListForBar.map((p, i) => ({
    //   ...p,
    //   percentage: (p.amount / this.totalCost) * 100,
    //   color: this.getDynamicColor(i)
    // }));
  }

  getDynamicColor(index: number): string {
    const hue = (index * 137.508) % 360;
    return `hsl(${hue}, 75%, 55%)`;
  }

  showTooltip(event: MouseEvent, project: any) {
    const viewport = document.querySelector('.repeater-viewport')!;
    const rect = viewport.getBoundingClientRect();

    this.tooltip = {
      visible: true,
      data: project,
      x: event.clientX - rect.left + 15,
      y: event.clientY - rect.top + 15
    };
  }

  moveTooltip(event: MouseEvent) {
    this.tooltip.x = event.clientX + 15;
    this.tooltip.y = event.clientY + 15;
  }

  hideTooltip() {
    this.tooltip.visible = false;
  }



  //finalize all project for pd
  finalizeAllProject() {
    let payload: any[] = [];
    this.filteredSourceData.forEach((empData: any) => {
      payload.push({
        id: Number(empData?.id),
        requestId: empData?.requestId ?? '',
        otPercentage: empData.otPercentage || 0,
        totalOTApprovedAmount: empData?.totalOTApprovedAmount ?? 0,
        otApprovalDone: true,
        otApprovedHours: empData?.approvedOTCalcHours ?? empData?.otApprovedHours ?? 0,
        isFinalize: true
      })
    });
    this.commonService
      .postEmployeeQuickPayDetailsToHRMS(Apiendpoint.PostEmployeeQuickPayDetailsToHRMS, payload)
      .subscribe({
        next: (res: any) => {
          console.log(res);
          if (res) {
            this.cancelDialog();
            this.fetchTimeSheet();
            this.toaster.success('All projects finalized successfully.');
          }


        },
        error: (err: any) => {
          console.error(err);
          this.toaster.error('Failed to finalize projects. Please try again.');
        }
      });
  }

  loadPjtDatabyClick(projectId: any) {
    this.selectedProject = projectId;
    this.swtichPjt()
  }



}


// {
//     "id": 457,
//     "otPercentage": 0,
//     "totalOTApprovedAmount": 0,
//     "otApprovalDone": true,
//     "otApprovedHours": 0
// }
