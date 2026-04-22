import { AfterViewInit, Component, OnInit } from '@angular/core';
import { CommonService } from '../services/common.service';
import { CommonModule, DatePipe, NgClass, NgFor, NgIf, NgStyle, ViewportScroller } from '@angular/common';
import { Apiendpoint } from '../api/apiendpoint';
import { FormsModule } from '@angular/forms';
import { NgApexchartsModule } from 'ng-apexcharts';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import {
  ApexNonAxisChartSeries,
  ApexChart,
  ApexPlotOptions,
  ApexLegend,
} from 'ng-apexcharts';
import { Router } from '@angular/router';
import { DprDashboardComponent } from '../dpr-dashboard/dpr-dashboard.component';
import { DprService } from '../services/dpr.service';
import { CommonDashboardComponent } from '../common-dashboard/common-dashboard.component';
import { FirService } from '../services/fir.service';
import { Location } from '@angular/common';

export type donutChartOption = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;

  responsive: ApexResponsive[];
  plotOptions: ApexPlotOptions;
  labels: any;
  legend: ApexLegend;
  colors: string[]
};
export interface ChartOptionsbar {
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

export type mirLog = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  plotOptions: ApexPlotOptions;
  responsive: ApexResponsive[];
  labels: any;
  legend: ApexLegend;
  colors: string[]
};


interface ChartOptions {
  chart: any;
  series: number[];
  labels?: any;
  dataLabels?: any;
  plotOptions?: any;
  fill?: any;
  colors?: string[];
  legend?: any;
  stroke?: any;
  title?: any;
  tooltip?: any;
  xaxis?: any;
  yaxis?: any;
}

export type firLog = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  plotOptions: ApexPlotOptions;
  responsive: ApexResponsive[];
  labels: any;
  legend: ApexLegend;
  colors: string[]
};

export type progressLog = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  labels: string[];
  plotOptions: ApexPlotOptions;
  colors?: string[];
  stroke?: any;
  legend?: ApexLegend;
  responsive?: ApexResponsive[];
};

@Component({
  selector: 'app-pd-dashboard',
  standalone: true,
  imports: [NgStyle, NgFor, FormsModule, NgApexchartsModule, DatePipe, NgClass, DprDashboardComponent, NgIf, CommonModule],
  templateUrl: './pd-dashboard.component.html',
  styleUrl: './pd-dashboard.component.scss'
})
export class PdDashboardComponent implements OnInit , AfterViewInit {

  headerCardList: any[] = [

    {
      cardName: 'DPR Posted',
      cardIcon: 'fas fa-paper-plane',
      cardValue: 'dprPostedCount',
      cardColor: 'linear-gradient(to right, #FCE4EC, #F8BBD0)',
      textColor: '#000',
      link: '/activityProgress',
      type:''
    },
    {
      cardName: 'MIR Posted',
      cardIcon: 'fas fa-archive',
      cardValue: 'mirOverallCount',
      cardColor: 'linear-gradient(to right, #FFF3E0, #FFCC80)',
      textColor: '#000',
      link: '/materialApproval',
      type:''
    },
    {
      cardName: 'FIR Posted',
      cardIcon: 'fas fa-file-signature',
      cardValue: 'firOverallCount',
      cardColor: 'linear-gradient(to right, #E8F5E9, #A5D6A7)',
      textColor: '#000',
      link: '/qaqcManagerfir',
      type:''
    },
    {
      cardName: 'Project Employee Count',
      cardIcon: 'fas fa-users',
      cardValue: 'totalEmployees',
      cardColor: 'linear-gradient(to right, #FFFDE7, #FFF176)',
      textColor: '#000',
      link: '/emplist',
      type:'All'
    },
    {
      cardName: 'In-Direct Employee Count',
      cardIcon: 'fas fa-user-friends',
      cardValue: 'indirectEmployees',
      cardColor: 'linear-gradient(to right, #E0F7FA, #80DEEA)',
      textColor: '#000',
      link: '/emplist',
      type:'in-direct'
    },
    {
      cardName: 'Direct Employee Count',
      cardIcon: 'fas fa-user-check',
      cardValue: 'directEmployees',
      cardColor: 'linear-gradient(to right, #E1F5FE, #81D4FA)',
      textColor: '#000',
      link: 'emplist',
      type:'direct'
    },
    {
      cardName: 'Engineer Employee Count',
      cardIcon: 'fas fa-hard-hat',
      cardValue: 'enggEmployees',
      cardColor: 'linear-gradient(to right, #F3E5F5, #CE93D8)',
      textColor: '#000',
      link: '/emplist',
        type:'engineer'
    },
    {
      cardName: 'Management Employee Count',
      cardIcon: 'fas fa-user-tie',
      cardValue: 'managementEmployees',
      cardColor: 'linear-gradient(to right, #E8EAF6, #9FA8DA)',
      textColor: '#000',
      link: '/emplist',
        type:'management'
    },
    {
      cardName: 'UnAssigned Workforce',
      cardIcon: 'fas fa-user-slash',
      cardValue: 'unAssignedEmmployees',
      cardColor: 'linear-gradient(to right, #FFF8E1, #FFECB3)',
      textColor: '#000',
      link: 'emp/mapping',
        type:''
    },
    {
      cardName: 'Total Activity',
      cardIcon: 'fas fa-tasks',
      cardValue: 'activityCount',
      cardColor: 'linear-gradient(to right, #E3F2FD, #BBDEFB)',
      textColor: '#000',
      link: '/activity',
        type:''
    },
    {
      cardName: 'UnAssigned Activities',
      cardIcon: 'fas fa-ban',
      cardValue: 'unAssignedBoqActivity',
      cardColor: 'linear-gradient(to right, #FBE9E7, #FFAB91)',
      textColor: '#000',
      link: '/taskmanagement',
      type:''
    },
    {
      cardName: 'NCR Count',
      cardIcon: 'bi bi-exclamation-triangle-fill',
      cardValue: 'ncrCount',
      cardColor: 'linear-gradient(to right, #FFCDD2, #EF5350)',
      textColor: '#000',
      link: 'ncr',
        type:''
    },
    {
      cardName: 'Planned Progress',
      cardIcon: 'bi bi-calendar-check',
      cardValue: 'plannedProgress',
      cardColor: 'linear-gradient(to right, #E3F2FD, #64B5F6)',
      textColor: '#000',
      link: '/boqschedule',
        type:''
    },
    {
      cardName: 'Actual Progress',
      cardIcon: 'bi bi-graph-up-arrow',
      cardValue: 'actualProgress',
      cardColor: 'linear-gradient(to right, #E8F5E9, #66BB6A)',
      textColor: '#000',
      link: '/boqschedule',
        type:''
    },
    {
      cardName: 'Contract Value',
      cardIcon: 'bi bi-cash',
      cardValue: 'totalBoqContractAmount',
      cardColor: 'linear-gradient(to right, #FFF3E0, #FB8C00)',
      textColor: '#000',
      link: '/ipa-ipc-summary',
        type:''
    },
    {
      cardName: 'Billed Value',
      cardIcon: 'bi bi-cash',
      cardValue: 'billedValue',
      cardColor: 'linear-gradient(to right, #FCE4EC, #D81B60)',
      textColor: '#000',
      link: '/ipa-ipc-summary',
        type:''
    }
  ];


  dashboardCount: any = {};
  projectNumber: number | string = '';
  projectList: any[] = [];
  boqChartOption!: donutChartOption;
  siteEngineerActChartOption!: donutChartOption;
  activityStatusChartOption!: ChartOptions;
  mirLog!: mirLog;
  firLogChart!: firLog;
  tableData: any[] = [];
  siteEngineerList: any[] = [];
  selectedEngineerId: number | string = '';
  firValueChart!: progressLog;
  firQtyChart!: progressLog
  billedValueChart!: progressLog;
  earnedValueCharts!: ChartOptionsbar;
  collectionValues: any;
  projectContectValue: any;;
  mirInprogress = 0;
  mirCompleted = 0;
  firInprogress = 0;
  firCompleted = 0;
  boqContractValue!: number;




  constructor(private commonService: CommonService,private viewport: ViewportScroller,
    private location: Location, private router: Router, private dprService: DprService, private firService: FirService,) {
    this.initAllChart();
  }

  ngOnInit(): void {
    this.viewport.scrollToPosition([0, 0]);
    this.getAllProject();
  }
  ngAfterViewInit(): void {
  }
downloadPdf(): void {

  const element = document.getElementById('dashboardPdf');
  if (!element) return;

  element.classList.add('pdf-mode');

  const originalOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';

  html2canvas(element, {
    scale: 2,
    useCORS: true,
    windowWidth: element.scrollWidth,
    windowHeight: element.scrollHeight
  }).then(canvas => {

    document.body.style.overflow = originalOverflow;
    element.classList.remove('pdf-mode');

    const imgData = canvas.toDataURL('image/png');

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const padding = 15; // ✅ padding on all 4 sides (mm)

    const usableWidth = pageWidth - padding * 2;
    const usableHeight = pageHeight - padding * 2;

    const imgHeight = (canvas.height * usableWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = padding;

    // ✅ First page
    pdf.addImage(
      imgData,
      'PNG',
      padding,
      position,
      usableWidth,
      imgHeight
    );

    heightLeft -= usableHeight;

    // ✅ Remaining pages
    while (heightLeft > 0) {
      pdf.addPage();
      position = heightLeft - imgHeight + padding;

      pdf.addImage(
        imgData,
        'PNG',
        padding,
        position,
        usableWidth,
        imgHeight
      );

      heightLeft -= usableHeight;
    }

    pdf.save('dashboard.pdf');
  });
}




  //#region Projects List

  //get all project information
  getAllProject() {
    this.commonService.fetchAllProjects({}, Apiendpoint.getAllProjects).subscribe((res) => {
      this.projectList = res.body?.details;
      this.projectNumber = history.state.id ? history.state.id : '';
      this.getDashboardCount();
      this.loadAllDashInfo()
    })
  }

  //get all project information by projec id
  swtichPjt() {
    this.getDashboardCount();
    this.loadAllDashInfo()
  }

  //#endregion

  //#region Dashboard count

  //get all dashboard count for pd
  getDashboardCount() {
    // this.projectNumber = history.state.id ? history.state.id : '';
    this.commonService.getAllPDCount(Apiendpoint.pdDashboardCount, this.projectNumber).subscribe((res: any) => {
      this.dashboardCount = res.body;
      this.dashboardCount.mirOverallCount = (res.body.mirInprogress || 0) + (res.body.mirCompleted || 0) + (res.body.material_NotStart || 0);
      this.dashboardCount.firOverallCount = (res.body.firInprogress || 0) + (res.body.firCompleted || 0) + (res.body.firNot_Started || 0)
      // this.dashboardCount.plannedProgress = history.state.planned;
      // this.dashboardCount.actualProgress = history.state.actual;
      this.mirInprogress = this.dashboardCount?.mirInprogress;
      this.mirCompleted = this.dashboardCount?.mirCompleted;
      this.firCompleted = this.dashboardCount?.firCompleted;
      this.firInprogress = this.dashboardCount?.firInprogress

      console.log(this.dashboardCount, res)
    })
  }

  loadAllDashInfo() {
    this.getSiteEngineerList();
    this.getAllSEActivity();
    this.getMirCount();
    this.getFirCounts();
    this.getFirIPCValue();
    this.getAllDprDetails();
    this.getAllBoqInfo();
  }

  //#endregion

  //#region Assigned Activity

  //get all site engineer list 
  getSiteEngineerList() {
    const proNo = this.projectNumber ? this.projectNumber : sessionStorage.getItem('projectNumber');
    const cmId = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    const param = { projectNo: this.projectNumber, ConstructionManagerId: role == 'Construction Manager' ? cmId : '' }
    this.commonService.getAllSiteEngineers2SIteEng(param, Apiendpoint.SiteEngineerDropdown).subscribe((res: any) => {
      this.siteEngineerList = res.body.details;
      this.selectedEngineerId = this.selectedEngineerId || '';
      this.getDPRDashBoardDetails(this.selectedEngineerId);
    });
  }

  getDPRDashBoardDetails(empId: any): void {
    const pdId = sessionStorage.getItem('personNumberTdc');
    const params = { EmpId: empId || pdId, projectNo: this.projectNumber, cmId: '' };
    this.dprService.getDPRDashBoardDetailsforCm(params, Apiendpoint.DPRGetDPRDashBoardDetails_ForWeb).subscribe({
      next: (data: any) => {
        if (!data?.body?.details?.kpiList) {
          return;
        }
        const kpiList = data.body.details.kpiList;
        // Update chart data from KPI list
        this.activityStatusChartOption = {
          ...this.activityStatusChartOption,
          series: [
            kpiList.find((kpi: any) => kpi.status === 'Pending')?.count || 0,
            kpiList.find((kpi: any) => kpi.status === 'In Progress')?.count || 0,
            kpiList.find((kpi: any) => kpi.status === 'Completed')?.count || 0,
            kpiList.find((kpi: any) => kpi.status === 'Forecast')?.count || 0
          ]
        }
      },
      error: (err) => {
      }
    });
  }

  onEngineerChange(selectedEngineerId: number | string) {
    this.selectedEngineerId = selectedEngineerId;
    if (selectedEngineerId === 0) {
      this.getDPRDashBoardDetails(selectedEngineerId);
    } else {
      this.getDPRDashBoardDetails(selectedEngineerId);
    }
  }

  //#endregion

  //#region MIR Count 

  getMirCount() {
    const cm = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleId');
    const param = { status: status, projectNo: this.projectNumber, cmId: role == '3' ? cm : '', statuscode: role == '3' ? 1 : 2 };
    this.commonService.getAllmirrecipetStatus(param, Apiendpoint.MaterialReceipt).subscribe(
      (res: any) => {
        if (res?.body?.details) {
          this.mirLog = {
            ...this.mirLog,
            series: [res?.body?.mir_NotStart, res?.body?.mirinProgress, res?.body?.mirCompleted],
            labels: ["Not Started", "In Progress", "Completed"]
          };
        }
      },
    );
  }

  //#endregion

  //#region FIR Count

  getFirCounts() {
    const cm = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleId');
    const param = { Status: 'i', projectNo: this.projectNumber, cmId: role == '3' ? cm : '', statuscode: role == '3' ? 1 : 2 };
    this.commonService.getAllFirStatus(param, Apiendpoint.GetAllFIRDetailsBasedOnStatus).subscribe((res: any) => {
      this.firLogChart = {
        ...this.firLogChart,
        series: [res?.body?.fir_NotStarted, res?.body?.firinprogress, res?.body?.fir_completed],
        labels: ["Not Started", "In Progress", "Completed"]
      };
    })
  }

  getFirIPCValue() {
    // const projectNo = sessionStorage.getItem('projectNumber');
    this.commonService.getIpcFirValue(Apiendpoint.firIpcValue, this.projectNumber).subscribe((res: any) => {
      this.collectionValues = res.body;
      this.boqContractValue = res.body.contractValue;
      setTimeout(() => {
        this.dashboardCount.contractValue =
          ((Number(res?.body?.contractValue) || 0) / 1_000_000).toFixed(2) + ' M';
      }, 500)
      this.projectContectValue = res.body.contractValue;
      const firCount = res.body.totalFIRQuantifiedValue + res.body.mobilizationFIRContractValue;
      const withFirCount = this.calculatePercentage(res.body.totalFIRQuantifiedValue, res.body.contractValue);
      const withoutFirCount = this.calculatePercentage(res.body.mobilizationFIRContractValue, res.body.contractValue);
      const firPercentage = this.calculatePercentage(firCount, res.body.contractValue);
      const ipcPercentage = this.calculatePercentage(res.body.totalIPCContractValue, res.body.contractValue);
      const mobFIRCOunt = this.calculatePercentage(res.body.mobilizationFIRContractValue, res.body.contractValue);
      const firQty = this.calculatePercentage(res.body.totalFirQuantifiedQty, res.body.totalBoqQtyEachProject)
      const earnedValue = res.body.earnedValue;
      const billedValue = res.body.totalIPCContractValue;
      this.firValueChart = {
        ...this.firValueChart,
        series: [withFirCount, withoutFirCount]
      };
      this.billedValueChart = {
        ...this.billedValueChart,
        series: [ipcPercentage]
      }
      this.firQtyChart = {
        ...this.firQtyChart,
        series: [firQty]
      }
      this.earnedValueCharts.series = [

        { data: [earnedValue, billedValue] },

      ];
      // this.earnedValueCharts = {
      //   ...this.earnedValueCharts,
      //   series : [earnedValue,billedValue]
      // }
    })
  }

  //#endregion

  //#region SE Activity

  //get all site engineer Activity
  getAllSEActivity() {
    const params = {
      userId: Number(sessionStorage.getItem('loggedInUser'))
    };
    const role = sessionStorage.getItem('roleName');
    const id = sessionStorage.getItem('personNumberTdc');
    console.log(this.projectNumber)
    const param = { projectId: this.projectNumber, cmId: role == 'Construction Manager' ? id : '' };
    this.commonService.getAllSiteEngineersforcm(param, Apiendpoint.getAllSiteEngineers).subscribe((res: any) => {
      const siteEngData = res.body?.details ?? [];
      setTimeout(() => {
        this.siteEngineerActChartOption = {
          ...this.siteEngineerActChartOption,
          labels: siteEngData.length ? siteEngData.map((val: any) => val.name) : [''],
          series: siteEngData.length ? siteEngData.map((val: any) => val.activityCount) : [0],
          colors: siteEngData.length ? ['#00E396', '#FF4560', '#00B8D4', '#72BAA9', '#7E5CAD'] : ['#FFF']
        };
      }, 500)
    });
  }

  //#endregion

  //#region Boq Chart

  //get all Boq information by project id
  getAllBoqInfo() {
    const param = { projectId: this.projectNumber }
    this.commonService.getAllSiteEngineers(param, Apiendpoint.GetAll_QS_BOQ_List).subscribe((res) => {
      if (res) {
        this.boqChartOption = {
          ...this.boqChartOption,
          series: [res.body.yetToStartCount || 0, res.body.inProgressCount || 0, res.body.workCompletedCount || 0]
        }
      }
    });
  }

  //Boq navigation
  navigateByBoqType(index: any) {
    let queryParams: any = {};
    if (index == -1) {
      queryParams = { status: 'all' }
    }
    else {
      switch (index) {
        case 0:
          queryParams = { status: 'yet-to-start' };
          break;
        case 1:
          queryParams = { status: 'in-progress' };
          break;
        case 2:
          queryParams = { status: 'completed' };
          break;
        default:
          queryParams = {};
      }
    }
    this.router.navigate(['/boq'], { queryParams, state: { projectId: this.projectNumber ? this.projectNumber : '' } });
  }

  //#endregion

  //#region DPR Posted

  //get all dpr post list by site engineer
  getAllDprDetails() {
    const Id = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    const param = { projectId: this.projectNumber, cmId: role == 'Construction Manager' ? Id : '', statuscode: 1 };
    this.commonService.getAllSiteEngineersdpr(param, Apiendpoint.dprPosted).subscribe((res: any) => {
      if (res) {
        this.tableData = res.body?.details ?? [];
      }
    });
  }

  isBeforeYesterday(date: string | Date): boolean {
    const inputDate = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    inputDate.setHours(0, 0, 0, 0);
    yesterday.setHours(0, 0, 0, 0);
    return inputDate < yesterday;
  }

  //#endregion

  //#endregion Navigations
  navigateCardPage(routerLink: string,type:any) {
    if (!routerLink) return;
    let state = { projectId: this.projectNumber ,type:type};
    this.router.navigate([routerLink], { state });
  }

  //#endregion


  //#region Init Chart



  // Init all pd chart
  initAllChart() {
    this.activityStatusChartOption = {
      chart: {
        type: 'donut',
        height: 285,
      },
      series: [0, 0, 0, 0],
      dataLabels: {
        enabled: true
      },
      labels: ['Pending', 'In Progress', 'Completed', 'Forecast'],
      plotOptions: {
        pie: {
          donut: {
            size: '65%',
            labels: {
              show: true,
              total: {
                show: true,
                label: 'Total',
                formatter: (w: any) => {
                  const total = w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
                  return `${total}`;
                }
              },
            }
          }
        }
      },
      fill: {
        opacity: 1
      },
      colors: ['#28C76F', '#EA5455', '#00CFE8', '#6C757D'],
      legend: {
        position: 'bottom',
        show: true,
        horizontalAlign: 'center',
        fontSize: '12px',
        labels: {
          useSeriesColors: true
        },
      },
      stroke: {
        show: true,
        width: 1,
        colors: ['#fff'],
      }
    };

    this.boqChartOption = {
      series: [0, 0, 0],
      chart: {
        height: 285,
        type: "donut",
        events: {
          dataPointSelection: (event, chartContext, config) => {
            const selectedIndex = config.dataPointIndex;
            this.navigateByBoqType(selectedIndex);
          },
        },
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
                label: 'Total BOQ',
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
        show: true,
        horizontalAlign: 'center',
        fontSize: '12px',
        labels: {
          useSeriesColors: true
        },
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

    this.siteEngineerActChartOption = {
      series: [0],
      chart: {
        height: 285,
        type: "donut",
      },
      labels: [""],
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
      colors: ['#00E396', '#FF4560', '#00B8D4', '#72BAA9', '#7E5CAD'],
      legend: {
        position: 'bottom',
        show: true,
        horizontalAlign: 'center',
        fontSize: '12px',
        labels: {
          useSeriesColors: true
        },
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

    this.mirLog = {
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

    this.firValueChart = {
      series: [0, 0],
      chart: {
        height: 285,
        type: 'radialBar'
      },

      colors: [
        '#28C76F', // Green
        '#EA5455'
      ],

      plotOptions: {
        radialBar: {
          hollow: {
            size: '65%'
          },

          track: {
            background: '#f2f2f2',
            strokeWidth: '100%'
          },

          // dataLabels: {
          //   name: {
          //     show: true,
          //     fontSize: '14px',
          //     color: '#6C757D',
          //     offsetY: 30
          //   },
          //   value: {
          //     offsetY: -10,
          //     fontSize: '28px',
          //     fontWeight: '600',
          //     color: '#28C76F',
          //     formatter: (val: number) => `${val}%`
          //   },
          //   total: {
          //     show: true,
          //     label: 'Completion',
          //     fontSize: '16px',
          //     fontWeight: 600,
          //     color: '#6C757D',

          //     formatter: function (w) {
          //       const total : any = w.globals.seriesTotals.reduce(
          //         (a : any, b : any) => a + b,
          //         0
          //       );
          //       return `${total}%`;
          //     }
          //   }
          // }
      dataLabels: {
  name: {
    show: true,
    fontSize: '14px',
    color: '#6C757D',
    offsetY: 30
  },
  value: {
    offsetY: -10,
    fontSize: '28px',
    fontWeight: '600',
    color: '#28C76F',
    formatter: (val: number) => val === 0 ? '0%' : `${val.toFixed(2)}%`
  },
  total: {
    show: true,
    label: 'Completion',
    fontSize: '16px',
    fontWeight: 600,
    color: '#6C757D',

    formatter: function (w) {
      const total: any = w.globals.seriesTotals.reduce(
        (a: any, b: any) => a + b,
        0
      );
      return total === 0 ? '0%' : `${total.toFixed(2)}%`;
    }
  }
}
        }
      },

      labels: ['Completion'],

      stroke: {
        lineCap: 'round' // ✅ correct for radialBar
      }
    };


    this.billedValueChart = {
      series: [0],
      chart: {
        height: 285,
        type: 'radialBar'
      },

      colors: [this.getColorByValue(70)],

      plotOptions: {
        radialBar: {
          hollow: {
            size: '65%'
          },

          track: {
            background: '#f2f2f2',
            strokeWidth: '100%'
          },

          dataLabels: {
            name: {
              show: true,
              fontSize: '14px',
              color: '#6C757D',
              offsetY: 30
            },
            value: {
              offsetY: -10,
              fontSize: '28px',
              fontWeight: '600',
              color: '#28C76F',
              formatter: (val: number) => `${val}%`
            }
          }
        }
      },

      labels: ['Completion'],

      stroke: {
        lineCap: 'round' // ✅ correct for radialBar
      }
    };
    this.earnedValueCharts = {
      series: [
        { name: "Earned Value", data: [] },
        { name: "Billed Value", data: [] },
      ],
      chart: {
        type: "bar",
        height: 300,
        // width: 450,
        toolbar: { show: false }
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: "40%",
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
        categories: ["Earned Value", "Billed Value"]
      },
      yaxis: {
        title: {
          text: "Earned Value/Billed Value"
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

    this.firQtyChart = {
      series: [0],
      chart: {
        height: 285,
        type: 'radialBar'
      },

      colors: [this.getColorByValue(70)],

      plotOptions: {
        radialBar: {
          hollow: {
            size: '65%'
          },

          track: {
            background: '#f2f2f2',
            strokeWidth: '100%'
          },

          dataLabels: {
            name: {
              show: true,
              fontSize: '14px',
              color: '#6C757D',
              offsetY: 30
            },
            value: {
              offsetY: -10,
              fontSize: '28px',
              fontWeight: '600',
              color: '#28C76F',
              formatter: (val: number) => `${val}%`
            }
          }
        }
      },

      labels: ['Completion'],

      stroke: {
        lineCap: 'round' // ✅ correct for radialBar
      }
    };

  }

  private getColorByValue(value: number): string {
    if (value >= 75) return '#28C76F';
    if (value >= 50) return '#00CFE8';
    if (value >= 25) return '#FF9F43';
    return '#EA5455';
  }

  calculatePercentage(value: number, total: number): number {
    if (!total || total === 0) {
      return 0;
    }
    return +((value / total) * 100).toFixed(2);
  }

  goBack() {
    sessionStorage.removeItem('projectNumber')
    this.location.back();
  }

  get isPdLogin() {
    return sessionStorage.getItem('roleName') === 'Project Director'
  }

  //#endregion








}
