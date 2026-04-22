
import { CommonService } from './../services/common.service';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgApexchartsModule } from 'ng-apexcharts';

import { ApexChart, ApexNonAxisChartSeries, ApexAxisChartSeries, ApexXAxis, ApexYAxis, ApexLegend, ApexPlotOptions, ApexTitleSubtitle, ApexDataLabels, ApexFill, ApexStroke } from 'ng-apexcharts';
import { Apiendpoint } from '../api/apiendpoint';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../environment/environment';
export type ChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  title: ApexTitleSubtitle;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  fill: ApexFill;
  labels: string[];
  tooltip: ApexTooltip;
  colors?: string[];
  legend: ApexLegend;
  stroke?: ApexStroke;
};

export type DonutChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  title: ApexTitleSubtitle;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  fill: ApexFill;
  legend: ApexLegend;
  stroke: ApexStroke;
  labels: string[];
};

export type BarChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  title: ApexTitleSubtitle;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  fill: ApexFill;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  legend: ApexLegend;
  stroke: ApexStroke;
};

@Component({
  selector: 'app-qaqc-dpr',
  standalone: true,
  imports: [CommonModule, NgApexchartsModule, FormsModule],
  templateUrl: './qaqc-dpr.component.html',
  styleUrls: ['./qaqc-dpr.component.scss']
})
export class QaqcDprComponent implements OnInit {

  projectNo: any;
  tableData: any[] = [];
  projects:any;
  selectedProject:any;
  count: number = 0;
  activeTab: string = 'inspected';
  roleName:any;
  dprqReview: ChartOptions = {
        series: [],
        chart: {
          type: 'donut',
          width: '380',
        },
        title: {
          text: 'DPR q Review',
          align: 'center',
          style: {
            fontSize: '16px',
            fontWeight: 'bold',
            color: '#263238'
          }
        },
        labels: [],
        colors: ['#FF4560', '#00E396'],
        tooltip: {
          enabled: true,
          theme: 'dark',
          y: {
            formatter: function (val: number) {
              return `${val} Activities`;
            }
          }
        },
        legend: {
          position: 'bottom',
          horizontalAlign: 'center',
          floating: false,
          fontSize: '15px',
          labels: {
            useSeriesColors: true
          }
        },
        plotOptions: {
          pie: {
            donut: {
              size: '70%',
              labels: {
                show: true,
                total: {
                  show: true,
                  label: 'Total',
                  formatter: function (w: { globals: { seriesTotals: number[] } }) {
                    const total = w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
                    return `${total}`;
                  }
                }
              }
            }
          }
        },
        dataLabels: {
          enabled: true,
          style: {
            fontSize: '12px',
            fontWeight: 'normal',
            colors: ['#fff']
          }
        },
        fill: {
          opacity: 1
        }
      };

  ngOnInit() {
    this.projectNo = sessionStorage.getItem('projectNumber');
    this.roleName = sessionStorage.getItem('roleName');
    //console.log('project number', this.projectNo);
    this.getAllProjects();
    this.getDprQaqcReview();
    this.getqaqcchartstatus();
  }

  constructor(private CommonService: CommonService, private toastr: ToastrService) { }


  surveillanceSeries: ApexNonAxisChartSeries = [];
  surveillanceLabels: string[] = ['Inspected', 'Un-Inspected'];
  

  wastageSeries: ApexNonAxisChartSeries = [];
  wastageLabels: string[] = ['Nominal', 'Moderate', 'Excess'];

  workmanshipSeries: ApexAxisChartSeries = [{ name: 'Workmanship', data: [] }];
  workmanshipXAxis: ApexXAxis = { categories: ['Poor','Moderate','Good','Excellent'] };

  surveillanceChartOptions: DonutChartOptions = {
    chart: { type: 'donut' as 'donut' },
    series: this.surveillanceSeries,
    labels: this.surveillanceLabels,
    title: { text: '' },
    dataLabels: { enabled: true },
    plotOptions: {
      pie: {
        donut: { size: '60%' }
      }
    },
    fill: { type: 'solid' },
    legend: { position: 'bottom' },
    stroke: { show: true, width: 2 }
  };

  workmanshipChartOptions: BarChartOptions = {
    chart: { type: 'bar' as 'bar' },
    series: this.workmanshipSeries,
    xaxis: this.workmanshipXAxis,
    title: { text: '' },
    dataLabels: { enabled: true },
    plotOptions: { bar: { horizontal: false, columnWidth: '55%' } },
    fill: { type: 'solid' },
    stroke: { show: true, width: 2 },
    legend: { position: 'top' },
    yaxis: {} as ApexYAxis
  };

  wastageChartOptions: DonutChartOptions = {
    chart: { type: 'donut' as 'donut' },
    series: this.wastageSeries,
    labels: this.wastageLabels,
    title: { text: '' },
    dataLabels: { enabled: true },
    plotOptions: {
      pie: {
        donut: { size: '60%' }
      }
    },
    fill: { type: 'solid' },
    legend: { position: 'bottom' },
    stroke: { show: true, width: 2 }
  };

  setTab(tab: string) {
    this.activeTab = tab;
    this.getDprQaqcReview();
  }
onProjectChange(selectedProject:any){

    this.projectNo = selectedProject;
    //console.log('Selected project:', selectedProject);
    this.getDprQaqcReview();
    this.getqaqcchartstatus();

  }


  getAllProjects() {
    this.CommonService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      //console.log('projects', res.body.details)
      this.projects = res.body.details;
      // if(this.userRole == 'Super Admin'){
      //   this.selectedProject = this.projects[0].id;
      // }
      //console.log('projects', this.projects);
      this.getDprQaqcReview();
    })
  }
  getqaqcchartstatus(){
    const cm = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    const param = {projectId:this.projectNo,cmId:role == 'Construction Manager' ? cm : ''}
   this.CommonService.getAllSiteEngineersforcm(param, Apiendpoint.DPRGetWorkmanshipMaterialWastage).subscribe((res) => {
  //console.log('Response:', res);

  const response = res.body.workmanshipKPIs;
  const wastage = res.body.materialWastageKPIs;

  // Extract counts in the same order as categories
  const counts = ['Poor','Moderate','Good','Excellent'].map(status =>
    response.find((item: { status: string; }) => item.status === status)?.count || 0
  );
  const countsformaterialwst = ['Nominal','Moderate','Excess'].map(status =>
    wastage.find((item: { status: string; }) => item.status === status)?.count || 0
  );

  this.workmanshipSeries = [{ name: 'Workmanship', data: counts }];
  //console.log('workmanshipSeries:', this.workmanshipSeries);
  //console.log('wastage',countsformaterialwst);
  this.wastageSeries = countsformaterialwst;
});
  }
  getDprQaqcReview() {
    if(!this.projectNo) return;

    if (this.activeTab === 'inspected') {
      const param = {
        statuscode: 2,
        projectNo: this.projectNo
      }
      //console.log('const param', param);
      this.CommonService.getQaqcDprReview(param, Apiendpoint.DPRQReview).subscribe(
        (res: any) => {
          this.tableData = res.body.details;
          this.count = res.body.count;
          this.surveillanceSeries= [res.body.inspectedPairs,res.body.pendingCount];
          this.surveillanceLabels = ['Inspected','Un-Inspected']
          //console.log('dpr table', this.tableData);
          //console.log('count', this.count);
        }
      )
    }
    else if (this.activeTab === 'uninspected') {
      const param = {
        statuscode: 1,
        projectNo: this.projectNo
      }
      //console.log('const param', param);
      this.CommonService.getQaqcDprReview(param, Apiendpoint.DPRQReview).subscribe(
        (res: any) => {
          this.tableData = res.body.details;
          this.count = res.body.count;
          //console.log('dpr table', this.tableData);
          //console.log('count', this.count);
        }
      )
    }
    else {
      this.toastr.error('Not Properly Fetched', 'Error', {
        timeOut: 3000,
        progressBar: true,
        extendedTimeOut: 2000,
      })
    }

  }

  sortColumn: string = 'dprNo';
  sortDirection: 'asc' | 'desc' = 'asc';
  sortData(column: string) {
    if (this.sortColumn) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortColumn = 'asc';
    }
    this.paginatedEmployees();
  }

  pageSizes = [5,10,25,50];
  pageSize = 5;
  currentPage = 1;

  paginatedEmployees(){
    const startIndex = (this.currentPage - 1) * this.pageSize;
    let paginatedData = this.tableData.slice(startIndex,startIndex + this.pageSize);
    paginatedData.sort((a: any, b: any) => {
      let valueA, valueB;
      if (this.sortColumn === 'empID') {
        valueA = a[this.sortColumn] ?? '';
        valueB = b[this.sortColumn] ?? '';
      } else {
        valueA = a[this.sortColumn] ?? '';
        valueB = b[this.sortColumn] ?? '';
        if (typeof valueA === 'string') {
          valueA = valueA.toLowerCase();
          valueB = valueB.toLowerCase();
        }
      }
      if (valueA < valueB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valueA > valueB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    return paginatedData;
  }

  totalPages(){
    return Math.ceil(this.tableData.length/this.pageSize)
  }

  setPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage = page;
    }
  }
  getImageUrl(relativePath: string): string {
    //console.log('rela',relativePath)
      const baseUrl = environment.baseUrl.replace(/\/api\/$/, '/') ;
      //console.log('rela',baseUrl+relativePath)
    return baseUrl + relativePath;
  }
  
  // Open image in a new tab
  openImage(imageUrl: string): void {
    window.open(imageUrl, '_blank');
  }
  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
    }
  }

  updatePageSize() {
    this.currentPage = 1;
  }

  searchQuery = '';
  get filteredEmployees() {
    if (!this.searchQuery) {
      return this.paginatedEmployees();
    }
    const query = this.searchQuery.toLowerCase();
    return this.paginatedEmployees().filter(issue => {
        return (
          (issue.dprNo?.toString().toLowerCase().includes(query)) ||
          (issue.boQNo?.toString().toLowerCase().includes(query)) ||
          (issue.boQDescription?.toLowerCase().includes(query)) ||
          (issue.activityId?.toString().toLowerCase().includes(query)) ||
          (issue.activityName?.toLowerCase().includes(query)) ||
          (issue.discipline?.toLowerCase().includes(query)) ||
          (issue.dprDate?.toString().toLowerCase().includes(query)) ||
          (issue.insceptionDate?.toString().toLowerCase().includes(query)) ||
          (issue.workManShip?.toLowerCase().includes(query)) ||
          (issue.materialWastage?.toLowerCase().includes(query))

        );
      });
  }


}
