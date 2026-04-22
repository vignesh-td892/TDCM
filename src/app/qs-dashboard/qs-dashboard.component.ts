import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  ApexNonAxisChartSeries,
  ApexChart,
  ApexTitleSubtitle,
  ApexDataLabels,
  ApexPlotOptions,
  ApexFill,
  ApexYAxis,
  ApexXAxis,
  ApexLegend,
  ApexStroke,
  ApexOptions,
  NgApexchartsModule
} from 'ng-apexcharts';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { an } from '@fullcalendar/core/internal-common';
import { FormsModule } from '@angular/forms';
export type ChartOptions = {
  series: ApexNonAxisChartSeries;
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
export type ApexDonutChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  labels: string[];
  title: ApexTitleSubtitle;
  tooltip: ApexTooltip;
  legend: ApexLegend;
  plotOptions: ApexPlotOptions;
  dataLabels: ApexDataLabels;
  fill: ApexFill;
  colors?: any;
};

@Component({
  selector: 'app-qs-dashboard',
  standalone: true,
  imports: [CommonModule, NgApexchartsModule, FormsModule],
  templateUrl: './qs-dashboard.component.html',
  styleUrl: './qs-dashboard.component.scss'
})
export class QsDashboardComponent {

  mirbarchartSeries = [{
    name: 'MIR Quantified',
    data: [0, 0],
  }] // Percentages for each category
  firbarchartSeries = [{
    name: 'FIR Quantified',
    data: [0, 0]
  }];
  chartOptionsBar: ApexChart = {
    type: 'bar', // This is required for bar chart
  };
  title: ApexTitleSubtitle = {
    align: 'left',
  };
  dataLabels: ApexDataLabels = {
    enabled: true
  };
  legend: ApexLegend = {
    position: 'bottom',
    horizontalAlign: 'center',
    fontSize: '12px',
    markers: {
      // radius: 8
    },
    labels: {
      useSeriesColors: true
    }
  };
  colors: string[] = ['#00B8D4', '#00E396', '#FF4560', '#72BAA9', '#00E396'];
  fircolors: string[] = ['#FF4560', '#00E396', '#00E396', '#00B8D4', '#72BAA9'];

  plotOptions: ApexPlotOptions = {
    pie: {
      donut: {
        size: '65%',
        labels: {
          show: true,
          total: {
            show: true,
            label: 'Total',
            formatter: (w) => w.globals.seriesTotals.reduce((a: any, b: any) => a + b, 0)
          }
        }
      }
    }
  };
  assignedChartOptions: ApexDonutChartOptions = {
    series: [],
    chart: {
      type: 'donut',
      width: '380',
    },
    title: {
      text: '',
      align: 'center',
      style: {
        fontSize: '16px',
        fontWeight: 'bold',
        color: '#263238'
      }
    },
    labels: ['Code A', 'Code B', 'Code C', 'Code D'],
    colors: ['#B5375E', '#FBB6CE', '#BE9A60', '#FFE0E9'],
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
      floating: false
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
  FIRassignedChartOptions: ApexDonutChartOptions = {
    series: [10, 0, 30, 40],
    chart: {
      type: 'donut',
      width: '380',
    },
    title: {
      text: '',
      align: 'center',
      style: {
        fontSize: '16px',
        fontWeight: 'bold',
        color: '#263238'
      }
    },
    labels: ['Code A', 'Code B', 'Code C', 'Code D'],
    colors: ['#B5375E', '#CEDDBB', '#BE9A60', '#FFE0E9'],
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
      floating: false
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




  mirbarchartLabels = ['Total MIR', 'Completed', 'Balance'];
  firbarchartLabels = ['Total FIR', 'Completed', 'Balance'];
  // mirbarchartLabels=['Eligible For QS','MIR Quantified','MIR UnQuantified']
  // firbarchartLabels=['Eligible For QS','FIR Quantified','FIR UnQuantified']
  projectNumber: any;
  mireligibleqs: any;
  fireligibleqs: any;
  mirquantified: any;
  mirunQuantify: any;
  firunquantify: any;
  firquantified: any;
  codeA: any;
  codeB: any;
  codeC: any;
  codeD: any;
  fircodeA: any;
  fircodeB: any;
  fircodeC: any;
  fircodeD: any;
  boqAmount: any = 0;
  ipcAmount: any = 0;
  roleName: any;
  selectedProject: any;
  barChartOptions: any;
  projects: any[] = [];

  constructor(private commonService: CommonService) {
    this.initChart()
  }

  ngOnInit() {
    this.projectNumber = sessionStorage.getItem('projectNumber');
    this.roleName = sessionStorage.getItem('roleName');
    this.getAllProjects();
    this.getCount();


  }
  getAllProjects() {
    this.commonService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      this.projects = res.body.details.length ? res.body.details : [];
      console.log(this.projects)
    })
  }
  onProjectChange(selectedProject: any) {
    console.log('project', selectedProject)
    this.selectedProject = selectedProject;
    this.projectNumber = selectedProject;
    this.getCount();
  }

  initChart() {
    this.barChartOptions = {
      series: [
        {
          name: 'Value (Million)',
          data: [this.boqAmount, this.ipcAmount],
        },
      ],
      chart: {
        type: 'bar',
         height: 350,
      },
      plotOptions: {
        bar: {
          horizontal: true,
          barHeight: '50%',
          endingShape: 'rounded',
        },
      },

      xaxis: {
        categories: ['BOQ Amount', 'IPC Amount'],
        labels: {
          formatter: (val: any) => val.toLocaleString(),
        },
      },
      yaxis: {
        title: {
          text: 'Value (Million)',
        },
        // logarithmic: true, // 👈 add this line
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
      title: {
        text: 'Comparison of Total IPC Amount vs BOQ Amount',
        align: 'center',
      },
      colors: this.colors,
    };
  }
  getCount() {
    //debugger;
    //console.log('pri',this.projectNumber)
    if (this.projectNumber) {
      const param = { projectId: this.projectNumber };
      this.commonService.getAllSiteEngineers(param, Apiendpoint.MIRClientStatusCountandFIRClientStatusCount).subscribe((res) => {
        //console.log('res MIR FIR',res);
        this.codeA = res.body.mirClientApprovalStatus_A;
        this.codeB = res.body.mirClientApprovalStatus_B;
        this.codeC = res.body.mirClientApprovalStatus_C;
        this.codeD = res.body.mirClientApprovalStatus_D;
        this.mireligibleqs = res.body.mirEligibleForQS;
        this.mirquantified = res.body.mirQuantified;
        this.firquantified = res.body.firQuantified;
        this.mirunQuantify = res.body.mirunQuantified.length;
        this.firunquantify = res.body.firunQuantified.length;
        this.fireligibleqs = res.body.firEligibleForQS;
        this.fircodeA = res.body.firClientApprovalStatus_A;
        this.fircodeB = res.body.firClientApprovalStatus_B;
        this.fircodeC = res.body.firClientApprovalStatus_C;
        this.fircodeD = res.body.firClientApprovalStatus_D;
        this.mirbarchartSeries = [{
          name: 'MIR',
          data: [
            res.body.totalMirForQuantification,
            res.body.mirQSQuantified,
            res.body.pendingMirQuantification
          ]
        }]
        this.firbarchartSeries = [{
          name: 'FIR',
          data: [
            res.body.totalFirForQuantification,
            res.body.firQSQuantified,
            res.body.pendingFirQuantification
          ]
        }];
        this.barChartOptions = {
          ...this.barChartOptions,
          series: [
            {
              name: 'IPC Amount vs BOQ Amount',
              data: [res.body.boqAmount, res.body.ipcCaimed],
            },
          ],
        };
        this.boqAmount = this.toMillionTruncate(res.body.boqAmount);
        this.ipcAmount = this.toMillionTruncate(res.body.ipcCaimed);
        this.initChart()
        //console.log('thisss',this.firunquantify,this.mirunQuantify)
        this.assignedChartOptions.series = [this.codeA, this.codeB, this.codeC, this.codeD];
        this.FIRassignedChartOptions.series = [this.fircodeA, this.fircodeB, this.fircodeC, this.fircodeD];
      })
    }


  }

  toMillionTruncate(value: number): number {
    if (!value) return 0;
    return Math.trunc((value / 1_000_000) * 100) / 100;
  }

}
