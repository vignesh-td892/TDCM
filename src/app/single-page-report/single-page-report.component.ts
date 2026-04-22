
import { CommonService } from './../services/common.service';
import { Component, ViewChild, ElementRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgApexchartsModule } from 'ng-apexcharts';
import autoTable from 'jspdf-autotable';
import { ChangeDetectorRef } from '@angular/core';
import { NgZone } from '@angular/core';
import {
  ApexXAxis,
  ApexPlotOptions,
  ApexDataLabels
} from 'ng-apexcharts';
import * as html2pdf from 'html2pdf.js';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Apiendpoint } from '../api/apiendpoint';
import { Subscription } from 'rxjs';
interface ProjectSummary {
  totalWeightage: number;
  totalExecutedWeightage: number;
  totalRemainingWeightage: number;
}


@Component({
  selector: 'app-single-page-report',
  standalone: true,
  imports: [CommonModule, NgApexchartsModule],
  templateUrl: './single-page-report.component.html',
  styleUrls: ['./single-page-report.component.scss']
})

export class SinglePageReportComponent implements OnInit {
  
GetClientAmountReceived:any
  count: any;
  boqChart: any;
  charts: any[] = [];
  delaydetails:any;
  plannedandearned:any
  earnvalueandsvnqty:any
  spiQuantity:any
  projectNameShowPdf: any;
  scheduledTasks: Subscription[] = [];  // Track scheduled tasks for cleanup
  isLoaded: any;

    ngOnInit() {
    this.role = sessionStorage.getItem('roleName');
    this.projectId = sessionStorage.getItem('projectNumber') ;
    this.loadProjectDetails();
    this.activityOverview();
    this.employeeOverview();
    this.mirAndFiroverview();
     this.sCurveGraph();
       this.loadDprOverview();
       this.loadDprSiteengOverview();
       this.loadDprperformanceOverview();
       this.varientcount();
       this.boqschedule();
       this.GetBoqForecastTillDate();
       this.buildPaymentOutstanding()
  }
  @ViewChild('reportContent') reportContent!: ElementRef;

  chartHeight = 230;
  today = new Date();
  role: any;
  projectId: any;
  projectNumber: any;
  personNumber: any;
  planEarnChart: any;
  proj: any = {};
  dprTableData: any[] = [];
  delaytabledate:any[]=[]
  dprsiteEngineerData: any[] = [];
  delayQuantity: any;
  performanceData: any[] = [];
  grandExecutedWeightage = 0;
  grandRemainingWeightage = 0;
  totalweightage: ProjectSummary = {
  totalWeightage: 0,
  totalExecutedWeightage: 0,
  totalRemainingWeightage: 0,
};
  reportDate: any;


  // Project & Activity Data
  projectDetails: any = {};
  activity: any = {};
  dpr: any = {};
  mir: any = {};
  bo:any={}
  fir: any = {};
  manpower: any = {};

  planearn:any={};
  ipc: any = {};
  ncr: any = {};

  // Charts
  progressChart: any;
  activityChart: any;
  dprChart: any;
  mirChart: any;
  firChart: any;
  manpowerChart: any;
  ipcChart: any;
  
  ncrChart: any;
  totalExecutedWeightage = 0;
  totalRemainingWeightage = 0;
  totalDprCounts = 0;
  // Common Chart Settings
  private baseChartOptions = {
    // animations: { enabled: false },
    toolbar: { show: false },
    fontFamily: 'Arial',
   
  zoom: { enabled: false },

  // 🔥 WAVE STYLE DARK BACKGROUND
  background: '#2f3349',

  // 🔥 Make all axis + legend text white
  foreColor: '#ffffff',

  // 🔥 Light grid like curve design
  grid: {
    borderColor: 'rgba(255,255,255,0.15)',
    strokeDashArray: 4
  },

  animations: {
    enabled: true,
    easing: 'easeinout',
    speed: 800
  }
  };
  

  private topBarLabels: ApexDataLabels = {
    enabled: true,
    offsetY: -20,
    style: { fontSize: '12px', fontWeight: 'bold', colors: ['#ffffff'] },
    formatter: (val: number) => val.toString()
  };

 private rightBarLabels: ApexDataLabels = {
  enabled: true,
  offsetX: 10,
  style: {
    colors: ['#ffffff'],
    fontSize: '12px',
    fontWeight: 600
  },
  formatter: (val: number) => val.toString()
};

  private topBarPlot: ApexPlotOptions = {
    bar: { columnWidth: '55%', dataLabels: { position: 'top' } }
  };

  constructor(private commonService: CommonService, private ctr:ChangeDetectorRef,private ngZone: NgZone) {}



  // =================== Helper Functions ===================
  private hasData(series: number[]): boolean {
    return series.some(val => val > 0);
  }

  private getNoDataOptions() {
    return {
      text: 'No Data Available',
      align: 'center',
      verticalAlign: 'middle',
      style: { color: 'red', fontSize: '14px', fontWeight: 'bold' }
    };
  }

  // =================== Initialize Charts ===================
private initCharts() {

  // =================== Activity Chart ===================
  const act = this.activity || {};

const actSeries = [
  act.completed || 0,
  act.inProgress || 0,
  act.pending || 0,
  act.overdueInProgress || 0,
  act.overduePending || 0,
  act.completedLate || 0,
  act.assigned || 0,
  act.unassigned || 0
];

//  IMPORTANT – dynamic axis scaling
const maxActValue = Math.max(...actSeries);
const actAxisMax = maxActValue * 1.15;

this.activityChart = {
  series: this.hasData(actSeries)
    ? [{ name: 'Activities', data: actSeries }]
    : [],
  chart: {
    ...this.baseChartOptions,
    type: 'bar',
    height: 220
  },
  plotOptions: {
    bar: {
      horizontal: true,
      barHeight: '55%',
      dataLabels: {
        enabled: true,
  style: {
    colors: ['#ffffff']   // 🔥 values 5, 0, 185 white
  },
  formatter: function (val: number) {
    return val;
  }
      }
    }
  },
  
  dataLabels: this.rightBarLabels,
  xaxis: {
    categories: [
      'Completed',
      'In Progress',
      'Pending',
      'Overdue In Progress',
      'Overdue Pending',
      'Completed Late',
      'Assigned',
      'Unassigned'
    ],
    min: 0,
    max: actAxisMax
  },
  grid: {
    padding: {
      right: 40
    }
  },
  noData: this.getNoDataOptions()
};

  // =================== DPR Chart ===================
  const d = this.dpr || {};
  const dprSeries = [d.posted || 0, d.pending || 0, d.delayed || 0, d.onTime || 0, d.performance || 0];
  this.dprChart = {
    series: this.hasData(dprSeries) ? [{ name: 'DPR', data: dprSeries }] : [],
    chart: { ...this.baseChartOptions, type: 'bar' as const, height: this.chartHeight },
    plotOptions: this.topBarPlot,
    dataLabels: this.topBarLabels,
    xaxis: { categories: ['Posted','Pending','Delayed','On Time','Performance %'] } as ApexXAxis,
    noData: this.getNoDataOptions()
  };

  // =================== BOQ Chart (Horizontal) ===================
  const Boqs=this.bo ||{}


  // =================== MIR Chart (Horizontal) ===================
  const m = this.mir || {};
  const mirSeries = [m.materialReceived || 0, m.inProgress || 0, m.completed || 0, m.pending || 0, m.overdue || 0];
  const maxMirValue = Math.max(...mirSeries);
  const mirAxisMax = maxMirValue + (maxMirValue * 0.2);
  this.mirChart = {
    series: this.hasData(mirSeries) ? [{ name: 'MIR', data: mirSeries }] : [],
    chart: { ...this.baseChartOptions, type: 'bar' as const, height: this.chartHeight },
    plotOptions: {
  bar: {
    horizontal: true,
    dataLabels: { position: 'top' }
  }
},
dataLabels: this.rightBarLabels,
  grid: {
    padding: {
      right: 30
    }
  },
    xaxis: { categories: ['Received','In Progress','Completed','Pending','Overdue'] , min: 0,   max: mirAxisMax   } as ApexXAxis,
    noData: this.getNoDataOptions()
  };

  // =================== FIR Chart ===================
  const f = this.fir || {};
  const firSeries = [f.firTotalScheduled || 0, f.firInProgress || 0, f.firCompleted || 0, f.firPending || 0, f.firOverdue || 0];
  this.firChart = {
    series: this.hasData(firSeries) ? [{ name: 'FIR', data: firSeries }] : [],
    chart: { ...this.baseChartOptions, type: 'bar' as const, height: this.chartHeight }, // vertical bars
plotOptions: this.topBarPlot,
dataLabels: this.topBarLabels,
    xaxis: { categories: ['Scheduled','In Progress','Completed','Pending','Overdue'], labels: { rotate: -30, style: { fontSize: '12px' } } } as ApexXAxis,
    noData: this.getNoDataOptions()
  };

  // =================== Manpower Chart ===================
  const emp = this.manpower || {};
  const empSeries = [emp.direct || 0, emp.indirect || 0, emp.Engg || 0, emp.Mgmt || 0];
  this.manpowerChart = {
    series: this.hasData(empSeries) ? [{ name: 'Manpower', data: empSeries }] : [],
    chart: { ...this.baseChartOptions, type: 'bar' as const, height: this.chartHeight },
    plotOptions: this.topBarPlot,
    dataLabels: this.topBarLabels,
    xaxis: { categories: ['Direct','Indirect','Engg','Mgmt'] } as ApexXAxis,
    noData: this.getNoDataOptions()
  };

// ================= IPC DONUT CHART =================



const i = this.projectDetails || {};


const total = parseFloat(
  (i.ContractValue || '0').toString().replace(/[^0-9.]/g, '')
) || 0;

const claimed = parseFloat(
  (i.claimedValue || '0').toString().replace(/[^0-9.]/g, '')
) || 0;

const remaining = Math.max(total - claimed, 0);

this.ipcChart = {
  series: total > 0 ? [claimed, remaining] : [],
  chart: {
    ...this.baseChartOptions,
    type: 'donut',
    height: 240
  },
  labels: ['Claimed', 'Remaining'],
  plotOptions: {
    pie: {
      donut: {
        size: '80%',
        labels: {
          show: true,
          total: {
            show: true,
            label: 'Total',
            formatter: () => `${total.toFixed(2)} M`
          }
        }
      }
    }
  },
  dataLabels: {
    enabled: true,
    formatter: (val: number, opts: any) => {
      const value = opts.w.config.series[opts.seriesIndex];
      return `${value.toFixed(2)} M`;
    }
  },
  legend: { position: 'bottom' },
  tooltip: {
    y: {
      formatter: (val: number) => `${val.toFixed(2)} M`
    }
  },
  noData: this.getNoDataOptions()
};
  // =================== NCR Chart (Horizontal) ===================
  const n = this.ncr || {};
  const ncrSeries = [n.ncR_Open || 0, n.ncR_Closed || 0, n.ncR_InProgress || 0, n.ncR_Overdue || 0,n.ncR_Pending || 0];
  const maxNcrValue = Math.max(...ncrSeries);
  const ncrAxisMax = maxNcrValue + (maxNcrValue * 0.2);
  this.ncrChart = {
    series: this.hasData(ncrSeries) ? [{ name: 'NCR', data: ncrSeries }] : [],
    chart: { ...this.baseChartOptions, type: 'bar' as const, height: this.chartHeight },
    plotOptions: {
  bar: {
    horizontal: true,
    dataLabels: { position: 'top' }
  }
},
dataLabels: this.rightBarLabels,
  grid: {
    padding: {
      right: 30
    }
  },
xaxis: { categories: ['Open','Closed','In Progress','Overdue','Pending'], min: 0,    max: ncrAxisMax ,labels: { style: { fontSize: '12px' } } } as ApexXAxis,
    noData: this.getNoDataOptions()
  };
}
async exportToPDF() {
  try {

    const { jsPDF } = await import('jspdf');
    const html2canvas = (await import('html2canvas')).default;

    const pdf = new jsPDF('landscape', 'mm', 'a4');

    const pageWidth = 297;
    const pageHeight = 210;
    const margin = 5;
    const pdfWidth = pageWidth - (margin * 2);
    const pdfHeight = pageHeight - (margin * 2);

    /* =========================================
       GET ALL CHARTS
    ========================================= */
    const charts = this.reportContent.nativeElement.querySelectorAll(
      '#dashboardSection .chart-box, #dashboardSection .boq-chart-box'
    );

    /* =========================================
       PAGE 1
       HEADER + TOP INFO + CARD + FIRST 2 CHARTS
    ========================================= */
    const firstPage = document.createElement('div');

    firstPage.style.width = '1400px';
    firstPage.style.background = '#ffffff';
    firstPage.style.padding = '15px';
    firstPage.style.boxSizing = 'border-box';

    const header =
      this.reportContent.nativeElement.querySelector('.report-header');

    const topInfo =
      this.reportContent.nativeElement.querySelector('.top-info');

    const cards =
      this.reportContent.nativeElement.querySelector('.card-section');

    if (header) {
      firstPage.appendChild(header.cloneNode(true));
    }

    if (topInfo) {
      firstPage.appendChild(topInfo.cloneNode(true));
    }

    if (cards) {
      const cardClone = cards.cloneNode(true) as HTMLElement;
      cardClone.style.transform = 'scale(0.92)';
      cardClone.style.transformOrigin = 'top left';
      cardClone.style.marginBottom = '10px';
      firstPage.appendChild(cardClone);
    }

    /* ===== first 2 charts ===== */
    const chartRow = document.createElement('div');

    chartRow.style.display = 'grid';
    chartRow.style.gridTemplateColumns = '1fr 1fr';
    chartRow.style.gap = '12px';
    chartRow.style.marginTop = '10px';

    for (let i = 0; i < 2 && i < charts.length; i++) {
      const clone = charts[i].cloneNode(true) as HTMLElement;
      clone.style.height = '250px';
      clone.style.border = '1px solid #ddd';
      clone.style.padding = '8px';
      clone.style.background = '#fff';
      chartRow.appendChild(clone);
    }

    firstPage.appendChild(chartRow);

    document.body.appendChild(firstPage);

    const canvas1 = await html2canvas(firstPage, {
      scale: 4,
      useCORS: true,
      backgroundColor: '#ffffff'
    });

    const img1 = canvas1.toDataURL('image/png', 1.0);

    pdf.addImage(
      img1,
      'PNG',
      margin,
      margin,
      pdfWidth,
      pdfHeight
    );

    document.body.removeChild(firstPage);

    /* =========================================
       NEXT PAGES (Remaining Charts)
       Start from index 2
    ========================================= */
    for (let i = 2; i < charts.length; i += 4) {

      pdf.addPage();

      const chartPage = document.createElement('div');

      chartPage.style.width = '1400px';
      chartPage.style.background = '#ffffff';
      chartPage.style.padding = '15px';
      chartPage.style.display = 'grid';
      chartPage.style.gridTemplateColumns = '1fr 1fr';
      chartPage.style.gap = '12px';

      for (let j = i; j < i + 4 && j < charts.length; j++) {

        const clone = charts[j].cloneNode(true) as HTMLElement;

        clone.style.height = '300px';
        clone.style.border = '1px solid #ddd';
        clone.style.padding = '8px';
        clone.style.background = '#fff';

        chartPage.appendChild(clone);
      }

      document.body.appendChild(chartPage);

      const canvas2 = await html2canvas(chartPage, {
        scale: 3,
        useCORS: true,
        backgroundColor: '#ffffff'
      });

      const img2 = canvas2.toDataURL('image/png', 1.0);

      pdf.addImage(
        img2,
        'PNG',
        margin,
        margin,
        pdfWidth,
        pdfHeight
      );

      document.body.removeChild(chartPage);
    }

    /* =========================================
       TABLES SEPARATE PAGES
    ========================================= */
    const tables = [
      '#dprSummaryTable',
      '#boqTable',
      '#siteEngineerTable',
      '#performanceTable'
    ];

    for (const id of tables) {

      const table =
        this.reportContent.nativeElement.querySelector(id);

      if (table) {

        pdf.addPage();

        const canvas = await html2canvas(table, {
          scale: 3,
          useCORS: true,
          backgroundColor: '#ffffff'
        });

        const img = canvas.toDataURL('image/png', 1.0);

        pdf.addImage(
          img,
          'PNG',
          margin,
          margin,
          pdfWidth,
          pdfHeight
        );
      }
    }

    /* =========================================
       SAVE PDF
    ========================================= */
    pdf.save('Project_Summary_Report.pdf');

  } catch (error) {
    console.error('PDF Export Error:', error);
  }
}
async capture(id:any,pdf:any,y:any,height:any){

const el = document.getElementById(id);

const canvas = await html2canvas(el!,{
 scale:2,
 useCORS:true
});

const img = canvas.toDataURL('image/png');

pdf.addImage(
 img,
 'PNG',
 10,
 y,
 277,
 height
);

}

  // =================== API Calls ===================
  loadProjectDetails() {
    const param = { projectNo: this.projectId };
    this.commonService.singlePageReport(Apiendpoint.ProjectDetails, param).subscribe({
      next: (res: any) => {
        console.log(res)

        this.projectNameShowPdf=res.body.projectName
        const body = res?.body || {};
        console.log(body, "body")
        this.proj = body;
        this.projectDetails = {
          name: 'TD-Construction Management',
          projectNumber:body.projectNumber,
          projectName: body.projectName || '',
          clientName: body.clientName || '',
          startDate: body.startDate ? new Date(body.startDate).toLocaleDateString() : 'N/A',
          endDate: body.endDate ? new Date(body.endDate).toLocaleDateString() : 'N/A',
          projectValue: body.projectValue ? `SAR ${body.projectValue}` : '0',
          // claimedValue: body.claimedIPCValue ? `SAR:${body.claimedIPCValue}` : '0' ,
          // claimedValue: body.claimedIPCValue ? `SAR:${body.claimedIPCValue}` : '0',
          claimedValue: body.claimedIPCValue ? `SAR ${body.claimedIPCValue}` :'0',
          progressPlanned: body.plannedprogress || 0,
          progressActual: body.actualprogress || 0,
          // ContractValue:body.totalBoqContractAmount ? `SAR:${body.totalBoqContractAmount}` : '0'
          ContractValue: body.totalBoqContractAmount ? `SAR ${body.totalBoqContractAmount}` : '0'
        }
        this.initCharts();
      },
      error: err => console.error(err)
    });
  }

  activityOverview() {
    const param = { projectNo: this.projectId };
    this.commonService.singlePageReport(Apiendpoint.ActivityOverview, param).subscribe({
      next: (res: any) => {
        const data = res?.body || {};
        this.activity = {
          totalActivities: data.totalActivities || 0,
          assigned: data.assigned || 0,
          unassigned: data.unassignedActivities || 0,
          inProgress: data.inProgress || 0,
          completed: data.completed || 0,
          pending: data.pending || 0,
          overdueInProgress: data.overdueInProgress || 0,
          overduePending: data.overduePending || 0,
          completedLate: data.completedLate || 0
        };
        this.initCharts();
      },
      error: err => console.error(err)
    });
  }



//   GetBoqForecastTillDate(){

//    const param = { projectNo: this.projectId };
//   const today = new Date();
//   const formattedDate = today.toISOString().split('T')[0];

//     this.commonService.GetBoqForecastTillDates(Apiendpoint.GetBoqForecastTillDates,param,formattedDate).subscribe({
//       next:(res:any)=>{
// console.log(res, "GetBoqForecastTillDate")
// // this.delaydetails=res.body.projectDelay
// this.delaydetails = res?.body?.projectDelay ?? 0;
// console.log(this.delaydetails,"delaydetails")

// this.delaytabledate=res?.body.boqs || []
//   this.ctr.detectChanges(); // force UI refresh

//       },
//        error: err => console.error('Delay Overview Error:', err)
//     })
//   }
GetBoqForecastTillDate() {

  if (this.isLoaded) return;

  const param = { projectNo: this.projectId };
  const today = new Date();
  const formattedDate = today.toISOString().split('T')[0];

  this.commonService.GetBoqForecastTillDates(
    Apiendpoint.GetBoqForecastTillDates,
    param,
    formattedDate
  ).subscribe({
    next: (res: any) => {

      console.log("API VALUE:", res?.body?.projectDelay);

      this.delaydetails = res?.body?.projectDelay ?? this.delaydetails ?? 0;
      this.delaytabledate = res?.body?.boqs || [];

      this.isLoaded = true;
    },
    error: err => console.error('Delay Overview Error:', err)
  });
}


  loadDprOverview() {
  const projectNo = this.projectId;

  this.commonService
    .singlePageReport(Apiendpoint.WhatAppReportDPROverview, { projectNo })
    .subscribe({
      next: (res: any) => {
      console.log('DPR Overview Response:', res);
        this.dprTableData = res?.body || [];
      },
      error: err => console.error('DPR Overview Error:', err)
    });
}


varientcount(){

  const projectNo = this.projectId;

  this.commonService.varientcounts(Apiendpoint.ProjectCpiSpiTrend,{projectNo})
  .subscribe({

    next:(res:any)=>{
        console.log(res.body.overall, "GetProjectCpiSpiTrend")
      console.log(res.body.trend, 'GetProjectCpiSpiTrend')


      this.delaydetails = res.body.projectDelay || [];
      this.count=res.body.overall


      const trend = res?.body?.trend || [];

      const categories = trend.map((t:any)=> t.monthRange);
      const plannedData = trend.map((t:any)=> t.plannedQty);
      const earnedData = trend.map((t:any)=> t.earnedQty);
      const delayData = trend.map((t:any)=> t.delayDays_Qty);
      const spiData=trend.map((t:any)=>t.spI_Qty)
      const earneddatavalue=trend.map((t:any)=>t.earnedQty)
      const svnData=trend.map((t:any)=>t.plannedQty)

      // ✅ Chart 1 - Planned vs Earned
// this.planEarnChart = {
//   series: [
//     { name: 'Planned Qty', data: plannedData },
//     { name: 'Earned Qty', data: earnedData }
//   ],

//   chart: {
//     type: 'line',
//     height: 240,
//     toolbar: { show: false },
//     foreColor: '#ffffff',

//     zoom: {
//       enabled: false   // ✅ disables scroll zoom
//     },

//     selection: {
//       enabled: false   // ✅ disables drag zoom
//     },

//     animations: {
//       enabled: true,
//       easing: 'linear'
//     }
//   },

//   colors: ['#00E396', '#FF4560'],

//   stroke: {
//     curve: 'straight',   // ECG style line
//     width: 2
//   },

//   markers: {
//     size: 3,
//     colors: ['#ffffff'],
//     strokeWidth: 2
//   },

//   grid: {
//     borderColor: '#6c6c6c',
//     strokeDashArray: 3,
//       padding: {
//       right: 35   // ⭐ IMPORTANT (label cut fix)
//     }
//   },

//   xaxis: {
//     categories: categories,
//     labels: {
//       style: {
//         colors: '#ffffff',
//          fontSize: '9px'   // set font size here
//       }
//     }
//   },

//   yaxis: {
//     labels: {
//       style: {
//         colors: '#ffffff'
//       }
//     }
//   },

//   tooltip: {
//     theme: 'dark'
//   },

// dataLabels: {
//   enabled: true,
//   style: {
//     fontSize: '11px'
//   }
// },

// plotOptions: {
//   line: {
//     dataLabels: {
//       offsetY: -10   // move labels slightly up
//     }
//   }
// }

// };
// 🔥 Clean data (undefined remove)
const planCategories = (categories || []).map((val: any) =>
  val ?? ''
);

const safePlannedData = (plannedData || []).map((val: any) =>
  val ?? 0
);

const safeEarnedData = (earnedData || []).map((val: any) =>
  val ?? 0
);

// this.planEarnChart = {
//   series: [
//     { name: 'Planned Qty', data: safePlannedData },
//     { name: 'Earned Qty', data: safeEarnedData }
//   ],

//   chart: {
//     type: 'line',
//     height: 240,
//     toolbar: { show: false },
//     foreColor: '#ffffff',
//     zoom: { enabled: false },
//     selection: { enabled: false },
//     animations: {
//       enabled: true,
//       easing: 'linear'
//     }
//   },

//   colors: ['#00E396', '#FF4560'],

//   stroke: {
//     curve: 'straight',
//     width: 2
//   },

//   markers: {
//     size: 3,
//     colors: ['#ffffff'],
//     strokeWidth: 2
//   },

//   grid: {
//     borderColor: '#6c6c6c',
//     strokeDashArray: 3,
//     padding: {
//       right: 35
//     }
//   },

//   xaxis: {
//     categories: planCategories,   // ⭐ fixed
//     labels: {
//       style: {
//         colors: '#ffffff',
//         fontSize: '9px'
//       }
//     }
//   },

//   yaxis: {
//     labels: {
//       style: {
//         colors: '#ffffff'
//       }
//     }
//   },

//   // 🔥 TOOLTIP FIX (no undefined)
//   tooltip: {
//     enabled: true,
//     theme: 'dark',
//     intersect: true,
//     shared: false,

//     x: {
//       formatter: () => ''   // ⭐ remove undefined
//     },

//     y: {
//       formatter: (val: number) => {
//         return (val !== undefined && val !== null)
//           ? val.toFixed(2)
//           : '';
//       }
//     }
//   },

//   // 🔥 ALL LABELS SHOW
//   dataLabels: {
//     enabled: true,
//     offsetY: -10,
//     style: {
//       fontSize: '11px'
//     },
//     formatter: (val: number) => {
//       return (val !== undefined && val !== null)
//         ? val.toFixed(2)
//         : '';
//     }
//   }
// };






// 2nd char



this.planEarnChart = {
  series: [
    { name: 'Planned Qty', data: safePlannedData },
    { name: 'Earned Qty', data: safeEarnedData }
  ],

  chart: {
    type: 'line',
    height: 240,
    toolbar: { show: false },
    foreColor: '#ffffff',
    zoom: { enabled: false },
    selection: { enabled: false },
    animations: {
      enabled: true,
      easing: 'linear'
    }
  },

  colors: ['#00E396', '#FF4560'],

  stroke: {
    curve: 'straight',
    width: 2
  },

  markers: {
    size: 3,
    colors: ['#ffffff'],
    strokeWidth: 2
  },

  grid: {
    borderColor: '#6c6c6c',
    strokeDashArray: 3,
    padding: {
      right: 65
    }
  },

  xaxis: {
    categories: planCategories,   // ⭐ fixed
    labels: {
      style: {
        colors: '#ffffff',
        fontSize: '9px'
      }
    }
  },

  yaxis: {
    labels: {
      style: {
        colors: '#ffffff'
      }
    }
  },

  // 🔥 TOOLTIP FIX (no undefined)
  tooltip: {
    enabled: true,
    theme: 'dark',
    intersect: true,
    shared: false,

    x: {
      formatter: () => ''   // ⭐ remove undefined
    },

    y: {
      formatter: (val: number) => {
        return (val !== undefined && val !== null)
          ? val.toFixed(2)
          : '';
      }
    }
  },

  // 🔥 ALL LABELS SHOW
dataLabels: {
  enabled: true,
  style: {
    fontSize: '11px'
  },

  formatter: function (val: number, opts: any) {
    if (val === undefined || val === null) return '';

    const seriesIndex = opts.seriesIndex;

    // 👉 Green (Planned) → right side
    if (seriesIndex === 0) {
      opts.w.config.dataLabels.offsetX = 15;
    } 
    // 👉 Red (Earned) → left side
    else {
      opts.w.config.dataLabels.offsetX = -1;
    }

    return val.toFixed(2);
  }
},

plotOptions: {
  line: {
    dataLabels: {
      offsetY: 0
    }
  }
},

// 👇 key trick
annotations: {
}
};





const safeCategories = (categories || []).map((val: any) =>
  val ?? ''   // undefined → empty
);

const safeDelayData = (delayData || []).map((val: any) =>
  val ?? 0   // undefined → 0
);

this.delayQuantity = {
  series: [
    { name: 'Delay Qty', data: safeDelayData }
  ],

  chart: {
    type: 'line',
    height: 260,
    toolbar: { show: false },
    foreColor: '#ffffff',
    zoom: { enabled: false },
    selection: { enabled: false },
    animations: {
      enabled: true,
      easing: 'linear'
    }
  },

  colors: ['#00E396'],

  stroke: {
    curve: 'straight',
    width: 2
  },

  markers: {
    size: 5,
    colors: ['#ffffff'],
    strokeColors: ['#00E396'],
    strokeWidth: 2,
    hover: {
      size: 8
    }
  },

  grid: {
    borderColor: '#6c6c6c',
    strokeDashArray: 4,
    padding: {
      right: 30
    }
  },

  xaxis: {
    categories: safeCategories,   // ⭐ FIXED
    labels: {
      style: {
        colors: '#ffffff',
        fontSize: '8px'
      }
    }
  },

  yaxis: {
    labels: {
      style: {
        colors: '#ffffff'
      }
    }
  },

  // 🔥 FINAL TOOLTIP FIX
  tooltip: {
    enabled: true,
    theme: 'dark',
    intersect: true,
    shared: false,

    x: {
      formatter: () => ''   // ⭐ remove undefined completely
    },

    y: {
      formatter: (val: number) => {
        return val !== undefined && val !== null
          ? val.toFixed(2)
          : '';
      }
    }
  },

  dataLabels: {
    enabled: true,
    formatter: (val: number) => {
      return val !== undefined && val !== null
        ? val.toFixed(1)
        : '';
    }
  }
};
//3nd chart
// this.spiQuantity = {
//   series: [
//     { name:'SPI Qty', data: spiData }
//   ],

//   chart:{
//     type:'area',           // change line → area
//     height:260,
//     toolbar:{ show:false },
//     foreColor:'#ffffff'
//   },

//   colors:['#FF9800'],      // orange color

//   stroke:{ 
//     curve:'smooth',
//     width:3
//   },

//   markers:{
//     size:6,
//     colors:['#ffffff'],
//     strokeColors:['#FF9800'],
//     strokeWidth:2,
//     hover:{
//       size:8
//     }
//   },

//   fill:{
//     type:'gradient',
//     gradient:{
//       shadeIntensity:1,
//       opacityFrom:0.5,
//       opacityTo:0.05,
//       stops:[0,100]
//     }
//   },

//   grid:{
//     borderColor:'#8a8a8a',
//     strokeDashArray:4
//   },

//   xaxis:{ 
//     categories: categories,
//     labels:{
//       style:{
//         colors:'#ffffff'
//       }
//     }
//   },

//   yaxis:{
//     labels:{
//       style:{
//         colors:'#ffffff'
//       }
//     }
//   },

//   tooltip:{
//     theme:'dark'
//   }
// };


  // this.spiQuantity = {
  //   series: [
  //     { name: 'SPI Qty', data: spiData }
  //   ],

  //   chart: {
  //     type: 'area',
  //     height: 260,
  //     toolbar: { show: false },
  //     foreColor: '#ffffff',

  //     zoom: {
  //       enabled: false   // ✅ prevent scroll zoom
  //     },

  //     selection: {
  //       enabled: false   // ✅ prevent drag zoom
  //     }
  //   },

  //   colors: ['#FF9800'],

  //   stroke: {
  //     curve: 'smooth',
  //     width: 3
  //   },

  //   markers: {
  //     size: 6,
  //     colors: ['#ffffff'],
  //     strokeColors: ['#FF9800'],
  //     strokeWidth: 2,
  //     hover: {
  //       size: 8
  //     }
  //   },

  //   fill: {
  //     type: 'gradient',
  //     gradient: {
  //       shadeIntensity: 1,
  //       opacityFrom: 0.5,
  //       opacityTo: 0.05,
  //       stops: [0, 100]
  //     }
  //   },

  //   grid: {
  //     borderColor: '#8a8a8a',
  //     strokeDashArray: 4,
  //       padding: {
  //       right: 30   // ⭐ IMPORTANT (label cut fix)
  //     }
  //   },

  //   xaxis: {
  //     categories: categories,
  //     labels: {
  //       style: {
  //         colors: '#ffffff',
  //         fontSize: '7px'   // set font size here
  //       }
  //     }
  //   },

  //   yaxis: {
  //     min: 0,
  //     max: 1,
  //     tickAmount: 2,
  //     labels: {
  //       formatter: function (val: number) {
  //         return val.toFixed(3);
  //       },
  //       style: {
  //         colors: '#ffffff'
  //       }
  //     }
  //   },

  //   tooltip: {
  //     theme: 'dark',
  //     y: {
  //       formatter: function (val: number) {
  //         return val.toFixed(3);
  //       }
  //     }
  //   },

  //   dataLabels: {
  //     enabled: true
  //   }

  // };
  // 🔥 Rename pannina variables (no conflict)
// 🔥 Clean variables (no conflict + no undefined)
const spiCategories = (categories || []).map((val: any) =>
  val ?? ''
);

const spiSafeData = (spiData || []).map((val: any) =>
  val ?? 0
);

this.spiQuantity = {
  series: [
    { name: 'SPI Qty', data: spiSafeData }
  ],

  chart: {
    type: 'area',
    height: 260,
    toolbar: { show: false },
    foreColor: '#ffffff',
    zoom: { enabled: false },
    selection: { enabled: false }
  },

  colors: ['#FF9800'],

  stroke: {
    curve: 'straight',   // ⭐ same as old chart (no distortion)
    width: 3
  },

  markers: {
    size: 6,
    colors: ['#ffffff'],
    strokeColors: ['#FF9800'],
    strokeWidth: 2,
    hover: {
      size: 8
    }
  },

  fill: {
    type: 'gradient',
    gradient: {
      shadeIntensity: 1,
      opacityFrom: 0.5,
      opacityTo: 0.05,
      stops: [0, 100]
    }
  },

  grid: {
    borderColor: '#8a8a8a',
    strokeDashArray: 4,
    padding: {
      right: 30
    }
  },

  xaxis: {
    categories: spiCategories,
    labels: {
      style: {
        colors: '#ffffff',
        fontSize: '7px'
      }
    }
  },

  yaxis: {
    min: 0,
    max: 1,
    tickAmount: 2,
    labels: {
      formatter: (val: number) => val.toFixed(3),
      style: {
        colors: '#ffffff'
      }
    }
  },

  // 🔥 TOOLTIP FIX (undefined remove)
  tooltip: {
    enabled: true,
    theme: 'dark',
    intersect: true,
    shared: false,

    x: {
      formatter: () => ''   // ⭐ remove "undefined"
    },

    y: {
      formatter: (val: number) => {
        return (val !== undefined && val !== null)
          ? val.toFixed(3)
          : '';
      }
    }
  },

  // 🔥 ALL LABELS SHOW (no skip)
  dataLabels: {
    enabled: true,
    offsetY: -10,
    style: {
      fontSize: '11px'
    },
    formatter: (val: number) => {
      return (val !== undefined && val !== null)
        ? val.toFixed(3)
        : '';
    }
  }
};
this.earnvalueandsvnqty = {

  series: [
    { name: 'Earned Value', data: earneddatavalue },
    { name: 'Planed Qty', data: svnData }
  ],

  chart:{
    type:'bar',
    height:260,
    toolbar:{ show:false },
    foreColor:'#ffffff'
  },

  plotOptions:{
    bar:{
      horizontal:false,
      columnWidth:'45%',
      borderRadius:4
    }
  },

  dataLabels:{
    enabled:false
  },

  stroke:{
    show:true,
    width:2,
    colors:['transparent']
  },

  xaxis:{
    categories: categories,
    labels:{
      style:{ colors:'#ffffff' ,
         fontSize: '9px'   // set font size here
      }
    }
  },

  yaxis:{
    labels:{
      style:{ colors:'#ffffff' }
    }
  },

  fill:{
    opacity:1
  },

  colors:['#008FFB','#FF4560']  // blue & red like your image

};
    },

    error:err => console.error(err)

  });

}
loadDprperformanceOverview() {
  const projectNo = this.projectId;

  this.commonService
    .singlePageReport(Apiendpoint.WhatAppReportdprPerfomanceScorecard, { projectNo })
    .subscribe({
      next: (res: any) => {
      console.log('DPR Overview Response:', res);
        this.performanceData = res?.body.siteEngineerSummary || [];
        this.totalweightage = res?.body?.projectSummary ?? {
  totalWeightage: 0,
  totalExecutedWeightage: 0,
  totalRemainingWeightage: 0
};
this.reportDate = res.body.reportDate;
console.log(this.reportDate, "reportdate")
        this.grandExecutedWeightage = this.performanceData
  .reduce((sum, a) => sum + a.totalExecutedWeightage, 0);

this.grandRemainingWeightage = this.performanceData
  .reduce((sum, a) => sum + a.totalRemainingWeightage, 0);
      },
      error: err => console.error('DPR Overview Error:', err)
    });
}
loadDprSiteengOverview() {
  const projectNo = this.projectId;

  this.commonService
    .singlePageReport(Apiendpoint.EmployeeDPRDetails, { projectNo })
    .subscribe({
      next: (res: any) => {
        this.dprsiteEngineerData = res?.body || [];
      },
      error: err => console.error('DPR Overview Error:', err)
    });
}

buildPaymentOutstanding(){

  const param = { projectNo: this.projectId };

  this.commonService.buildPaymentOutstandings(Apiendpoint.PaymentOutstandings, param)
  .subscribe({

    next:(res:any)=>{

      const body = res?.body || {};

      const ipcGenerated = body.ipcGenerated || 0;
      const amountReceived = body.amountReceived || 0;
      const balanceAmount = body.balanceAmount || 0;

this.GetClientAmountReceived = {

  series: [
    {
      name: 'Amount',
      data: [ipcGenerated, amountReceived, balanceAmount]
    }
  ],

  chart: {
    type: 'bar',
      height: 260,
    // height: totalHeight,   // 👈 same as BOQ chart
    toolbar: { show: false },
    foreColor: '#ffffff'
  },

  plotOptions: {
    bar: {
      columnWidth: '45%'
    }
  },

  colors: ['#2196F3','#4CAF50','#FF5252'], // better dashboard colors

  dataLabels: {
    enabled: false
  },
 tooltip: {
  enabled: true
},

  xaxis: {
    categories: ['Billed','Payment Received','Outstanding'],
    labels: {
      style: {
        colors: '#ffffff'
      }
    }
  },

  yaxis: {
    labels: {
      style: {
        colors: '#ffffff'
      }
    }
  }

};
    },

    error:(err)=>{
      console.error(err);
    }

  });

}
  employeeOverview() {
    const param = { projectNo: this.projectId };
    this.commonService.singlePageReport(Apiendpoint.EmployeeOverview, param).subscribe({
      next: (res: any) => {
        const body = res?.body || {};
        this.manpower = {
          // td: body.tD_Total || 0,
          direct: body.totalDirect || 0,
          indirect: body.totalIndirect || 0,
          Engg: body.totalEngg || 0,
          Mgmt: body.totalMgmt || 0
        };
        this.initCharts();
      },
      error: err => console.error(err)
    });
  }

  mirAndFiroverview() {
    const param = { projectNo: this.projectId };
    this.commonService.singlePageReport(Apiendpoint.MIRandFIRdetailsOverview, param).subscribe({
      next: (res: any) => {
        const body = res?.body || {};
        this.mir = {
          materialReceived: body.mateialRecived || 0,
          posted: body.pendingMIR || 0,
          inProgress: body.mirInProgress || 0,
          completed: body.mirCompleted || 0,
          pending: body.pendingMIR || 0,
          overdue: body.overdueMIR || 0
        };
        this.fir = {
          firTotalScheduled: body.firTotalScheduled || 0,
          firInProgress: body.firInProgress || 0,
          firCompleted: body.firCompleted || 0,
          firPending: body.firPending || 0,
          firOverdue: body.firOverdue || 0
        };
        this.ncr = {
          ncR_Open: body.ncR_Open || 0,
          ncR_Closed: body.ncR_Closed || 0,
          ncR_InProgress: body.ncR_InProgress || 0,
          ncR_Overdue: body.ncR_Overdue || 0
        };
        this.initCharts();
      },
      error: err => console.error(err)
    });
  }


boqschedule() {

  const param = { projectNo: this.projectId };
  const today = new Date();
  const formattedDate = today.toISOString().split('T')[0];

  this.commonService
    .getboqschedulechart(Apiendpoint.boqschedule, param, formattedDate)
    .subscribe({
      next: (res: any) => {

        const boqs = res?.body?.boqs || [];

        const categories: string[] = [];
        const plannedData: number[] = [];
        const actualData: number[] = [];

        boqs.forEach((item: any) => {

          // ✅ ONLY ID
          categories.push(String(item.boqId));

          plannedData.push(item.schedulePercent || 0);
          actualData.push(item.performancePercent || 0);

        });

        this.buildBoqChart(categories, plannedData, actualData);

      }
    });
}

 

sCurveGraph() {

  // const viewMode = 'monthly';
  const viewMode='half'
  const projectNo = this.projectId;

  this.commonService
    .getSGraphData(Apiendpoint.sGraph, viewMode, projectNo)
    .subscribe({

      next: (res: any) => {
console.log(res, "overall")
        const body = res?.body || {};
        const items = body.items || [];

        if (!items.length) {
          this.progressChart = {
            series: [],
            chart: { type: 'line', height: 230 },
            noData: {
              text: 'No Data Available',
              align: 'center',
              verticalAlign: 'middle'
            }
          };
          return;
        }

        // ---------- SORT ----------
        const sorted = items.sort(
          (a: any, b: any) =>
            new Date(a.sortDate).getTime() -
            new Date(b.sortDate).getTime()
        );

        // ---------- CURRENT MONTH END ----------
        const now = new Date();
        const currentMonthEnd = new Date(
          now.getFullYear(),
          now.getMonth() + 1,
          0
        );

        // ---------- CATEGORIES (ALL MONTHS) ----------
        const categories = sorted.map((x: any) => x.period);

        // ---------- PLANNED DATA (ALL MONTHS) ----------
        const plannedData = sorted.map((x: any) =>
          Number(x.plannedPercent || 0)
        );

        // ---------- ACTUAL DATA (ONLY UP TO CURRENT MONTH) ----------
       const actualData = sorted.map((x: any) => {
  const itemDate = new Date(x.sortDate);
  if (itemDate <= currentMonthEnd) {
    return Number(x.actualPercent || 0);
  }
  return null; // keep length same
});

        console.log('SCurve Data:', {
          categories,
          plannedData,
          actualData
        });

        this.buildSCurveChart(categories, plannedData, actualData);
      },

      error: (err) => {
        console.error('SGraph API Error:', err);
      }
    });
}

  // =================== Progress Chart ===================


private buildSCurveChart(
  categories: string[],
  plannedData: number[],
  actualData: number[]
) {

//   this.progressChart = {

//     series: [
//       { name: 'Planned %', data: plannedData },
//       { name: 'Actual %', data: actualData }
//     ],

//   chart: {
//   type: 'area',
//   height: 250,
//   toolbar: { show: false },
//   zoom: { enabled: false },
//   background: '#2f3349',
//   foreColor: '#ffffff'   // ✅ This forces all axis text white
// },

//     theme: {
//       mode: 'dark'
//     },

//     colors: ['#26c6da', '#ff5c8a'], // teal + pink like wave

//     stroke: {
//       curve: 'smooth',
//       width: 3
//     },

//     fill: {
//       type: 'gradient',
//       gradient: {
//         shade: 'dark',
//         type: 'vertical',
//         shadeIntensity: 0.6,
//         gradientToColors: ['#1e88e5', '#ff1744'],
//         inverseColors: false,
//         opacityFrom: 0.6,
//         opacityTo: 0.1,
//         stops: [0, 100]
//       }
//     },

//     markers: {
//       size: 4,
//       strokeWidth: 2,
//       hover: {
//         size: 7
//       }
//     },

//   dataLabels: {
//   enabled: true,
//   formatter: (val: number) => {
//     if (val !== null) {
//       return val.toFixed(2) + '%';
//     }
//     return '';
//   },
//   style: {
//     colors: ['#e8dada'],
//     fontWeight: 'bold',
//     fontSize: '10px'
//   },
//   offsetY: -10   // move label slightly above point
// },


//     xaxis: {
//       categories: categories,
//       labels: {
//         rotate: -45,
//         style: {
//           colors: '#ffffff',
//           fontSize: '7px'
//         }
//       }
//     },
// yaxis: {
//   min: 0,
//   max: 100,
//   tickAmount: 5,
//   labels: {
//     formatter: (val: number) => val.toFixed(0) + '%'
//   }
// },

//     legend: {
//       position: 'top',
//       horizontalAlign: 'center',
//       labels: {
//         colors: '#ffffff'
//       }
//     },

//     grid: {
//       borderColor: '#444',
//       strokeDashArray: 4
//     }

//   };
this.progressChart = {

  series: [
    { name: 'Planned %', data: plannedData },
    { name: 'Actual %', data: actualData }
  ],

  chart: {
    type: 'area',
    height: 250,
    toolbar: { show: false },
    zoom: { enabled: false },
    background: '#2f3349',
    foreColor: '#ffffff'
  },

  theme: {
    mode: 'dark'
  },

  colors: ['#26c6da', '#ff5c8a'],

  stroke: {
    curve: 'smooth',
    width: 3
  },

  fill: {
    type: 'gradient',
    gradient: {
      shade: 'dark',
      type: 'vertical',
      shadeIntensity: 0.6,
      gradientToColors: ['#1e88e5', '#ff1744'],
      inverseColors: false,
      opacityFrom: 0.6,
      opacityTo: 0.1,
      stops: [0, 100]
    }
  },

  markers: {
    size: 4,
    strokeWidth: 2,
    hover: {
      size: 7
    }
  },

dataLabels: {
  enabled: true,

  formatter: (val: number, opts: any) => {

    const seriesIndex = opts.seriesIndex;
    const dataPointIndex = opts.dataPointIndex;
    const seriesData = opts.w.config.series[seriesIndex].data;

    const lastIndex = seriesData
      .map((v: any, i: number) => v !== null ? i : -1)
      .filter((i: number) => i !== -1)
      .pop();

    if (dataPointIndex === lastIndex) {
      return val.toFixed(2) + '%';
    }

    return '';
  },

  offsetY: -10,

  style: {
    colors: ['#ffffff'],   // ✅ white font
    fontWeight: 'bold',
    fontSize: '11px'
  },

  background: {
    enabled: true,
    foreColor: '#ffffff',  // ✅ text color
    borderRadius: 4,
    padding: 4,
    opacity: 1,
    borderWidth: 0,
    borderColor: '#000',
    backgroundColor: '#000000'  // ✅ black background
  }
},

  tooltip: {
    enabled: true,
    y: {
      formatter: (val: number) => val.toFixed(2) + '%'
    }
  },

  xaxis: {
    categories: categories,
    labels: {
      rotate: -45,
      style: {
        colors: '#ffffff',
        fontSize: '7px'
      }
    }
  },

  yaxis: {
    min: 0,
    max: 100,
    tickAmount: 5,
    labels: {
      formatter: (val: number) => val.toFixed(0) + '%',
      style: {
        colors: '#ffffff'
      }
    }
  },

  legend: {
    position: 'top',
    horizontalAlign: 'center',
    labels: {
      colors: '#ffffff'
    }
  },

  grid: {
    borderColor: '#444',
    strokeDashArray: 4,
    padding: {
    right: 20
  }
  }

};
}


// single column
// private buildBoqChart(
//   categories: string[],
//   plannedData: number[],
//   actualData: number[]
// ) {

//   const rowHeight = 40;
//   const totalHeight = categories.length * rowHeight;

//   this.boqChart = {

//     series: [
//       { name: 'Planned %', data: plannedData },
//       { name: 'Actual %', data: actualData }
//     ],

// chart: {
//   type: 'bar',
//   height: 260,   // ✅ fixed professional size
//   toolbar: { show: false },
//   background: '#2f3349',
//   foreColor: '#ffffff'
// },

//     plotOptions: {
//       bar: {
//         horizontal: true,
//         barHeight: '60%'
//       }
//     },

//     colors: ['#1976d2', '#2e7d32'],   // Professional visible colors

//     dataLabels: {
//       enabled: true,
//       formatter: (val: number) => val.toFixed(2) + '%',
//       style: {
//         colors: ['white'],  // ✅ Black percentage text
//         fontSize: '8px',
//         fontWeight: 600
//       }
//     },
  

// xaxis: {
//   categories: categories,
//   max: 100,
//   tickAmount: 5,
//   labels: {
//     formatter: (val: number) => val + '%',
//     style: {
//       colors: ['#ffffff'],   // 🔥 array format
//       fontSize: '13px'
//     }
//   }
// },

//   yaxis: {
//   labels: {
//     show: true,
//     style: {
//       colors: ['#ffffff'],   // 🔥 MUST be array
//       fontSize: '13px',
//       fontWeight: 600
//     }
//   }
// },

//     legend: {
//       position: 'top',
//       horizontalAlign: 'center',
//       labels: {
        
//         colors: '#eae3e3'  // ✅ Black legend text
//       }
//     },

//     grid: {
//       borderColor: '#e0e0e0'
//     }

//   };
// }
private buildBoqChart(
  categories: string[],
  plannedData: number[],
  actualData: number[]
) {

  const rowHeight = 45;   // each row height
  const totalHeight = categories.length * rowHeight;

  this.boqChart = {

    series: [
      { name: 'Planned %', data: plannedData },
      { name: 'Actual %', data: actualData }
    ],

    chart: {
      type: 'bar',
      height: totalHeight,   // dynamic height
      width: '100%',
      toolbar: { show: false },
      background: '#2f3349',
      foreColor: '#ffffff'
    },

    plotOptions: {
      bar: {
        horizontal: true,
        barHeight: '70%'   // better spacing
      }
    },

    colors: ['#1976d2', '#2e7d32'],

    dataLabels: {
      enabled: true,
      formatter: (val: number) => val.toFixed(2) + '%',
      style: {
        colors: ['#ffffff'],
        fontSize: '11px',
        fontWeight: 600
      }
    },

    xaxis: {
      categories: categories,
      max: 100,
      tickAmount: 5,
      labels: {
        formatter: (val: number) => val + '%',
        style: {
          colors: ['#ffffff'],
          fontSize: '12px'
        }
      }
    },

    yaxis: {
      labels: {
        style: {
          colors: ['#ffffff'],
          fontSize: '12px',
          fontWeight: 600
        }
      }
    },

    legend: {
      position: 'top',
      horizontalAlign: 'center',
      labels: {
        colors: '#eae3e3'
      }
    },

    grid: {
      borderColor: '#e0e0e0'
    }
  };
}
getDprDateClass(dateValue: any): string {

  if (!dateValue) {
    return 'text-danger'; // No DPR Posted
  }

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const dprDate = new Date(dateValue);

  const todayStr = today.toDateString();
  const yesterdayStr = yesterday.toDateString();
  const dprStr = dprDate.toDateString();

  if (dprStr === todayStr || dprStr === yesterdayStr) {
    return 'text-success'; // Green
  }

  return 'text-danger'; // Older dates
}
}