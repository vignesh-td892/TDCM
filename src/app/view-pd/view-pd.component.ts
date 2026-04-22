import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonService } from '../services/common.service';
import { Subject, takeUntil } from 'rxjs';
import { NgbTooltip } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-view-pd',
  standalone: true,
  imports: [CommonModule, FormsModule, NgbTooltip],
  templateUrl: './view-pd.component.html',
  styleUrl: './view-pd.component.scss'
})
export class ViewPdComponent {

  yearCollection: number[] = [];
  filterMonthCollection: any[] = [];
  projectData: any[] = [];
  showProjectSummaryTable = true;   // small table
  showEmployeeTable = false;

  costByMonth: number | string = '';
  costByYear: number | string = '';
  private destroy$ = new Subject<void>();

  totalCost: number = 0;
  selectedProject: any = '';
  projectList: any[] = [];
  tableData: any[] = [];
  empData: any[] = [];
  first15Colors = [
    '#FF5733', // 1 - Orange Red
    '#33B5FF', // 2 - Sky Blue
    '#28C76F', // 3 - Green
    '#9C27B0', // 4 - Purple
    '#FFC107', // 5 - Amber
    '#FF33A8', // 6 - Pink
    '#00BCD4', // 7 - Cyan
    '#8D6E63', // 8 - Brown
    '#4CAF50', // 9 - Leaf Green
    '#3F51B5', // 10 - Indigo
    '#E91E63', // 11 - Rose
    '#03A9F4', // 12 - Light Blue
    '#FF9800', // 13 - Deep Orange
    '#673AB7', // 14 - Deep Purple
    '#009688'  // 15 - Teal
  ];

  selectedMode: string = 'regular';
  currentPjtName: string = ''



  constructor(private commonService: CommonService) { }

  ngOnInit(): void {
    // this.getDropdown();
    this.getAllYears()
    this.getAllPjt(); // load year + month → then auto call getProgressReport
  }

  //get all years for previous payroll
  getAllYears() {
    this.commonService.getAllYears(Apiendpoint.getYearForViewTimesheet).subscribe((res: any) => {
      this.yearCollection = res.body.length ? res.body.map((val: any) => val.payorlYear) : []
    })
  }

  getAllmonth() {
    this.filterMonthCollection = []
    this.costByMonth = ''
    this.commonService.getAllMonthByYear(Apiendpoint.getMonthForViewTimesheet, this.costByYear).subscribe((res: any) => {
      console.log(res)
      this.filterMonthCollection = res.body.length ? res.body.map((val: any) => {
        let monthObj = { monthName: val.monthName, monthCode: val.payrollMonth };
        return monthObj
      }) : []
    });
    this.getProgressReport()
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
        this.getProgressReport();
      });
  }

  // 🔽 ON EACH DROPDOWN CHANGE
  onFilterChange() {
    this.getProgressReport();
  }


  // 🔽 PROGRESS BAR + CHART + TABLE API
  getProgressReport() {
    if (!(this.costByMonth && this.costByYear)) return
    this.showEmployeeTable = false;
    this.showProjectSummaryTable = true;

    const params = {
      month: this.costByMonth,
      year: this.costByYear
    };

    console.log("Calling API With:", params);

    this.commonService
      .getConsolidatedReport(Apiendpoint.Td_HrmsGetConsolidatedPayrolldetails, params)
      .subscribe((res) => {



        this.tableData = (res.body || []).filter(
          (item: any) => item.workLocation
        );
        const amountKeyValue: any = this.selectedMode === 'regular' ? 'totalNetAmount' : 'otAmount'
        // Total Amount
        this.totalCost = this.tableData.reduce(
          (sum: number, item: any) => sum + (item[amountKeyValue] || 0),
          0
        );

        this.handleModeChange()
        // if (!this.totalCost) {
        //   this.projectData = [];
        //   return;
        // }



        console.log("Final Project Data:", this.projectData);

      });
  }


  getDynamicColor(index: number): string {
    // First 10 → fixed colors
    if (index < this.first15Colors.length) {
      return this.first15Colors[index];
    }

    // Remaining → dynamic HSL generator
    const dynamicIndex = index - this.first15Colors.length;
    const hue = (dynamicIndex * 137.508) % 360; // golden angle
    return `hsl(${hue}, 70%, 50%)`;
  }

  onProjectChange(code: any, workLocation: string) {
    debugger;
    // if (!this.selectedProject || !this.costByMonth || !this.costByYear) return;
    this.currentPjtName = workLocation
    const params = {
      month: this.costByMonth,
      year: this.costByYear,
      projectNo: code
    };

    this.commonService
      .getConsolidatedReportProjectWise(Apiendpoint.Td_HrmsGetProjectWisePayrolldetails, params)
      .subscribe((res: any) => {
        this.empData = res.body || [];
      });
    this.showEmployeeTable = true;
    this.showProjectSummaryTable = false;
  }

  resetTables() {
    this.showEmployeeTable = false;
    this.showProjectSummaryTable = true;
  }

  getAllPjt() {
    this.commonService.getAllProject({}, Apiendpoint.getAllProjects);
    this.commonService.allProject$
      .pipe(takeUntil(this.destroy$))
      .subscribe((pjtData: any[]) => {
        this.projectList = pjtData;
      });
  }


  onModeToggle(event: any) {
    const isChecked = event.target.checked;
    this.selectedMode = isChecked ? 'ot' : 'regular';
    this.handleModeChange()
  }

  handleModeChange() {
    // Build Final Project Data
    const amountKeyValue: any = this.selectedMode === 'regular' ? 'totalNetAmount' : 'otAmount'
    this.totalCost = this.tableData.reduce(
      (sum: number, item: any) => sum + (item[amountKeyValue] || 0),
      0
    );
    this.projectData = this.tableData.map((item: any, index: number) => {
      const amount = Number(item[amountKeyValue]) || 0;
      const color = this.getDynamicColor(index);
      this.tableData[index].color = color;
      return {
        projectId: item.worklocationCode,
        projectName: item.workLocation,
        amount,
        percentage: this.totalCost ? (amount / this.totalCost) * 100 : 0,
        color
      };
    });
    console.log(this.projectData)
  }

  findIsNAN(number: any) {
    return isNaN(number)
  }
}
