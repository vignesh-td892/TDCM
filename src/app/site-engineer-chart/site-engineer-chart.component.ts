import { Component } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';
import { FirService } from '../services/fir.service';
// import { NgApexchartsModule } from 'ng-apexcharts/lib/ng-apexcharts.module';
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


@Component({
  selector: 'app-site-engineer-chart',
  standalone: true,
  imports: [],
  templateUrl: './site-engineer-chart.component.html',
  styleUrl: './site-engineer-chart.component.scss'
})
export class SiteEngineerChartComponent {
  }
