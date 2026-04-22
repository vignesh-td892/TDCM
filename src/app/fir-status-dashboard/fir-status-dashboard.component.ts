import { Component, ViewChild } from '@angular/core';
import { ChartComponent, NgApexchartsModule } from 'ng-apexcharts';
import { ChartOptions } from '../dashboard/dashboard.component';
import { Apiendpoint } from '../api/apiendpoint';
import { FirService } from '../services/fir.service';

@Component({
  selector: 'app-fir-status-dashboard',
  standalone: true,
  imports: [NgApexchartsModule],
  templateUrl: './fir-status-dashboard.component.html',
  styleUrl: './fir-status-dashboard.component.scss'
})
export class FirStatusDashboardComponent {
stackedColumnSeries: any[] = [
    { name: '', data: [] },
    { name: '', data: [] },
    { name: '', data: [] },
  ];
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
      categories: ['', '', '']  // Categories for the X axis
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

  };
  @ViewChild("chart") chart: ChartComponent | undefined;
  constructor(private firService:FirService){
    
  }
    ngOnInit(){
      const params = {
        userId: Number(sessionStorage.getItem('loggedInUser')) // Convert to number
      };
  
      this.firService.getDashboard(params.userId, Apiendpoint.getFirDashboard).subscribe((response:any) => {
        if (response && response.body && response.body && response.body.kpiList) {
          const kpiList = response.body.kpiList;
          //console.log('kpii',kpiList)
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
          //console.log('Updated X-axis categories:', this.stackedColumnChartOptions.xaxis.categories);
        } else {
          //console.error('Invalid response structure:', response);
        }
      });
  }
}
