import { Component, ViewChild } from '@angular/core';
import { ChartOptions } from '../dashboard/dashboard.component';
import { ChartComponent, NgApexchartsModule } from 'ng-apexcharts';
import { FirService } from '../services/fir.service';
import { Apiendpoint } from '../api/apiendpoint';

@Component({
  selector: 'app-mir-status-dashboard',
  standalone: true,
  imports: [NgApexchartsModule],
  templateUrl: './mir-status-dashboard.component.html',
  styleUrl: './mir-status-dashboard.component.scss'
})
export class MirStatusDashboardComponent {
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
      categories: []  // Categories for the X axis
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
  roleName:any;
  @ViewChild("chart") chart: ChartComponent | undefined;
constructor(private firService:FirService){

}
  ngOnInit(){
    this.roleName = sessionStorage.getItem('roleName');
    const params = {
      userId: Number(sessionStorage.getItem('loggedInUser')),
      cmId: this.roleName == 'Construction Manager' ? sessionStorage.getItem('personNumberTdc'):'',// Convert to number
    };

    this.firService.getMIRDashboard(params.userId,params.cmId, Apiendpoint.getMirDashboard).subscribe((response) => {
      if (response && response.body && response.body.details && response.body.details.kpiList) {
        const kpiList = response.body.details.kpiList;
        const kpiSub = response.body.details.kpiSub;
        const categories = kpiSub.map((kpi: any) => kpi.status);
        //console.log('cadedw',categories)
        // Update the series and X-axis categories
        // const isCountPresent = response.body.details.kpiList.some((item: { count: number; }) => item.count > 0);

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
