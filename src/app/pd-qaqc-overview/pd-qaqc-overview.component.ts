import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { FormsModule } from '@angular/forms';
import { NgApexchartsModule } from 'ng-apexcharts';
import {
  ApexOptions,
  ApexChart,
  ApexLegend,
  ApexPlotOptions,
  ApexResponsive
} from 'ng-apexcharts';
import { QaqcManagerFirComponent } from '../qaqc-manager-fir/qaqc-manager-fir.component';
import { QaqcMirComponent } from '../qaqc-mir/qaqc-mir.component';
import { NcrComponent } from '../ncr/ncr.component';
import { Router } from '@angular/router';

export type mirLog = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  plotOptions: ApexPlotOptions;
  responsive: ApexResponsive[];
  labels: any;
  legend: ApexLegend;
  colors: string[]
};

export type firLog = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  plotOptions: ApexPlotOptions;
  responsive: ApexResponsive[];
  labels: any;
  legend: ApexLegend;
  colors: string[]
};

export type ncrLog = {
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

export type barChartOption = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  tooltip: ApexTooltip;
  legend: ApexLegend;
  title?: ApexTitleSubtitle;
  colors: string[];
};

@Component({
  selector: 'app-pd-qaqc-overview',
  standalone: true,
  imports: [CommonModule, FormsModule, NgApexchartsModule, QaqcManagerFirComponent, QaqcMirComponent, NcrComponent],
  templateUrl: './pd-qaqc-overview.component.html',
  styleUrl: './pd-qaqc-overview.component.scss'
})
export class PdQaqcOverviewComponent implements OnInit {

  selectedProject: any;
  projectList: any[] = [];
  mirLog!: mirLog;
  mirStatus!: barChartOption;
  firLogChart!: firLog;
  firStatus!: barChartOption;
  ncrLog!: ncrLog;
  isShowChart: boolean = true;
  parentData: any;
  viewModeScreen: string = '';
  mirCurrentStatus: any = '';
  firCurrentStatus : any = '';



  constructor(private commonService: CommonService, private router: Router) {
    this.initChart()
  }


  ngOnInit(): void {
    this.getAllProjects();
    this.loadAllData()
  }

  //#region Project list and switch

  getAllProjects() {
    this.commonService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      this.projectList = res.body.details.length ? res.body.details : [];
    })
  }

  onProjectChange(projectNo: any) {
    this.selectedProject = projectNo;
    this.loadAllData()
  }

  loadAllData() {
    // if (this.selectedProject) {
    this.getQaqcMirDetails();
    this.getNcrCounts()
    this.getFirCounts();
    // }
  }

  //#endregion

  //#region MIR Region

  getQaqcMirDetails() {
    const cm = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleId');
    const param = { status: 'i', projectNo: (this.selectedProject || ''), cmId: role == '3' ? cm : '', statuscode: role == '3' ? 1 : 2 };
    this.commonService.getAllmirrecipetStatus(param, Apiendpoint.MaterialReceipt).subscribe(
      (res: any) => {
        if (res?.body?.details) {
          this.mirLog = {
            ...this.mirLog,
            series: [res.body?.mir_NotStart, res.body?.mirinProgress, res.body?.mirCompleted],
            labels: ["Not Started", "In Progress", "Completed"]
          };
          this.mirStatus.series = [
            {
              data: [
                res.body?.mir_NotStart,
                res.body?.mirinProgress,
                res.body.mirStatus_A,
                res.body.mirStatus_B,
                res.body.mirStatus_C,
                res.body.mirStatus_D
              ]
            }];
        }
      }
    );
  }

  //#endregion

  //#region FIR Count

  getFirCounts() {
    const cm = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleId');
    const param = { Status: 'i', projectNo: (this.selectedProject || ''), cmId: role == '3' ? cm : '', statuscode: role == '3' ? 1 : 2 };
    this.commonService.getAllFirStatus(param, Apiendpoint.GetAllFIRDetailsBasedOnStatus).subscribe((res: any) => {
      this.firLogChart = {
        ...this.firLogChart,
        series: [res?.body?.fir_NotStarted, res?.body?.firinprogress, res?.body?.fir_completed],
        labels: ["Not Started", "In Progress", "Completed"]
      };
      const A = res.body.firA;
      const B = res.body.firB;
      const C = res.body.firC;
      const D = res.body.firD;
      this.firStatus.series = [{
        data: [
          res?.body?.fir_NotStarted,
          res?.body?.firinprogress,
          A,
          B,
          C,
          D]
      }];
    })
  }

  //#endregion

  //#region NCR Count

  getNcrCounts() {
    const params = { statuscode: 4, NCRId: '', projectNo: (this.selectedProject || '') };
    //console.log('chart loads')
    this.commonService.getNCR(params, Apiendpoint.apiIssueGetNCR).subscribe(res => {
      //console.log('dpeechart', res.body.ncrOpenCount)
      this.ncrLog.series = [res.body.ncrOpenCount, res.body.ncrClosedCount, res.body.ncrInProgressCount]

    })
  }

  //#endregion

  //#region Chart region

  //init chart into the html
  initChart() {
    this.mirLog = {
      series: [0, 0, 0],

      chart: {
        height: 285,
        type: 'donut' as ApexChart['type'],
        // events: {
        //   dataPointSelection: (event, chartContext, config) => {
        //     const selectedIndex = config.dataPointIndex;
        //     // let currentStatus: any
        //     switch (selectedIndex) {
        //       case 1:
        //         this.mirCurrentStatus = 'inprogress';
        //         break;
        //       case 2:
        //         this.mirCurrentStatus = 'codea';
        //         break;
        //       case 3:
        //         this.mirCurrentStatus = 'codeb';
        //         break;
        //       case 4:
        //         this.mirCurrentStatus = 'codec';
        //         break;
        //       case 5:
        //         this.mirCurrentStatus = 'coded';
        //         break;
        //     };
        //     console.log(this.mirCurrentStatus)
        //     this.navigatePages('mir')
        //   },
        // },
      },

      labels: ['Not Started', 'In Progress', 'Completed'],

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
                  const total = w.globals.seriesTotals.reduce(
                    (a: number, b: number) => a + b,
                    0
                  );
                  return `${total}`;
                }
              }
            }
          }
        }
      },

      colors: ['#FBBF24', '#3B82F6', '#22C55E'],

      legend: {
        position: 'bottom',
        show: true,
        horizontalAlign: 'center',
        fontSize: '12px',
        labels: {
          useSeriesColors: true
        }
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: 200
            },
            legend: {
              position: "bottom"
            }
          }
        }
      ]
    };

    this.firLogChart = {
      series: [0, 0, 0],
      chart: {
        height: 285,
        type: "donut",
      },
      labels: ["Not Started", "In Progress", "Completed"],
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
                  const total = w.globals.seriesTotals.reduce(
                    (a: number, b: number) => a + b,
                    0
                  );
                  return `${total}`;
                }
              }
            }
          }
        }
      },
      colors: ['#FBBF24', '#3B82F6', '#22C55E'],
      legend: {
        position: 'bottom',
        show: true,
        horizontalAlign: 'center',
        fontSize: '12px',
        labels: {
          useSeriesColors: true
        }
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: 200
            },
            legend: {
              position: "bottom"
            }
          }
        }
      ]
    };

    this.ncrLog = {
      series: [0, 0, 0],

      chart: {
        type: 'donut' as ApexChart['type'],
        height: 280
      },

      title: {
        text: 'Activity',
        align: 'center',
        style: {
          fontSize: '16px',
          fontWeight: '600',
          color: '#263238'
        }
      },

      labels: ['Open', 'Closed', 'In Progress'],

      colors: ['#FF4560', '#00E396', '#00E576'],

      tooltip: {
        enabled: true,
        theme: 'dark',
        y: {
          formatter: (val: number) => val.toString()
        }
      },

      legend: {
        position: 'bottom',
        horizontalAlign: 'center',
        fontSize: '13px',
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
                label: 'Total NCR',
                formatter: (w: { globals: { seriesTotals: number[] } }) => {
                  return w.globals.seriesTotals
                    .reduce((a, b) => a + b, 0)
                    .toString();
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
          fontWeight: '500',
          colors: ['#ffffff']
        }
      },

      fill: {
        opacity: 1
      }
    };

    this.mirStatus = {
      series: [
        {
          name: 'MIR',
          data: [0, 0, 0, 0, 0, 0]
        }
      ],

      chart: {
        type: 'bar' as ApexChart['type'],
        height: 280,
        toolbar: {
          show: false
        },
        events: {
          dataPointSelection: (event, chartContext, config) => {
            const index = config.dataPointIndex; // index of clicked segment
            const selectedIndex = config.dataPointIndex;
            // let currentStatus: any
            switch (selectedIndex) {
              case 1:
                this.mirCurrentStatus = 'inprogress';
                break;
              case 2:
                this.mirCurrentStatus = 'codea';
                break;
              case 3:
                this.mirCurrentStatus = 'codeb';
                break;
              case 4:
                this.mirCurrentStatus = 'codec';
                break;
              case 5:
                this.mirCurrentStatus = 'coded';
                break;
            };
            console.log(this.mirCurrentStatus)
            this.navigatePages('mir')
          }
        }
      },

      colors: ['#3B82F6', '#22C55E', '#F59E0B', '#EF4444'],

      tooltip: {
        enabled: true,
        theme: 'dark',
        y: {
          formatter: (val: number) => `${val}`
        }
      },

      legend: {
        show: true,
        position: 'bottom',
        horizontalAlign: 'center',
        fontSize: '13px',
        labels: {
          useSeriesColors: false
        }
      },

      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '50%',
          dataLabels: {
            position: 'top'
          }
        }
      },

      dataLabels: {
        enabled: true,
        formatter: (val: number) => val.toString(),
        offsetY: -18,
        style: {
          fontSize: '12px',
          colors: ['#374151']
        }
      },

      xaxis: {
        type: 'category',
        categories: ['Not Started', 'In Progress', 'Code A', 'Code B', 'Code C', 'Code D'],
        labels: {
          style: {
            fontSize: '12px'
          }
        }
      },

      // yaxis: {
      //   title: {
      //     text: 'No. of Activities'
      //   },
      //   labels: {
      //     formatter: (val: number) => Math.round(val).toString()
      //   }
      // }
    };


    this.firStatus = {
      series: [
        {
          name: 'Fir',
          data: [0, 0, 0, 0, 0, 0]
        }
      ],

      chart: {
        type: 'bar' as ApexChart['type'],
        height: 280,
        toolbar: {
          show: false
        },
         events: {
          dataPointSelection: (event, chartContext, config) => {
            const index = config.dataPointIndex; // index of clicked segment
            const selectedIndex = config.dataPointIndex;
            // let currentStatus: any
            switch (selectedIndex) {
              case 1:
                this.firCurrentStatus = 'i';
                break;
              case 2:
                this.firCurrentStatus = 'a';
                break;
              case 3:
                this.firCurrentStatus = 'b';
                break;
              case 4:
                this.firCurrentStatus = 'c';
                break;
              case 5:
                this.firCurrentStatus = 'd';
                break;
            };
            console.log(this.mirCurrentStatus)
            this.navigatePages('fir')
          }
        }
      },

      colors: ['#3B82F6', '#22C55E', '#F59E0B', '#EF4444'],

      tooltip: {
        enabled: true,
        theme: 'dark',
        y: {
          formatter: (val: number) => `${val}`
        }
      },

      legend: {
        show: true,
        position: 'bottom',
        horizontalAlign: 'center',
        fontSize: '13px',
        labels: {
          useSeriesColors: false
        }
      },

      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '50%',
          dataLabels: {
            position: 'top'
          }
        }
      },

      dataLabels: {
        enabled: true,
        formatter: (val: number) => val.toString(),
        offsetY: -18,
        style: {
          fontSize: '12px',
          colors: ['#304758']
        }
      },

      xaxis: {
        categories: ['Not Started', 'In Progress', 'Code A', 'Code B', 'Code C', 'Code D'],
        labels: {
          style: {
            fontSize: '12px'
          }
        }
      },


    };


  }

  //#endregion

  //#region navigate to the respective page

  navigatePages(pageName: string) {
    // if (!this.selectedProject) return;
    this.isShowChart = !this.isShowChart;
    this.viewModeScreen = pageName;
    this.parentData = { projectNo: this.selectedProject };
  }

  showChartPage() {
    this.isShowChart = !this.isShowChart;
    this.viewModeScreen = '';
    this.parentData = '';
  }

  //   navigateByBoqType(index: any, navigatePage : string) {
  //   naviga
  //   let queryParams: any = {};
  //   if (index == -1) {
  //     queryParams = { status: 'all' }
  //   }
  //   else {
  //     switch (index) {
  //       case 0:
  //         queryParams = { status: 'yet-to-start' };
  //         break;
  //       case 1:
  //         queryParams = { status: 'in-progress' };
  //         break;
  //       case 2:
  //         queryParams = { status: 'completed' };
  //         break;
  //       default:
  //         queryParams = {};
  //     }
  //   }
  //   this.router.navigate(['/navigatePage'], { queryParams });
  // }

  navigateQaqcPages(navigateUrl: string, queryParams: any) {
    const url = '/' + navigateUrl
    this.router.navigate([url], { queryParams });
  }


  //#endregion
}
