import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule, NgSelectOption } from '@angular/forms';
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
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { ToastrService } from 'ngx-toastr';
import { an } from '@fullcalendar/core/internal-common';
import { NgSelectConfig, NgSelectModule } from '@ng-select/ng-select';
import { RouterModule } from '@angular/router';

export type ColumnChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  yaxis: ApexYAxis;
  plotOptions: ApexPlotOptions;
  xaxis: ApexXAxis;
  title: ApexTitleSubtitle;
};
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
export type HorizontalChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  xaxis: ApexXAxis;
};

export type firChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  xaxis: ApexXAxis;
};

export type ncrChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  xaxis: ApexXAxis;
};

export type overAllMir = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  // labels: string[];
  plotOptions: ApexPlotOptions;
  fill: ApexFill;
  colors: string[];
  tooltip: any
};


export type overAllFir = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  // labels: string[];
  plotOptions: ApexPlotOptions;
  fill: ApexFill;
  colors: string[];
  tooltip: any

};

export type overAllNcr = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  labels: string[];
  responsive: ApexResponsive[];
  dataLabels: ApexDataLabels;
  colors: string[],
  legend: ApexLegend,
};

export type allProjectNcr = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels?: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  responsive: ApexResponsive[];
  xaxis: ApexXAxis;
  legend: ApexLegend;
  fill: ApexFill;
  colors: string[];
};

export type allProjectMaterialReceipt = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels?: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  responsive: ApexResponsive[];
  xaxis: ApexXAxis;
  legend: ApexLegend;
  fill: ApexFill;
  colors: string[];
};

export type allProjectInspection = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  xaxis: ApexXAxis;
  fill: ApexFill;
  stroke: ApexStroke;
  legend: ApexLegend;
  colors: string[]
};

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
  responsive: ApexResponsive[];
  plotOptions: ApexPlotOptions;
  labels: any;
  legend: ApexLegend;
  colors: string[]
};

@Component({
  selector: 'app-qaqc',
  standalone: true,
  imports: [CommonModule, FormsModule, NgApexchartsModule, NgSelectModule, RouterModule],
  templateUrl: './qaqc.component.html',
  styleUrl: './qaqc.component.scss'
})
export class QaqcComponent {

  materialReceiptData: any[] = [];
  firChartOptions: any;
  projectNumber: any;
  ncrChartOptions: any;
  employeeCount: any;
  projectCount: any;
  roleName: any;
  selectedProject: any;
  projects: any[] = [];
  projectNo: any;
  ncrCount: any;
  mirCount: any;
  firCount: any;
  ncrOpen: any;
  ncrClosed: any;
  qaqcCount: any;

  overAllMir!: overAllMir;
  overAllFir!: overAllFir;
  overAllNcr!: overAllNcr;
  projectWiseNcr!: allProjectNcr;
  materialReceipt!: allProjectMaterialReceipt;
  inspectionReport!: allProjectInspection;
  mirLogChart!: mirLog;
  firLogChart!: firLog;
  monthCollection: { monthName: string, monthCode: any }[] = [];
  yearCollection: number[] = [];
  selectedMonth: { monthName: string, monthCode: number } | null = null;
  selectedYear!: number;

  constructor(private commonService: CommonService,
    private cdref: ChangeDetectorRef, private toastr: ToastrService, private assetService: CommonService,) {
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
    this.selectedYear = new Date().getFullYear();
    this.selectedMonth = this.monthCollection[new Date().getMonth()];
    this.firChartOptions = {
      series: [
        {
          name: "FIR",
          data: []
        }
      ],
      chart: {
        type: "bar",
        height: 350,
        toolbar: { show: false }
      },
      plotOptions: {
        bar: {
          horizontal: true
        }
      },
      dataLabels: {
        enabled: false
      },
      xaxis: {
        categories: ['A', 'B', 'C', 'D']
      }
    };
    this.ncrChartOptions = {
      series: [],
      chart: {
        type: "bar",
        height: 350,
        toolbar: { show: false }
      },
      plotOptions: {
        bar: {
          // horizontal: true
        }
      },
      dataLabels: {
        enabled: false
      },
      xaxis: {
        categories: ['Open', 'Closed', 'In-Progress'
        ]
      }
    };
    this.projectWiseNcr = {
      series: [],
      colors: ['#E50302', '#9CC565'],
      chart: {
        type: "bar",
        height: 350,
        stacked: true,
        toolbar: {
          show: true
        }
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            legend: {
              position: "bottom",
              offsetX: -10,
              offsetY: 0
            }
          }
        }
      ],
      plotOptions: {
        bar: {
          horizontal: false
        }
      },
      xaxis: {
        categories: [],
      },
      legend: {
        position: "top",
        horizontalAlign: 'center',
        formatter: function (seriesName, opts) {
          const seriesIndex = opts.seriesIndex;
          const total = opts.w.globals.series[seriesIndex].reduce((a: any, b: any) => a + b, 0);
          return `${seriesName} – ${total}`;  // Customize here
        }
      },
      fill: {
        opacity: 1
      },
    };
    this.materialReceipt = {
      series: [],
      colors: ['#295B66', '#F17C02'],
      chart: {
        type: "bar",
        height: 350,
        stacked: true,
        toolbar: {
          show: true
        }
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            legend: {
              position: "bottom",
              offsetX: -10,
              offsetY: 0
            }
          }
        }
      ],
      plotOptions: {
        bar: {
          horizontal: false
        }
      },
      xaxis: {
        categories: [],
      },
      legend: {
        position: "top",
        horizontalAlign: 'center',
      },
      fill: {
        opacity: 1
      },
    };
    this.inspectionReport = {
      series: [],
      chart: {
        type: "bar",
        height: 350
      },
      colors: ['#0F3D6E', '#1F82FD'],
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: "55%",
        }
      },
      dataLabels: {
        enabled: false
      },
      stroke: {
        show: true,
        width: 2,
        colors: ["transparent"]
      },
      xaxis: {
        categories: []
      },
      fill: {
        opacity: 1
      },
      legend: {
        position: 'top',
        horizontalAlign: 'center'
      }
    };
    this.mirLogChart = {
      series: [],
      chart: {
        height: 350,
        type: "donut"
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
                  const total = w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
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
        horizontalAlign: 'center',
        fontSize: '14px',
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
        height: 350,
        type: "donut"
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
                  const total = w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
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
        horizontalAlign: 'center',
        fontSize: '14px',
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
    this.loadHeaderMir();
    this.loadHeaderFir();
    this.loadHeaderNcr()
  }



  ngOnInit() {
    this.roleName = sessionStorage.getItem('roleName');
    this.projectNo = sessionStorage.getItem('projectNumber');
    this.projectNumber = sessionStorage.getItem('projectNumber');
    this.generateYears();
    //console.log('this.roleName', this.roleName)
    this.getAllqaqcData();
    this.getEmp();
    this.getAllProjects();
    // this.getAllqaqcData();
    this.getQaqcDashboard();
    this.fetchOverallNcr();
    this.fetchOverallPjtStatus()


  }
  getEmp() {
    this.projectNumber = sessionStorage.getItem('projectNumber');

    if (this.projectNumber && this.projectNumber > 0) {

      let param = {}; // Default empty object
      const statusCode = 1;
      // if (this.projectNumber) {
      param = { ProjectId: this.projectNumber ? this.projectNumber : 0 }; // Assign param only if projectId is not empty
      // }

      this.assetService.getEmpCount(param, Apiendpoint.GetEmployeesBasedonProject).subscribe(res => {

        this.employeeCount = res.body.count;
      });
    } else {
      this.assetService.getAllmaterial({}, Apiendpoint.GetEmployeesBasedonProject).subscribe((res) => {
        //console.log('empde', res);
        this.employeeCount = res.body.count;

      })
    }


  }

  getAllProjects() {
    this.commonService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      //console.log('projects', res.body.details)
      this.projects = res.body.details;


      // const allProjects = res.body.details;
      // this.projects = [
      //   { projectName: 'Select All', projectNumber: '' },
      //   ...allProjects
      // ];
      //  this.selectedProject = '';
      // this.getAllqaqcData();


      // if(this.userRole == 'Super Admin'){
      //   this.selectedProject = this.projects[0].id;
      // }
      //console.log('projects', this.projects);
    })
  }

  getAllqaqcData() {
    //debugger;
    //    if (!this.projectNumber) {
    //   // this.toastr.warning('Please select a project to load QAQC data.', 'No Project Selected', {
    //   //   timeOut: 3000,
    //   //   positionClass: 'toast-top-right',
    //   //   progressBar: false
    //   // });
    //   return; 
    // }
    // const param = { projectId: this.selectedProject ? this.selectedProject : '' };
    const param = { projectId: this.projectNumber ? this.projectNumber : '' };
    this.commonService.getAllSiteEngineers(param, Apiendpoint.QAQCDashBoard).subscribe({
      next: (res: any) => {
        console.log("Fetched data:", res);

        if (res?.result?.body?.details?.materialReceipt) {
          const materialReceipt = res.result.body.details.materialReceipt;
          if (Array.isArray(materialReceipt) && materialReceipt.length > 0) {
            this.materialReceiptChart = {
              ...this.materialReceiptChart,
              series: [{
                name: 'Material Receipt',
                data: materialReceipt.map(item => item.count)
              }],
              // xaxis: {
              //   ...this.materialReceiptChart.xaxis,
              //   categories: materialReceipt.map(item => item.status)
              // }

            };
          } else {
            //console.warn("Empty materialReceipt data received.");
          }
        } if (res?.result?.body?.details?.mir) {
          // const mir = res.result.body.details.mir;
          const mir = res.result.body.details.mirqaqaadmin;
          if (Array.isArray(mir) && mir.length > 0) {
            // this.mirChart = {
            //   ...this.mirChart,
            //   series: [
            //     {
            //       name: "MIR",
            //       data: mir.map(item => item.count)
            //     }
            //   ],
            //   xaxis: {
            //     ...this.mirChart.xaxis,
            //     categories: mir.map(item => item.status)
            //   }
            // }
            this.mirLogChart = {
              ...this.mirLogChart,
              series: mir?.map(items => items?.count),
              labels: mir?.map(item => item?.status),
            }
          } else {
            this.mirLogChart = {
              ...this.mirLogChart,
              series: [0, 0, 0],
              labels: ["Not-Started", "In-Progress", "Completed"]
            };
          }
        } if (res?.result?.body?.details?.dpr_q_review) {
          const dpr_q_review = res.result.body.details.dpr_q_review;
          if (Array.isArray(dpr_q_review) && dpr_q_review.length > 0) {
            // console.log(dpr_q_review, 'qa/qc dpr')
            this.dprqReview.series = dpr_q_review.map(item => item.count);
            this.dprqReview.labels = dpr_q_review.map(item => item.status);

          } else {
            //console.warn("Empty materialReceipt data received.");
          }
        } if (res?.result?.body?.details?.inspectionRequest) {
          const inspectionRequest = res.result.body.details.inspectionRequest;
          if (Array.isArray(inspectionRequest) && inspectionRequest.length > 0) {
            this.inspectionRequestChart.series = inspectionRequest.map(item => item.count);
            this.inspectionRequestChart.labels = inspectionRequest.map(item => item.status);

          } else {
            //console.warn("Empty materialReceipt data received.");
          }
        } if (res?.result?.body?.details?.firQaQcAdmin) {
          // const fir = res.result.body.details.fir;
          const fir = res.result.body.details.firQaQcAdmin;
          if (Array.isArray(fir) && fir.length > 0) {
            // this.firChartOptions = {
            //   ...this.firChartOptions,
            //   series: [{
            //     name: "FIR",
            //     data: fir.map(item => item.count)
            //   }],
            //   xaxis: {
            //     ...this.firChartOptions.xaxis,
            //     categories: fir.map(item => item.status)
            //   }
            // };
            this.firLogChart = {
              ...this.firLogChart,
              series: fir?.map(items => items?.count),
              labels: fir?.map(item => item?.status),
            }
          } else {
            this.firLogChart = {
              ...this.firLogChart,
              series: [0, 0, 0],
              labels: ["Not-Started", "In-Progress", "Completed"]
            };
          }
        } if (res?.result?.body?.details?.ncr) {
          const ncr = res.result.body.details.ncr;
          if (Array.isArray(ncr) && ncr.length > 0) {
            this.ncrChartOptions = {
              ...this.ncrChartOptions,
              series: [{
                name: "NCR",
                data: ncr?.map(item => item.count)
              }],
              xaxis: {
                ...this.ncrChartOptions.xaxis,
                categories: ncr?.map(item => item.status)
              }
            };
          } else {
            //console.warn("Empty materialReceipt data received.");
          }
        }
        else {
          //console.warn("Invalid API response structure.");
        }
      },
      error: (error) => {
        this.toastr.error('Failed to fetch data. Please try again.', 'Error', {
          timeOut: 3000,
          positionClass: 'toast-top-right',
          progressBar: false
        });
      }
    });
    this.cdref.detectChanges();
  }

  materialReceiptChart: ColumnChartOptions = {
    series: [{ name: "Material Receipt", data: [] }], // Example data
    chart: {
      height: 350,
      type: "bar", // ✅ still use "bar"
      animations: { enabled: true },
      toolbar: { show: false }
    },
    plotOptions: {
      bar: {
        horizontal: false, // ✅ Makes it a column chart
        columnWidth: '50%' // Optional: controls column width
      }
    },
    dataLabels: {
      enabled: true,
      formatter: (val) => val.toString(),
      offsetY: -20,
      style: {
        fontSize: "12px",
        colors: ["#304758"]
      }
    },
    xaxis: {
      categories: ['Not-started', 'In-progress', 'Completed'],
      position: "bottom",
      labels: {
        offsetY: 0
      }
    },
    yaxis: {
      labels: {
        formatter: (val) => val.toString()
      }
    },
    title: {
      text: "",
      floating: true,
      align: "center",
      offsetY: 320,
      style: {
        color: "#444"
      }
    }
  };

  mirChart: ColumnChartOptions = {
    series: [{ name: "MIR", data: [] }],
    chart: {
      height: 350,
      type: "bar",
      animations: { enabled: true },
      toolbar: { show: false }
    },
    plotOptions: {
      bar: {
        horizontal: false, // ✅ Makes it a column chart
        columnWidth: '50%' // Optional: controls column width
      }
    },
    dataLabels: {
      enabled: true,
      formatter: (val) => val.toString(),
      offsetY: -20,
      style: { fontSize: "12px", colors: ["#304758"] }
    },
    xaxis: {
      categories: ['A', 'B', 'C', 'D'],
      position: "bottom",
      labels: { offsetY: 0 }
    },
    yaxis: {
      labels: { formatter: (val) => val.toString() }
    },
    title: {
      text: "",
      floating: true,
      align: "center",
      offsetY: 320,
      style: { color: "#444" }
    },
  };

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

  inspectionRequestChart: ChartOptions = {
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


  onProjectChange(projectNO: any) {
    console.log('thsiss', this.selectedProject)
    console.log('seelected', projectNO)
    this.projectNo = projectNO.projectnumber;
    this.projectNumber = projectNO.projectnumber;
    //console.log('Selected project:', selectedProject);
    this.getQaqcDashboard();
    this.getAllqaqcData();

    // this.getAllProjectsData();
  }


  getQaqcDashboard() {
    // const param = { projectId: this.selectedProject ? this.selectedProject : this.projectNumber};
    const param = { projetNo: this.projectNumber ? this.projectNumber : '' }
    this.commonService.getQaqc(param, Apiendpoint.QAQCManagerDashboard).subscribe((res) => {
      //console.log('res', res.body.details.projects)
      this.projects = Array.isArray(res.body.details.projects) ? res.body.details.projects : [];
      this.projectCount = res.body.details.projects.length;
      this.ncrCount = res.body.details.totalncr;
      this.ncrOpen = res.body.details.ncrOpen;
      this.ncrClosed = res.body.details.ncrClosed;
      this.mirCount = res.body.details.mirPecentage;
      this.firCount = res.body.details.firPecentage;
      this.qaqcCount = res.body.details.qaqc_enn_Count;
      // if(this.userRole == 'Super Admin'){
      //   this.selectedProject = this.projects[0].id;
      // }
      this.loadHeaderMir();
      this.loadHeaderFir();
      this.loadHeaderNcr();
    })
  }

  //#region Header charts 

  //Ncr Status charts
  loadHeaderNcr() {
    this.overAllNcr = {
      series: [this.ncrOpen ? this.ncrOpen : 0, this.ncrClosed ? this.ncrClosed : 0],
      chart: {
        type: 'pie',
        height: 210
      },
      labels: ['Open', 'Closed'],
      colors: ['#E50302', '#9CC565'],
      legend: {
        position: 'bottom',
        horizontalAlign: 'center',
        fontSize: '14px',
      },
      dataLabels: {
        // formatter: function (val: any, opts: any) {
        //   return opts.w.config.series[opts.seriesIndex];
        // },
        // style: {
        //   fontSize: '14px',
        //   colors: ['#fff']
        // }
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: 300
            },
            legend: {
              position: 'bottom',
              horizontalAlign: 'center',
              fontSize: '14px',
            },
          }
        }
      ]
    };
  }

  //Mir acceptance chart
  loadHeaderMir() {
    this.overAllMir = {
      series: this.mirCount ? [this.mirCount.toFixed(1)] : [0],
      chart: {
        type: "radialBar",
        offsetY: -20,
        height: 210
      },
      plotOptions: {
        radialBar: {
          startAngle: -90,
          endAngle: 90,
          track: {
            background: "#e7e7e7",
            strokeWidth: "100%",
            margin: 5, // margin is in pixels
            dropShadow: {
              enabled: true,
              top: 2,
              left: 0,
              opacity: 0.31,
              blur: 2
            }
          },
          dataLabels: {
            name: {
              show: false
            },
            value: {
              offsetY: -2,
              fontSize: "22px"
            }
          }
        }
      },
      fill: {
        type: "gradient",
        gradient: {
          shade: "light",
          shadeIntensity: 0.4,
          inverseColors: false,
          opacityFrom: 1,
          opacityTo: 1,
          stops: [0, 50, 53, 91]
        }
      },
      colors: ['#0f3d6e'],
      tooltip: {
        enabled: true,
        fillSeriesColor: false,
        theme: 'light', // or 'dark'
        y: {
          formatter: (val: number) => `${val}%`,
          title: {
            formatter: () => 'MIR Acceptance rate'
          }
        }
      }
    };
  }

  //Fir acceptance chart
  loadHeaderFir() {
    this.overAllFir = {
      series: this.firCount ? [this.firCount.toFixed(1)] : [0],
      chart: {
        type: "radialBar",
        offsetY: -20,
        height: 210
      },
      plotOptions: {
        radialBar: {
          startAngle: -90,
          endAngle: 90,
          track: {
            background: "#e7e7e7",
            strokeWidth: "100%",
            margin: 5, // margin is in pixels
            dropShadow: {
              enabled: true,
              top: 2,
              left: 0,
              opacity: 0.31,
              blur: 2
            }
          },
          dataLabels: {
            name: {
              show: false
            },
            value: {
              offsetY: -2,
              fontSize: "22px"
            }
          }
        }
      },
      fill: {
        type: "gradient",
        gradient: {
          shade: "light",
          shadeIntensity: 0.4,
          inverseColors: false,
          opacityFrom: 1,
          opacityTo: 1,
          stops: [0, 50, 53, 91]
        }
      },
      colors: ['#0f3d6e'],
      tooltip: {
        enabled: true,
        fillSeriesColor: false,
        theme: 'light', // or 'dark'
        y: {
          formatter: (val: number) => `${val}%`,
          title: {
            formatter: () => 'FIR Acceptance rate'
          }
        }
      }
    };
  }

  //#endregion

  //#region Main charts

  //generate last 5 years
  generateYears() {
    const currentYear = new Date().getFullYear();
    for (let i = 0; i < 5; i++) {
      this.yearCollection.push(currentYear - i);
    }
  }

  switchNcrMonth(data: any) {
    this.selectedMonth = data;
    this.fetchOverallNcr();
  }

  switchNcryear(event: any) {
    this.selectedYear = event.target.value;
    this.fetchOverallNcr()
  }

  //get all project's ncr by month and year
  fetchOverallNcr() {
    const param = {
      projectId: '',
      monthCode: this.selectedMonth?.monthCode,
      year: this.selectedYear
    };

    this.commonService.getOverallNcrStatus(param, Apiendpoint.QAQCOverallNcrStatus).subscribe({
      next: (resData: any) => {
        console.log(resData)
        if (Array.isArray(resData?.body) && resData.body.length > 0) {
          const openData: number[] = [];
          const closedData: number[] = [];
          const labelData: string[] = [];

          resData.body.forEach((project: any) => {
            const { projectnumber, details = [] } = project;
            let openCount = 0;
            let closedCount = 0;

            details.forEach((detail: any) => {
              const status = detail.status?.toLowerCase?.();
              if (status === 'open') openCount++;
              else if (status === 'closed') closedCount++;
            });

            labelData.push(projectnumber);
            openData.push(openCount);
            closedData.push(closedCount);
          });
          this.projectWiseNcr = {
            ...this.projectWiseNcr,
            series: [
              { name: 'Open', data: openData },
              { name: 'Closed', data: closedData }
            ],
            xaxis: {
              categories: labelData
            }
          };
        } else {
          this.projectWiseNcr = {
            ...this.projectWiseNcr,
            series: [],
            xaxis: { categories: [] }
          };
        }
      }
    });

  }

  //get all project's material receipt & inspection request
  fetchOverallPjtStatus() {
    let userId: any = sessionStorage.getItem('personNumberTdc')
    const param = { usedId: JSON.parse(userId) };
    this.commonService.getOverallMrStatus(param, Apiendpoint.QAQCOverallMrAndIrStatus).subscribe({
      next: (resData: any) => {
        if (resData?.body?.length > 0 && Array.isArray(resData?.body)) {
          let [openData, closeData, requested, completed, labelData]: [number[], number[], number[], number[], string[]] = [[], [], [], [], []];
          resData?.body?.forEach((val: any) => {
            openData?.push(val?.materialReceipt?.open);
            closeData?.push(val?.materialReceipt?.closed);
            requested?.push(val?.inspectionRequest?.requested);
            completed?.push(val?.inspectionRequest?.completed);
            labelData?.push(val?.projectnumber)
          });
          this.materialReceipt = {
            ...this.materialReceipt,
            series: [
              { name: "Closed", data: closeData },
              { name: "Open", data: openData },
            ],
            xaxis: {
              categories: labelData
            }
          };
          this.inspectionReport = {
            ...this.inspectionReport,
            series: [
              {
                name: "Requested",
                data: requested
              },
              {
                name: "Completed",
                data: completed
              }
            ],
            xaxis: {
              categories: labelData
            }
          }
        }
        // if (resData?.body?.details.length > 0 && Array.isArray(resData?.body?.details)) {
        //   let [openData, closeData, labelData]: [number[], number[], string[]] = [[], [], []];
        //   resData?.body?.details?.forEach((val: any) => {
        //     openData?.push(val?.projectNo);
        //     closeData?.push(val?.projectNo);
        //     labelData?.push(val?.projectNo);
        //   })
        //   this.materialReceipt = {
        //     ...this.materialReceipt,
        //     series: [
        //       { name: "Closed", data: closeData },
        //       { name: "Open", data: openData },
        //     ],
        //     xaxis: {
        //       categories: labelData
        //     }
        //   }
        // }
      }
    })
  }




  //#endregion



}








