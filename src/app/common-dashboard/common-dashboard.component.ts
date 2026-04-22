import { Component, ViewChild } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';

import { DprService } from '../services/dpr.service';
import { MirService } from '../services/mir.service';
import { FirService } from '../services/fir.service';

import { ChartComponent, NgApexchartsModule } from 'ng-apexcharts';

import { ActivatedRoute, Router, RouterModule } from '@angular/router';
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
} from 'ng-apexcharts';
import { CommonModule } from '@angular/common';
import { MirStatusDashboardComponent } from '../mir-status-dashboard/mir-status-dashboard.component';
import { FirStatusDashboardComponent } from '../fir-status-dashboard/fir-status-dashboard.component';
// import { ChartOptions } from '../dashboard/dashboard.component';
// export type ChartOptions = {
//   series: ApexNonAxisChartSeries;
//   chart: ApexChart;
//   responsive: ApexResponsive[];
//   labels: any;
// };
export type ChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  title?: ApexTitleSubtitle; // Optional
  dataLabels?: ApexDataLabels; // Optional
  plotOptions?: ApexPlotOptions; // Optional
  fill?: ApexFill; // Optional
  xaxis?: ApexXAxis; // Optional
  yaxis?: ApexYAxis; // Optional
  legend?: ApexLegend; // Optional
  stroke?: ApexStroke; // Optional
  labels?: string[]; // Optional
  responsive?: {
    breakpoint: number;
    options: {
      chart: {
        width: number;
      };
      legend: {
        position: string;
      };
    };
  }[]; // Optional
};


@Component({
  selector: 'app-common-dashboard',
  standalone: true,
  imports: [NgApexchartsModule,RouterModule,CommonModule,MirStatusDashboardComponent,FirStatusDashboardComponent],
  templateUrl: './common-dashboard.component.html',
  styleUrl: './common-dashboard.component.scss'
})
export class CommonDashboardComponent {
  dprCount = 10;
  mirCount = 0;
  firCount = 0;
  employeeCount = 0;
  charttitle:string='';
  currentUrl: string = '';
  dprChart:boolean = false;
  mirChart:boolean = false;
  firChart:boolean = false;
  roleName:any;
  public chartOptions: ChartOptions = {
    series: [],
    chart: {
      width: 380,
      type: 'pie',
    },
    labels: [],
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 200,
          },
          legend: {
            position: 'bottom',
          },
        },
      },
    ],
    plotOptions: {}, // Optional
  fill: {}, // Optional
  xaxis: {}, // Optional
  yaxis: {}, // Optional
  legend: {}, // Optional
  stroke: {},
  };
  
  
  stackedColumnSeries: any[] = [
    { name: '', data: [] },
    { name: '', data: [] },
    { name: '', data: [] },
  ];
  personNumber:any;
  stackedColumnChartOptions: ChartOptions = {
    chart: {
      type: 'bar',
      height: 350,
      toolbar: {
        show: false
      },
    },
    title: {
      // text: 'Overall Overview',
      align: 'left'
    },
    series: this.stackedColumnSeries, // Add series here
    dataLabels: {
      enabled: true
    },
    xaxis: {
      categories: ['Completed', 'Pending', 'Overview']  // Categories for the X axis
    },
    yaxis: {
      title: {
        text: ''
      }
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '50%',
        borderRadius: 5 // Optional: add a border radius for rounded corners
      }
    },
    legend: {
      position: 'top'
    },
    stroke: {
      width: 2
    },
    fill: {
      type: 'gradient'
    },
    labels: [],
  };
  @ViewChild("chart") chart: ChartComponent | undefined;
  // public chartOptions: ChartOptions;
  constructor(private dprService: DprService,
    private mirService: MirService,
    private firService:FirService,
    private route: ActivatedRoute,
    private router: Router,
  ) {
    // this.currentUrl = this.router.url;
    // if(this.currentUrl.includes('/dpr')){
    //   //console.log('dpe',this.dprChart);
    //   this.dprChart = true;
    //   //console.log('dpe',this.dprChart);
    // }
  
  }

  ngOnInit() {
    this.roleName = sessionStorage.getItem('roleName');
    this.personNumber = sessionStorage.getItem('personNumberTdc');
    // this.route.params.subscribe((params) => {
    //   const type = params['type'];
    //   //console.log('type',params);
    //   this.loadDashboardData(type);
    // });
    this.currentUrl = this.router.url;
    //console.log('cirree',this.currentUrl);
    if(this.currentUrl.includes('dpr')){
      this.dprChart = true;
      //console.log('dpr',this.dprChart)
      this.charttitle = 'DPR';
      this.loadDashboardData('dpr');
    }else if(this.currentUrl.includes('mir')){
      this.loadDashboardData('mir');
      this.mirChart = true;
      this.charttitle = 'MIR';
    }else{
      this.loadDashboardData('fir');
      this.charttitle = 'FIR';
      this.firChart = true;
    }
    this.animateCounter('dprCount',10)
    this.getStackDetails();
  }
  // onChartClick(dataPointIndex: any): void {
  //   
  //   setTimeout(() => {
  //     switch (dataPointIndex) {
  //       case 0:
  //         this.router.navigate(['/dpr/dashboard']);
  //         break;
  //       case 1:
  //         this.router.navigate(['/mir/dashboard']);
  //         break;
  //       case 2:
  //         this.router.navigate(['/fir/dashboard']);
  //         break;
  //       default:
  //         //console.warn('No navigation defined');
  //     }
  //   }, 0);
  // }
  // async loadDashboardData(type: string) {
  //   try {
    
  //     switch (type) {
  //       case 'dpr':
  //         //console.log('DPR triggered');
  //         this.updateChartOptions([44, 55, 13, 43], [
  //           'Inprogress',
  //           'Pending',
  //           'Completed',
  //           'Assigned',
  //         ]);
         
  //         break;
  //       case 'mir':
  //         //console.log('MIR triggered');
  //         this.updateChartOptions([30, 40, 20], [
  //           'status_A',
  //           'status_B',
  //           'status_C',
  //           'status_D',
  //         ]);
  //         break;
  //       case 'fir':
  //         //console.log('FIR triggered');
  //         this.updateChartOptions([50, 30, 15], [
  //           'status_A',
  //           'status_B',
  //           'status_C',
  //           'status_D',
  //         ]);
  //         break;
  //     }
  //   } catch (error) {
  //     //console.error('Failed to load data', error);
  //   }
  // }
getStackDetails(){
  const params = {
    userId: Number(sessionStorage.getItem('loggedInUser')),
    cmId: this.roleName == 'Construction Manager' ? sessionStorage.getItem('personNumberTdc'):'', // Convert to number
  };
  this.firService.getMIRDashboard(params.userId,params.cmId, Apiendpoint.getDprDashboard).subscribe((response) => {
    if (response && response.body && response.body.details && response.body.details.kpiList) {
      const kpiList = response.body.details.kpiList;
      const kpiSub = response.body.details.kpiSub;
      const categories = kpiList.map((kpi: any) => kpi.status);
      //console.log('cadedw',categories)
      // Update the series and X-axis categories
      this.stackedColumnSeries = [
        {
          name: 'Counts',
          data: kpiList.map((kpi: any) => kpi.count) // Map count values for data series
        }
      ];
      this.stackedColumnChartOptions = {
        ...this.stackedColumnChartOptions, // Preserve existing options
        xaxis: {
          ...this.stackedColumnChartOptions.xaxis,
          categories: categories // Assign the new categories here
        },
        series: this.stackedColumnSeries
      };
      // this.stackedColumnChartOptions.xaxis.categories = kpiSub.map((kpi: any) => kpi.status); // Map status values to X-axis categories

      // Update the chart options
      this.stackedColumnChartOptions.series = this.stackedColumnSeries;

      //console.log('Updated stackedColumnSeries:', this.stackedColumnSeries);
      // //console.log('Updated X-axis categories:', this.stackedColumnChartOptions.xaxis.categories);
    } else {
      //console.error('Invalid response structure:', response);
    }
  });

}
  async loadDashboardData(type: string) {
    try {
      let response: any;
  
      switch (type) {
        case 'dpr':
          response = await this.getDashboardData(Apiendpoint.getDprDashboard);
          break;
        case 'mir':
          response = await this.getDashboardData(Apiendpoint.getMirDashboard);
          break;
        case 'fir':
          response = await this.getDashboardData(Apiendpoint.getFirDashboard);
          break;
        default:
          throw new Error('Invalid dashboard type');
      }
      if(!this.currentUrl.includes('fir')){
        
        if (response && response.body && response.body.details && response.body.details.kpiList) {
          const kpiList = response.body.details.kpiList;
          const isCountPresent = response.body.details.kpiList.some((item: { count: number; }) => item.count > 0);

          // Map data to chart options
          const chartLabels = kpiList.map((kpi: any) => kpi.status);
          if(isCountPresent){
            const chartSeries = kpiList.map((kpi: any) => kpi.count);
            this.updateChartOptions(chartSeries, chartLabels);
    
          //console.log('Chart updated with:', { chartLabels, chartSeries });
          }else{
            const chartSeries = [1,2,3,4]
            this.updateChartOptions(chartSeries, chartLabels);
    
          //console.log('Chart updated with:', { chartLabels, chartSeries });
          }
    
          // Update chart
          
        } else {
          //console.error('Invalid response structure:', response);
        }
      }else{
        
        if (response && response.body && response.body.kpiList) {
          // Map the status to chartLabels and count to chartSeries
          const isCountPresent = response.body.kpiList.some((item: { count: number; }) => item.count > 0);

          const chartLabels = response.body.kpiList.map((kpi: any) => kpi.status);
          if(isCountPresent){
            const chartSeries = response.body.kpiList.map((kpi: any) => kpi.count);
            this.updateChartOptions(chartSeries, chartLabels);

          }else{
            const chartSeries = [2,2,2,2]
          this.updateChartOptions(chartSeries, chartLabels);
          }
    
          // Example: Logging the updated chart data
        } else {
          //console.error('Invalid response structure:', response);
        }
      }
      if(response.body == null){
        const chartLabels = ['A','B','C','D']
        const chartSeries = [2,2,2,2]
        this.updateChartOptions(chartSeries, chartLabels);
      }
      
    } catch (error) {
      //console.error('Failed to load data', error);
    }
    
  }
  
  // Helper method to fetch dashboard data
  private getDashboardData(endpoint: string): Promise<any> {
    const userId = Number(sessionStorage.getItem('loggedInUser'));
    const cmId = this.roleName == 'Construction Manager' ? this.personNumber :''
    
    const params = { userId };
    if(this.currentUrl.includes('fir')){
      return this.firService.getDashboard(userId, endpoint).toPromise();

    }else{
      return this.firService.getMIRDashboard(userId, cmId,endpoint).toPromise();

    }
  
  }
  
  updateChartOptions(series: number[], labels: string[]) {
    this.chartOptions.series = series;
    this.chartOptions.labels = labels;

    // Trigger a re-render of the chart with updated options
    if (this.chart) {
      this.chart.updateOptions(this.chartOptions);
    }
  }
  updateStackedColumnSeries(series: any[]) {
    
    // this.stackedColumnSeries = series;
  
    // Trigger a re-render of the chart with updated series
   
    // if (this.chart) {
    //   this.chart.updateOptions({
    //     series: series,
    //   });
    // }
  } 
  getAllDprList(statusCode: number) {
    
    // this.dprService.getAllDprActivityList(statusCode, Apiendpoint.getAssignedActivityList).subscribe((response: { body: { count: number; }; }) => {
    //   this.dprCount = response.body.count || 0;
    //   this.animateCounter('dprCount', this.dprCount);
    
    // })
  }
  getAllmir(){
    const params = {
      status: 'e',  // Use the activeStatusCode directly
      mirNoSearchText: ''
    };
    this.mirService.getAllMir(params,Apiendpoint.getAllMIR).subscribe((res:any)=>{
      this.mirCount = res.body.count;
      this.animateCounter('mirCount', this.mirCount);
    })
  }
  getAllFir(){
    const params = {
      status: 'e',
      firNoSearchText: ''
    };
    this.firService.getAllFir(params,Apiendpoint.getAllFIR).subscribe((res)=>{
    this.firCount = res.body.count;
    this.animateCounter('firCount', this.firCount);
    })

  }
  animateCounter(property: keyof this, target: number) {
    let current = 0;
    const increment = target / 100;

    const interval = setInterval(() => {
      current += increment;
      if (current >= target) {
        (this[property] as number) = target;
        clearInterval(interval);
      } else {
        (this[property] as number) = Math.ceil(current);
      }
    }, 8);
  }

}
