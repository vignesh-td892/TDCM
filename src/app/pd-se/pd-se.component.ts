import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { NgApexchartsModule } from 'ng-apexcharts';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { RadialChartOptions } from '../dpr-status/dpr-status.component';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, Router } from '@angular/router';
import { NgSelectModule } from "@ng-select/ng-select";

@Component({
  selector: 'app-pd-se',
  standalone: true,
  imports: [CommonModule, NgApexchartsModule, NgSelectModule],
  templateUrl: './pd-se.component.html',
  styleUrl: './pd-se.component.scss'
})
export class PdSeComponent {
  donutChartOptions: any;
  donutjobOptions: any;
  assignedCount: any;
  unassignedCount: any;
  jobcategory: any;
  jobcount: any;
  schedulePercentage: any;
  performancePercentage: any;
  projectNumber: any;
  state: any;
  constructor(private commonservice: CommonService, private toastr: ToastrService, private route: Router, private router: ActivatedRoute) { }
  scheduleCompletionChart: RadialChartOptions = {
    series: [0],
    chart: {
      type: 'radialBar',
      offsetY: -20,
    },
    plotOptions: {
      radialBar: {
        startAngle: -90,
        endAngle: 90,
        track: {
          background: '#e7e7e7',
          strokeWidth: '97%',
          margin: 5,
        },
        dataLabels: {
          name: {
            show: true,
            color: '#777',
            offsetY: 20,
            fontSize: '14px',
            // formatter: () => 'Scheduled'
          },
          value: {
            offsetY: -2,
            fontSize: '22px',
            formatter: (val: number) => `${val}%`
          },
        },
      },
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'light',
        shadeIntensity: 0.4,
        inverseColors: false,
        opacityFrom: 1,
        opacityTo: 1,
        stops: [0, 50, 53, 91],
      },
    },
    labels: [''],
  };

  actualCompletionChart: RadialChartOptions = {
    series: [0],
    chart: {
      type: 'radialBar',
      offsetY: -20,
    },
    plotOptions: {
      radialBar: {
        startAngle: -90,
        endAngle: 90,
        track: {
          background: '#e7e7e7',
          strokeWidth: '97%',
          margin: 5,
        },
        dataLabels: {
          name: {
            show: true,
            color: '#777',
            offsetY: 20,
            fontSize: '14px',
            // formatter: () => 'Actual'
          },
          value: {
            offsetY: -2,
            fontSize: '22px',
            formatter: (val: number) => `${val}%`
          },
        },
      },
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'light',
        shadeIntensity: 0.4,
        inverseColors: false,
        opacityFrom: 1,
        opacityTo: 1,
        stops: [0, 50, 53, 91],
      },
    },
    labels: [''],
  };

  ngOnInit() {
    this.projectNumber = this.router.snapshot.queryParamMap.get('id');
    console.log('Project ID:', this.projectNumber);
    this.state = this.router.snapshot.queryParamMap.get('state'), toString;
    console.log('state', this.state);
    // this.getSpeedoMeterValues();
    this.getjobdetails();
    this.getmanpowercount();
    if (this.state === 'project') {
      this.scheduleCompletionChart.series = [history.state.schedule];
      this.actualCompletionChart.series = [history.state.performance];
    }
    // if(history.state.schedule && history.state.performance)
  }
  initCharts() {
    const customColors = ['#FF5733', '#33FF57', '#3357FF', '#F0E130', '#FF8C00'];

    this.donutChartOptions = {
      series: [this.assignedCount, this.unassignedCount],

      chart: {
        type: 'pie',
        height: 300
      },

      labels: ['Assigned', 'Unassigned'],

      colors: ['#FF5733', '#33FF57'],

      plotOptions: {
        pie: {
          customScale: 0.85
        }
      }
    };
  }

  getSpeedoMeterValues() {
    const params = { projectNo: this.projectNumber }
    this.commonservice.getSpeedoMeterChart(Apiendpoint.CalculateCompletionPercentagesAsync, params).subscribe({
      next: (response: any) => {
        this.schedulePercentage = response.body.schedulePercentage;
        this.performancePercentage = response.body.performancePercentage;

        this.scheduleCompletionChart.series = [this.schedulePercentage];
        this.actualCompletionChart.series = [this.performancePercentage];
        this.initCharts();
      },
      error: (error) => {
        this.toastr.error('An unexpected error occurred. Please try again later.', 'Error', {
          timeOut: 3000,
          positionClass: 'toast-top-right',
          progressBar: false
        });
      }
    });
  }
  getjobdetails() {
    const cm = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    const param = { projectId: this.projectNumber, cmId: role == 'Construction Manager' ? cm : '' };
    // const param = { projectId: this.projectNumber,cmId:cm };
    this.commonservice.getAllSiteEngineersforcm(param, Apiendpoint.EmployeeGetJobWiseManpowerByProject).subscribe(
      (res) => {
        if (res.body) {
          //console.log('Response:manpower2ss', res);

          // Extract job categories and counts

          this.jobcount = res.body.details?.map((item: { employeeCount: any }) => item?.employeeCount);
          this.jobcategory = res.body.details.map((item: { category: any }) => item?.category);

          //console.log('Categories:', this.jobcategory);
          //console.log('Counts:', this.jobcount);

          // Update the donut chart with fetched data
          this.donutjobOptions = {
            series: this.jobcount,

            chart: {
              type: 'donut',
              height: 300
            },

            labels: this.jobcategory,

            colors: ['#FF5733', '#33FF57', '#3357FF', '#F0E130', '#FF8C00'],

            plotOptions: {
              pie: {
                donut: {
                  size: '70%',
                  labels: {
                    show: true,
                    total: {
                      show: true,
                      label: 'Total',
                      fontSize: '18px',
                      color: '#000',

                      formatter: () => {
                        return this.jobcount.reduce((a: any, b: any) => a + b, 0);
                      }
                    }
                  }
                }
              }
            }
          };
        } else {
          //console.error('No data found in the response');
        }
      },
      (error: any) => {
        //console.error('Error fetching manpower count:', error);
      }
    );
  }

  getmanpowercount() {
    // EmployeeGetOverAllManpowerByProject
    const cm = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    const param = { projectId: this.projectNumber, cmId: role == 'Construction Manager' ? cm : '' };
    this.commonservice.getAllSiteEngineersforcm(param, Apiendpoint.EmployeeGetOverAllManpowerByProject).subscribe(
      (res: { body: { overAllCount: number; assignedManPowerCount: number; unAssignedManPowerCount: number; }; }) => {
        if (res.body) {
          //console.log('Response:manpower', res);

          // Store counts in component properties
          this.assignedCount = res.body?.assignedManPowerCount;
          this.unassignedCount = res.body?.unAssignedManPowerCount;
          this.donutChartOptions = {
            series: [this.assignedCount, this.unassignedCount],
            chart: { type: 'pie', height: 300 },
            labels: ['Assigned', 'Unassigned'],
            colors: ['#42ff33', '#ff3333']
          };
          // Initialize the chart with fetched data
          this.initCharts();
        } else {
          //console.error('No data found in the response');
        }
      },
      (error: any) => {
        //console.error('Error fetching manpower count:', error);
      }
    );
  }

}
