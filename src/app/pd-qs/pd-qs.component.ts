import { CommonModule } from '@angular/common';
import { Component, ViewChild } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  ApexAxisChartSeries,
  ApexChart,
  ChartComponent,
  ApexDataLabels,
  ApexPlotOptions,
  ApexYAxis,
  ApexLegend,
  ApexStroke,
  ApexXAxis,
  ApexFill,
  ApexTooltip,
  NgApexchartsModule
} from "ng-apexcharts";
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { ToastrService } from 'ngx-toastr';

export interface ChartOptions {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  yaxis: ApexYAxis;
  xaxis: ApexXAxis;
  fill: ApexFill;
  tooltip: ApexTooltip;
  stroke: ApexStroke;
  legend: ApexLegend;
}

@Component({
  selector: 'app-pd-qs',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgApexchartsModule],
  templateUrl: './pd-qs.component.html',
  styleUrls: ['./pd-qs.component.scss']
})
export class PdQsComponent {
  @ViewChild("chart") chart!: ChartComponent;
  @ViewChild("chart2") chart2!: ChartComponent;

  public chartOptions: ChartOptions;
  public chartOptions2: any;
  projectNo: any;
  selectedProject: any = '';
  projectList: any[] = [];
  tableData: any[] = [];
  totalContractAmount: number = 0;
  totalDprAmount: number = 0;
  totalFirAmount: number = 0;
  totalIpcAmount: number = 0;
  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 40;
  currentPage: number = 1;
  pageSize: number = 10;
  pageSizes: number[] = [10, 25, 50, 100];
  filterData: any[] = [];
  paginatedData: any[] = [];
  searchQuery: string = '';
  boqContractTotal: number = 0;
  dprContractTotal: number = 0;
  firContractTotal: number = 0;
  ipcContractTotal: number = 0;

  constructor(private commonService: CommonService, private router: Router, private toasterService: ToastrService) {
    // Chart ALWAYS initialized fully → no undefined errors
    this.chartOptions = {
      series: [
        { name: "QC", data: [] },
        { name: "QS", data: [] },
      ],
      chart: {
        type: "bar",
        height: 350,
        toolbar: { show: false }
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: "55%",
          dataLabels: {
            position: "top"
          }
        }
      },
      dataLabels: {
        enabled: true,
        offsetY: -18,
        style: {
          fontSize: "12px",
          colors: ["#000"]
        }
      },
      stroke: {
        show: true,
        width: 2,
        colors: ["transparent"]
      },
      xaxis: {
        categories: ["FIR", "MIR"]
      },
      yaxis: {
        title: {
          text: "MIR/FIR"
        }
      },
      fill: {
        opacity: 1
      },
      tooltip: {

      },
      legend: {
        show: true
      }
    };
    this.chartOptions2 = {
      series: [
        {
          name: "Values (Million)",
          data: [] // bind API values directly
        }
      ],

      chart: {
        type: "bar",
        height: 350,
        toolbar: { show: false },
        events: {
          dataPointSelection: () => {
            if (!this.selectedProject) {
              this.toasterService.error('Please select any one project.')
              return
            }
            else {
              this.router.navigate(['/ipa-ipc-summary'], { queryParams: { projectno: this.selectedProject } });
            }

          }

        }
      },

      plotOptions: {
        bar: {
          distributed: true,
          columnWidth: "45%",
          dataLabels: {
            position: "top"
          }
        }
      },

      dataLabels: {
        enabled: true,
        offsetY: -18,
        formatter: function (val: number) {
          return val.toLocaleString() + ' M';  // show exact value
        },
        style: {
          fontSize: "12px",
          colors: ["#000"]
        }
      },

      xaxis: {
        categories: [
          "Contract Value",
          'Planned Progress',
          "Workdone Quantity as per DPR",
          "FIR Quantified",
          "IPC Value"
        ],
        labels: {
          show: true,
          style: { fontSize: "11px" },
          formatter: function (val: string) {
            return val.length > 12 ? val.substring(0, 12) + "..." : val;
          }
        }
      },

      yaxis: {

        title: {
          text: 'Values (Million)'
        },
        labels: {
          formatter: function (val: number) {
            return val.toLocaleString();
          }
        }
      },

      tooltip: {
        enabled: true,
        custom: function ({ seriesIndex, dataPointIndex, w }: any) {
          const exactValue =
            w.config.series[seriesIndex].data[dataPointIndex];

          return `
        <div style="padding:8px 10px;font-size:12px">
          <b>${w.globals.labels[dataPointIndex]}</b><br/>
          ${exactValue.toLocaleString()} MI
        </div>
      `;
        }
      },

      legend: {
        show: true,
        position: "bottom",
        fontSize: "12px"
      }
    };


  }

  ngOnInit() {
    this.projectNo = sessionStorage.getItem('projectNumber');
    this.getDashboard(this.projectNo);
    this.getAllProjects();

  }
  getDashboard(projectNo: any) {
    this.commonService.getQSDashboardCount(Apiendpoint.QS_BOQGetPDDashboardDetails, projectNo).subscribe((res) => {
      this.chartOptions.series = [

        { data: [res.body.firCompletedCount, res.body.mirCompletedCount] },
        { data: [res.body.firQuantifiedCompletedCount, res.body.mirQuantifiedCount] }
        // { data: [res.body.firCompletedCount, res.body.mirCompletedCount] },
        // { data: [res.body.firQuantifiedCompletedCount, res.body.mirQuantifiedCount] }

      ];
      this.chartOptions2.series = [

        { data: [res.body.sumContractValue, res.body.schedulePercentageForAllProject, res.body.totalDprCost, res.body.totalFirQuantifiedCost, res.body.totalIpcQuantifiedCost] },


      ];


    })
  }


  //get All Projects
  getAllProjects() {
    this.commonService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      this.projectList = res.body.details.length ? res.body.details : [];
      console.log(this.projectList)
    })
  }
  onProjectChange() {
    this.getDashboard(this.selectedProject ? this.selectedProject : this.projectNo)
    const params = { projectNo: this.selectedProject }
    this.commonService.getSpeedoMeterChart(Apiendpoint.QS_BOQGetOverallBOQQSChart, params).subscribe((res) => {
      this.tableData = res.body || [];
      this.filterData = structuredClone(this.tableData);
      // this.renderPagination()
      this.calculateTotals();


    })
  }
  calculateTotals() {

    this.boqContractTotal = this.tableData.reduce((sum, x) => sum + (x.contractQty || 0), 0);

    this.dprContractTotal = this.tableData.reduce((sum, x) => sum + (x.dprContractQty || 0), 0);

    this.firContractTotal = this.tableData.reduce((sum, x) => sum + (x.firContractQty || 0), 0);

    this.ipcContractTotal = this.tableData.reduce((sum, x) => sum + (x.ipcContractQty || 0), 0);

    this.totalContractAmount = this.tableData.reduce((sum, x) => sum + (x.amount || 0), 0);

    this.totalDprAmount = this.tableData.reduce((sum, x) => sum + (x.progressAsPerDPR || 0), 0);

    this.totalFirAmount = this.tableData.reduce((sum, x) => sum + (x.progressAsPerFIR || 0), 0);

    this.totalIpcAmount = this.tableData.reduce((sum, x) => sum + (x.progressAsPerIPC || 0), 0);
    console.log('total', this.totalContractAmount, this.totalDprAmount, this.totalFirAmount, this.totalIpcAmount)
  }

  setBoqStatusColor(percent: number): string {
    if (percent >= 0.75) {
      return '#22c55e'; // Green
    } else if (percent >= 0.40) {
      return '#facc15'; // Yellow
    } else if (percent > 0) {
      return '#fb923c'; // Orange
    } else {
      return '#ef4444'; // Red
    }
  }


  //#region Pagination

  renderPagination(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedData = this.filterData.slice(start, end);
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
    return Math.ceil(this.tableData.length / this.pageSize);
  }

  //#endregion

  globalSearch() {

  }


  // toggleFilter(){

  // }


}
