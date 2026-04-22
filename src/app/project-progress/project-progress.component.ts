import { CommonModule, DatePipe, NgClass, NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { state } from '@angular/animations';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonService } from '../services/common.service';

@Component({
  selector: 'app-project-progress',
  standalone: true,
  imports: [CommonModule, NgFor, NgIf, DatePipe, NgClass],
  templateUrl: './project-progress.component.html',
  styleUrl: './project-progress.component.scss'
})
export class ProjectProgressComponent implements OnInit {

  tableHeaders = [
    { label: 'S.No.', rowspan: 2 },
    { label: 'Project No', rowspan: 2 },
    { label: 'Project Description', rowspan: 2 },
    { label: 'Project Start Date', rowspan: 2 },
    { label: 'Project End Date', rowspan: 2 },
    { label: 'Duration', rowspan: 2 },
    { label: 'Lapsed Duration', rowspan: 2 },
    { label: 'Schedule % as on date', rowspan: 2 },
    { label: 'Performance %', rowspan: 2 },
    { label: 'Variance %', rowspan: 2 },
    {
      label: 'Project Employee Count',
      colspan: 3,
      subHeaders: ['Direct', 'Indirect', 'Total']
    },
    // { label: 'Manpower', rowspan: 2 },
    { label: 'Material', rowspan: 2 },
    { label: 'Equipment', rowspan: 2 },
    { label: 'MIR Count', rowspan: 2 },
    { label: 'FIR Count', rowspan: 2 },
    { label: 'Earned Value %', rowspan: 2 },
    { label: 'Billed Value %', rowspan: 2 },
  ];

  columnWidths = [];
  columnWrapIndex: number[] = [];
  // columnWidths = [50, 80, 130, 50, 50, 80, 85, 85, 150, 30];
  // columnWrapIndex: number[] = [3, 4, 11];

  projectInformation: any[] = [

  ];

  constructor(private commonService: CommonService, private router: Router, private datePipe: DatePipe) { }

  ngOnInit(): void {
    this.getAllProjectInfo();
  }


  //get overall project information for summary report
  getAllProjectInfo() {
    this.commonService.getAllDetail({}, Apiendpoint.DPRGetProjectProgressStatus).subscribe((res: any) => {
      this.projectInformation = res.body.map((val: any) => {
        val.earnedPercentage = this.calculatePercentage(val.totalDprQuantifiedCost, val.contractValue);
        val.billedPercentage = this.calculatePercentage(val.totalIpcQuantifiedCost, val.contractValue);
        return val;
      }) || [];
    });
  }

  //set class based on the variance(positive or negative or neutral)
  setStyleClass(variance: any) {
    let className: string = ''
    if (variance > 0) {
      className = 'variance-positive'
    } else if (variance < 0) {
      className = 'variance-negative'
    } else {
      className = 'variance-neutral '
    };
    return className;
  }

  //navigate respective tabs
  nagativePages(rowData: any, page: string, optionType?: string): void {
    const routeConfig: Record<string, { path: string; extraState?: any }> = {
      projectInfo: { path: '/projectDetails', extraState: { showBtn: true } },
      dprStatus: { path: '/dprstatus', extraState: { showBtn: true } },
      employee: { path: '/emplist', extraState: { empType: optionType, showBtn: true } },
      material: { path: '/material', extraState: { showBtn: true } },
      equipment: { path: '/assetmanagement', extraState: { showBtn: true } },
    };

    const config = routeConfig[page];
    if (!config) return;

    this.router.navigate([config.path], {
      state: {
        projectNo: rowData.projectnumber,
        ...(config.extraState || {})
      }
    });
  }

  navigateTo(projectId: string, state: string, schedule?: any, performance?: any) {
    console.log('dpd', projectId)
    this.router.navigate(
      ['/pd-se'],
      { queryParams: { state: state, id: projectId }, state: { schedule: schedule, performance: performance } },
    );
  }



  //cummulative counts of project infos

  get cumulativeCount() {
    return this.projectInformation.reduce((acc, curr) => {
      acc.schedule += curr.schedulePerformance;
      acc.performance += curr.performance;
      acc.variance += (curr.variance < 0) ? curr.variance : 0;
      acc.direct += curr.directEmployeeCount;
      acc.inDirect += curr.indirectEmployeeCount;
      acc.total += curr.totalemployeeCount;
      return acc;
    }, { schedule: 0, performance: 0, variance: 0, direct: 0, inDirect: 0, total: 0 })
  }

  // Convert to display-friendly list
  get cumulativeList() {
    const c = this.cumulativeCount;
    return [
      { label: 'Overall Schedule', key: 'schedule', value: this.convertPercentage(c.schedule), icon: 'bi bi-calendar-check', isPercentage: true },
      { label: 'Overall Performance', key: 'performance', value: this.convertPercentage(c.performance), icon: 'bi bi-speedometer2', isPercentage: true },
      { label: 'Overall Variance', key: 'variance', value: this.convertPercentage(c.variance), icon: 'bi bi-graph-down', isPercentage: true },
      // { label: 'Direct', key: 'direct', value: c.direct, icon: 'bi bi-person-fill', isPercentage : false },
      // { label: 'In-Direct', key: 'inDirect', value: c.inDirect, icon: 'bi bi-people-fill' , isPercentage : false},
      // { label: 'Total', key: 'total', value: c.total, icon: 'bi bi-collection', isPercentage : false }
    ];
  }

  convertPercentage(value: any) {
    let divideValue = (value / this.projectInformation.length)
    return Math.abs(divideValue);
  }

  getProgress(value: number): number {
    const max = 100; // You can adjust max if needed
    return Math.min(Math.abs(value), max);
  }

  getProgressColor(key: string): string {
    switch (key) {
      case 'schedule': return '#007bff'; // Blue
      case 'performance': return '#28a745'; // Green
      case 'variance': return '#ffc107'; // Yellow
      case 'direct': return '#17a2b8'; // Teal
      case 'inDirect': return '#6f42c1'; // Purple
      case 'total': return '#fd7e14'; // Orange
      default: return '#dee2e6';
    }
  }

  calculatePercentage(value: number, total: number): number {
    if (!total || total === 0) {
      return 0;
    }
    return +((value / total) * 100).toFixed(2);
  }


  shouldHighlightCol(projectName: string) {
    const hightLightProject: string[] = ['TDHQ', 'Ready mix concrete production'];
    return hightLightProject.includes(projectName)
  }

}
