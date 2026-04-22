// import { Component, OnInit } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { NgApexchartsModule } from 'ng-apexcharts';
// import {
//   ApexChart,
//   ApexNonAxisChartSeries,
//   ApexTitleSubtitle,
//   ApexDataLabels,
//   ApexPlotOptions,
//   ApexFill,
//   ApexTooltip
// } from 'ng-apexcharts';
// import { Apiendpoint } from '../api/apiendpoint';
// import { DprService } from '../services/dpr.service';

// export type ChartOptions = {
//   series: ApexNonAxisChartSeries;
//   chart: ApexChart;
//   title: ApexTitleSubtitle;
//   dataLabels: ApexDataLabels;
//   plotOptions: ApexPlotOptions;
//   fill: ApexFill;
//   labels: string[];
//   tooltip: ApexTooltip;
//   colors?: string[];
// };

// @Component({
//   selector: 'app-dpr-dashboard',
//   standalone: true,
//   imports: [CommonModule, FormsModule, NgApexchartsModule],
//   templateUrl: './dpr-dashboard.component.html',
//   styleUrls: ['./dpr-dashboard.component.scss']
// })
// export class DprDashboardComponent implements OnInit {

//   constructor(private dprService: DprService) {}

//   selectedEngineerId: number = 0;

//   engineerData: { [key: number]: { pending: number; inProgress: number; completed: number; forecast: number; } } = {
//     0: { pending: 40, inProgress: 40, completed: 10, forecast: 10 },
//     1: { pending: 30, inProgress: 30, completed: 20, forecast: 20 },
//     2: { pending: 25, inProgress: 25, completed: 25, forecast: 25 },
//     3: { pending: 35, inProgress: 35, completed: 15, forecast: 15 },
//     4: { pending: 20, inProgress: 40, completed: 20, forecast: 20 },
//     5: { pending: 10, inProgress: 50, completed: 20, forecast: 20 }
//   };

//   chartOptions: ChartOptions = {
//     chart: {
//       type: 'donut',  // Donut chart type
//       height: 350
//     },
//     series: [40, 40, 10, 10],  // Data for Pending, In Progress, Completed, Forecast
//     title: {
//       text: '',
//       align: 'center'
//     },
//     dataLabels: {
//       enabled: true,
//       formatter: (val, opts) => {
//         const total = opts.w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
//         const percentage = ((val as number) / (total as number) * 100).toFixed(2);  // Cast to number
//         return `${percentage}%`; // Show percentage
//       }
//     },
//     labels: ['Pending', 'In Progress', 'Completed', 'Forecast'],  // Labels for the segments
//     tooltip: {
//       enabled: true,
//       y: {
//         formatter: (val, { seriesIndex }) => `${val}% (${this.chartOptions.labels[seriesIndex]})`
//       }
//     },
//     plotOptions: {
//       pie: {
//         donut: {
//           size: '65%',  // Donut size
//           labels: {
//             show: true,
//             total: {
//               show: true,
//               label: 'Total',  // Display "Total" in the center of the donut
//               formatter: (w) => `${w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0)}%`
//             }
//           }
//         }
//       }
//     },
//     fill: {
//       opacity: 1
//     },
//     colors: ['#28C76F', '#EA5455', '#00CFE8', '#6C757D']  // Colors for each segment
//   };

//   siteEngineers: any[] = [];  // Initially empty

//   ngOnInit() {
//     this.updateChartData(0); // Default to the first engineer
//     this.getEmployeeList();  // Fetch employee list on init
//   }

//   onEngineerChange() {
//     this.updateChartData(this.selectedEngineerId);
//     this.getEmployeeList(); // Fetch employee list when the engineer is changed
//   }

//   updateChartData(engineerId: number) {
//     const data = this.engineerData[engineerId];
//     if (data) {
//       this.chartOptions.series = [
//         data.pending,
//         data.inProgress,
//         data.completed,
//         data.forecast
//       ];
//     }
//   }

//   empList: any; // Employee list

//   // Fetch employee list
//   getEmployeeList(): void {
//     const PersonNumberTdc = sessionStorage.getItem('loggedInUser');
//     const params = { PersonNumberTdc };
//     this.dprService.getSiteEngineerApi(params, Apiendpoint.getEngineerEmpId).subscribe({
//       next: (data: any) => {
//         this.empList = data.body.details;
//         // Populate siteEngineers from empList
//         this.siteEngineers = this.empList.map((employee: any) => ({
//           id: employee.id,
//           name: employee.name
//         }));
//         //console.log('Employee List:', this.siteEngineers);
//       }
//     });
//   }

// }





import { ChangeDetectorRef, Component, Input, NgZone, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgApexchartsModule } from 'ng-apexcharts';
import { ApexChart, ApexNonAxisChartSeries, ApexTitleSubtitle, ApexDataLabels, ApexPlotOptions, ApexFill, ApexTooltip } from 'ng-apexcharts';
import { DprService } from '../services/dpr.service';
import { Apiendpoint } from '../api/apiendpoint'; // Ensure correct import
import { Router } from '@angular/router';
import { CommonService } from '../services/common.service';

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
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  legend: ApexLegend;
  stroke: ApexStroke;
};

@Component({
  selector: 'app-dpr-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, NgApexchartsModule],
  templateUrl: './dpr-dashboard.component.html',
  styleUrls: ['./dpr-dashboard.component.scss']
})
export class DprDashboardComponent implements OnInit {

  chartLabels: string[] = ['Pending', 'In Progress', 'Completed', 'Forecast'];
  legend: ApexLegend = {
    position: 'bottom',
    horizontalAlign: 'center',
    fontSize: '15px',
    markers: {
      // radius: 8
    },
    labels: {
      useSeriesColors: true
    }
  };
  selectedEngineerId: number = 0;
  empList: any[] = [];
  siteEngineers: any[] = [];
  selectedEngineer: any = {};
  personNumberTdc: any;
  projectNumber: any;
  projectNo: any;

  // Initial placeholder for chart data
  // chartOptions: ChartOptions = {
  //   chart: {
  //     type: 'donut',
  //     height: 350
  //   },
  //   series: [0, 0, 0, 0], // Default values for Pending, In Progress, Completed, Forecast
  //   title: {
  //     text: '',
  //     align: 'center'
  //   },
  //   dataLabels: {
  //     enabled: true,
  //     formatter: (val, opts) => {
  //       const total = opts.w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
  //       const percentage = ((val as number) / (total as number) * 100).toFixed(2);
  //       return `${percentage}%`; // Show percentage
  //     }
  //   },
  //   labels: ['Pending', 'In Progress', 'Completed', 'Forecast'],
  //   tooltip: {
  //     enabled: true,
  //     y: {
  //       formatter: (val, { seriesIndex }) => `${val}% (${this.chartOptions.labels[seriesIndex]})`
  //     }
  //   },
  //   plotOptions: {
  //     pie: {
  //       donut: {
  //         size: '65%',
  //         labels: {
  //           show: true,
  //           total: {
  //             show: true,
  //             label: 'Total',
  //             formatter: (w) => `${w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0)}%`
  //           }
  //         }
  //       }
  //     }
  //   },
  //   fill: {
  //     opacity: 1
  //   },
  //   colors: ['#28C76F', '#EA5455', '#00CFE8', '#6C757D']
  // };



  @Input() set pjtNo(value: any) {
    if (value) {
      this.projectNumber = value;
      this.projectNo = value;
      this.getEmployeeList();
      console.log('Projects updated:', this.projectNo);
    }
  }

  chartOptions: ChartOptions = {
    chart: {
      type: 'donut',
      height: 285,
      events: {
        dataPointSelection: (event: any, chartContext: any, config: any) => {
          const selectedLabel = this.chartLabels[config.dataPointIndex];
          this.onLabelClick(selectedLabel);
        }
      }
    },
    series: [0, 0, 0, 0], // Default values for Pending, In Progress, Completed, Forecast
    title: {
      text: '',
      align: 'center'
    },
    dataLabels: {
      enabled: true,
      // formatter: (val, opts) => {
      //   const total = opts.w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
      //   if (total === 0) return '0%'; // Prevent division by 0 and show 0% when the total is 0
      //   const percentage = ((val as number) / total * 100).toFixed(2);
      //   return `${percentage}%`; // Show percentage
      // }
    },
    labels: ['Pending', 'In Progress', 'Completed', 'Forecast'],
    tooltip: {
      enabled: true,
      y: {
        formatter: (val, { seriesIndex }) => `${val} (${this.chartOptions.labels[seriesIndex]})`
      }
    },
    plotOptions: {
      pie: {
        donut: {
          size: '65%',
          labels: {
            show: true,
            total: {
              show: true,
              label: 'Total',
              formatter: (w) => {
                const total = w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
                return `${total}`; // Show total of all sections
                //   if (total === 0) {
                //     return `0%`; // Show 0% when there's no data
                //   }
                //   return `100%`; //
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
    xaxis: {
      // Customize the xaxis if necessary
    },
    yaxis: {
      // Customize the yaxis if necessary
    },
    legend: {
      position: 'bottom',// Align legend to the bottom if required
      show: true,
      horizontalAlign: 'center',
      fontSize: '12px',
      labels: {
        useSeriesColors: true         // Use the series colors for the legend labels
      },   // Center the legend horizontally
      markers: {
        // Optional: you can customize marker radius or other properties here
      }
    },
    stroke: {
      show: true,
      width: 1,
      colors: ['#fff'],
    }
  };


  constructor(private dprService: DprService, private commonService: CommonService, private router: Router, private cdr: ChangeDetectorRef, private ngZone: NgZone) { }

  ngOnInit() {
    const personNumberTdc = sessionStorage.getItem('personNumberTdc');
    this.projectNumber = sessionStorage.getItem('projectNumber') ? sessionStorage.getItem('projectNumber') : this.projectNo;
    this.personNumberTdc = personNumberTdc;
    if (!personNumberTdc) {
      //console.error('PersonNumberTdc is not found in session storage.');
      return;
    }

    // Set the default selected engineer ID to 0 (All Engineers)
    this.selectedEngineerId = Number(personNumberTdc);
    this.getEmployeeList();  // Fetch employee list and dashboard data on init
  }

  // Fetch employee list from the service
  getEmployeeList(): void {
    //debugger;
    const personNumberTdc = sessionStorage.getItem('personNumberTdc'); // Ensure personNumberTdc is set in session storage
    if (!personNumberTdc) {
      //console.error('PersonNumberTdc is not found in session storage.');
      return;
    }
    const proNo = this.projectNumber ? this.projectNumber : sessionStorage.getItem('projectNumber');
    console.log(this.projectNumber, 'prono')
    const cmId = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');

    const params = { PersonNumberTdc: personNumberTdc }; // Fix variable name to match
    const param = { projectNo: proNo, ConstructionManagerId: role == 'Construction Manager' ? cmId : '' }
    this.commonService.getAllSiteEngineers2SIteEng(param, Apiendpoint.SiteEngineerDropdown).subscribe({
      next: (data: any) => {
        this.empList = data.body.details;
        //console.log('emmm',this,this.empList)
        this.siteEngineers = this.empList.map((employee: any) => ({
          id: employee.siteengineerID,
          name: employee.siteEngineerName
        }));

        // Set default selected engineer (if available)
        if (this.siteEngineers.length > 0) {
          // this.selectedEngineerId = Number(personNumberTdc);
          // this.selectedEngineer = this.siteEngineers.find(engineer => engineer.id === this.selectedEngineerId) || this.siteEngineers[0];
          // this.selectedEngineerId = 0;  // Default to All Engineers
          this.selectedEngineerId = this.selectedEngineerId || Number(personNumberTdc);  // Use personNumberTdc to set selectedEngineerId
          this.getDPRDashBoardDetails(this.selectedEngineerId);


        }

        // Fetch dashboard details for the default engineer (based on PersonNumberTdc)
        // this.getDPRDashBoardDetails(this.selectedEngineerId);
      },
      error: (err) => {
        //console.error('Error fetching employee list:', err);
      }
    });
  }

  // Fetch the DPR Dashboard details for the selected engineer
  getDPRDashBoardDetails(empId: number): void {
    // Check if it's "All Engineers" (empId = 0)
    if (empId === 0) {
      //console.log('Fetching aggregated data for all engineers...');
      // You could either skip fetching or fetch aggregated data here
      this.chartOptions.series = [0, 0, 0, 0]; // Default empty or aggregated values
      return;
    }

    if (!empId || empId.toString().trim() === '') {
      return;
    }


    const role = sessionStorage.getItem('roleName');
    // Create params for the service call
    const params = { EmpId: empId, projectNo: this.projectNumber, cmId: role == 'Construction Manager' ? this.personNumberTdc : '' };

    // Call the service method
    this.dprService.getDPRDashBoardDetailsforCm(params, Apiendpoint.DPRGetDPRDashBoardDetails_ForWeb).subscribe({
      next: (data: any) => {
        if (!data?.body?.details?.kpiList) {
          //console.error('No valid data available for the selected engineer.');
          return;
        }

        const kpiList = data.body.details.kpiList;

        // Update chart data from KPI list
        this.chartOptions.series = [
          kpiList.find((kpi: any) => kpi.status === 'Pending')?.count || 0,
          kpiList.find((kpi: any) => kpi.status === 'In Progress')?.count || 0,
          kpiList.find((kpi: any) => kpi.status === 'Completed')?.count || 0,
          kpiList.find((kpi: any) => kpi.status === 'Forecast')?.count || 0
        ];
      },
      error: (err) => {
        //console.error('Error fetching DPR data:', err);
      }
    });
  }
  // onLabelClick(selectedLabel: string) {
  //   //console.log('Label clicked:', selectedLabel);

  //   this.ngZone.run(() => {
  //     this.router.navigateByUrl('/dashboard').then(() => {
  //       this.cdr.detectChanges(); // Force Angular to detect changes and render the component
  //     });
  //   });
  // }
  
  onLabelClick(selectedLabel: string) {
  const roleName = sessionStorage.getItem('roleName'); // get role from session storage

  // Restrict routing if roleName is 'Project Director'
  if (roleName === 'Project Director') {
    console.warn('Navigation restricted for Project Director');
    return; // stop further execution
  }

  this.ngZone.run(() => {
    this.router.navigate(['/actbreak'], {
      queryParams: {
        status: selectedLabel,
        engineerId: this.selectedEngineerId
      }
    }).then(() => {
      this.cdr.detectChanges();
    });
  });
}



  // Handle engineer selection change
  // onEngineerChange(selectedEngineerId: number) {
  //   this.selectedEngineerId = selectedEngineerId;
  //   this.getDPRDashBoardDetails(selectedEngineerId);
  // }


  onEngineerChange(selectedEngineerId: number) {
    this.selectedEngineerId = selectedEngineerId;

    // If "All Engineers" is selected, display default or aggregated data
    if (selectedEngineerId === 0) {
      //console.log('Displaying aggregated data for all engineers');
      this.getDPRDashBoardDetails(selectedEngineerId);  // Optionally handle the aggregation here
    } else {
      this.getDPRDashBoardDetails(selectedEngineerId);
    }

  }

}

