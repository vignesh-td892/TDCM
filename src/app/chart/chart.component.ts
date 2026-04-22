import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { NgApexchartsModule } from 'ng-apexcharts';
import { ChangeDetectorRef } from '@angular/core';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';

export type ChartOptions = {
  chart: any;
  series: any;
  labels?: any;
  title?: any;
  dataLabels?: any;
  plotOptions?: any;
  fill?: any;
  xaxis?: any;
  yaxis?: any;
  legend?: any;
  stroke?: any;
};

@Component({
  selector: 'app-chart',
  standalone: true,
  imports: [CommonModule, NgApexchartsModule,NgbTooltipModule],
  templateUrl: './chart.component.html',
  styleUrls: ['./chart.component.scss']
})
export class ChartComponent {
  firstChartLabels: string[] = ['Dented Rim', 'Rimcut', 'Bulge', 'Dented Body', 'Other'];
  firstChartData: number[] = [25, 14, 11, 35, 15];

  secondChartData: number[] = []; // Empty initially
  secondChartLabels: string[] = []; // Empty initially
  isSecondChartVisible: boolean = false; // Initially hidden
   secondChartTitle: string = '';

  subCategoryMapping: { [key: string]: { labels: string[]; data: number[] } } = {
    'Dented Rim': { labels: ['Type A', 'Type B'], data: [60, 40] },
    'Rimcut': { labels: ['Leaks', 'Lip', 'Vee', 'Scratches'], data: [4, 2, 2, 7] },
    'Bulge': { labels: ['Minor', 'Severe'], data: [70, 30] },
    'Dented Body': { labels: ['Front', 'Rear'], data: [55, 45] },
    'Other': { labels: ['Misc 1', 'Misc 2'], data: [50, 50] }
  };

  thirdChartData: number[] = [40, 40, 10, 10];
  thirdChartLabels: string[] = ['Pending', 'In Progress', 'Forecast', 'Completed'];

  fourthChartData: number[] = [40, 40, 10, 10];
  fourthChartLabels: string[] = ['Pending', 'In Progress', 'Forecast', 'Completed'];

  firstChartOptions!: ChartOptions;
  secondChartOptions!: ChartOptions;
  thirdChartOptions!: ChartOptions;
  fourthChartOptions!: ChartOptions;

  constructor(private cdr: ChangeDetectorRef) {
    this.initializeCharts();
  }

  initializeCharts() {
    const commonChartOptions: ChartOptions = {
      chart: { type: 'donut' },
      series: [],
      title: { text: '', align: 'center' },
      dataLabels: { enabled: true },
      plotOptions: { pie: { donut: { size: '70%' } } },
      fill: { colors: ['#E74C3C', '#27AE60', '#8E44AD', '#2980B9', '#E67E22', '#3498DB', '#C0392B', '#1ABC9C'] },
      legend: { position: 'bottom' },
      stroke: { show: true, width: 2, colors: ['#fff'] }
    };

    // First Chart (Main Categories)
    this.firstChartOptions = {
      ...commonChartOptions,
      series: this.firstChartData,
      labels: this.firstChartLabels,
      title: { text: '', align: 'center' }
    };

    // Second Chart (Initially Hidden)
    this.secondChartOptions = {
      ...commonChartOptions,
      series: [],
      labels: [],
      title: { text: '', align: 'center' }
    };

    // Third and Fourth Charts
    this.thirdChartOptions = {
      ...commonChartOptions,
      series: this.thirdChartData,
      labels: this.thirdChartLabels,
      title: { text: '', align: 'center' }
    };

    this.fourthChartOptions = {
      ...commonChartOptions,
      series: this.fourthChartData,
      labels: this.fourthChartLabels,
      title: { text: '', align: 'center' }
    };
  }

  // Handle button clicks to update the second chart
  onButtonClick(index: number): void {
    const clickedLabel = this.firstChartLabels[index];
    const subcategory = this.subCategoryMapping[clickedLabel];

    if (subcategory) {
      this.secondChartOptions.series = [...subcategory.data];
      this.secondChartOptions.labels = [...subcategory.labels];
      this.isSecondChartVisible = true; // Show the second chart
    }
  }

  // Update Second Chart on Click
  onChartClick(event: any): void {
    if (event?.dataPointIndex !== undefined) {
      const clickedLabel = this.firstChartLabels[event.dataPointIndex];

      if (this.subCategoryMapping[clickedLabel]) {
        this.secondChartOptions.series = [...this.subCategoryMapping[clickedLabel].data];
        this.secondChartOptions.labels = [...this.subCategoryMapping[clickedLabel].labels];

        // Update the title for the second chart
        this.secondChartTitle = clickedLabel;

        // Log for debugging
        //console.log(`Second chart data updated for ${clickedLabel}:`, this.secondChartOptions);

        // Force Change Detection
        this.secondChartOptions = { ...this.secondChartOptions };
        this.isSecondChartVisible = true; // Show the second chart
      } else {
        this.isSecondChartVisible = false; // Hide if no data
      }
    }
  }

  // Back to First Chart
  goBackToFirstChart(): void {
    this.isSecondChartVisible = false;
    this.secondChartTitle = ''; // Reset the title when going back
  }

   // Show the respective second chart when a button is clicked
   onCategoryClick(category: string): void {
    if (this.subCategoryMapping[category]) {
      this.secondChartOptions.series = [...this.subCategoryMapping[category].data];
      this.secondChartOptions.labels = [...this.subCategoryMapping[category].labels];
      //console.log('category',category)
      this.secondChartTitle = category; // Update title for the second chart
      this.isSecondChartVisible = true; // Show second chart
    }
  }

}
