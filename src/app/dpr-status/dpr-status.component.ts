import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { NgApexchartsModule } from 'ng-apexcharts';
import { ApexChart, ApexNonAxisChartSeries, ApexTitleSubtitle, ApexDataLabels, ApexPlotOptions, ApexFill, ApexTooltip, ApexLegend, ApexStroke } from 'ng-apexcharts';
import { DprDashboardComponent } from '../dpr-dashboard/dpr-dashboard.component';
import { CommonService } from '../services/common.service';
import { CommonModule, DatePipe, Location, NgFor } from '@angular/common';
import { Apiendpoint } from '../api/apiendpoint';
import { DprService } from '../services/dpr.service';
import { ToastrService } from 'ngx-toastr';
import { FormsModule } from '@angular/forms';
import { dA } from '@fullcalendar/core/internal-common';
import {
  ApexAxisChartSeries,
  ApexXAxis,
} from "ng-apexcharts";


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
export type RadialChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  labels: string[];
  plotOptions: ApexPlotOptions;
  fill: ApexFill;
};
export type barChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  xaxis: ApexXAxis;
};
@Component({
  selector: 'app-dpr-status',
  standalone: true,
  imports: [NgApexchartsModule, DprDashboardComponent, CommonModule, FormsModule, NgFor], templateUrl: './dpr-status.component.html',
  styleUrl: './dpr-status.component.scss'
})

export class DprStatusComponent {
  dprHeaders: string[] = ['Act ID', 'Activity Description', 'Planned Start', 'Planned Finish', 'Actual Start', 'Actual Finish',
    'Planned Duration', 'Actual Duration', 'Delay Start (days)', 'Remaining Duration (Days)', 'Activity Status'];

  dprDetailsHeaders: string[] = ['DPR ID', 'Activity Id', 'BOQ No', 'Date', 'Total Qty', 'On Date Planned Qty', 'On Date Actual Achieved Qty', 'Schedule % Complete',
    'Performance % Complete', 'Man-Hours', 'Materials', 'Equipments'];
  showFirstTable: boolean = true;
  projectNumber: any;
  projectNo: any;
  ConstructionManagerId: any;
  reporterName: any;
  manpowerData: any[] = [];
  activityData: any[] = []
  donutChartOptions: any;
  donutsiteengineertOptions: any;
  manhourchart: any;
  donutjobOptions: any;
  barChartOptions: any;

  jobcategory: any;
  jobcount: any;
  siteEngineerName: any;
  manpowerCount: any;
  manhoursoverallcount: any;
  siteEngineerDetails: any[] = [];
  tableData: any[] = [];
  dprStatus: any[] = [];
  dprStatus1: any[] = [];
  dprStatusDetails: any;
  selectedActId: number | null = null;
  count: any;
  drillCount: any;
  activity: any;
  filteredStatusData: any[] = [];
  filteredStatusData1: any[] = [];
  filters: { [key: string]: string } = {};
  filtersStatus: { [key: string]: string } = {};
  displayFilter: boolean = false;
  displayDetailFilter: boolean = false;
  pageSize: number = 5; // Default entries per page
  pageSizes: number[] = [5, 10, 20, 50];
  currentPage: number = 1;
  sortColumn: string = 'Act ID';
  sortDirection: 'asc' | 'desc' = 'asc';
  sortColumn2: string = 'Date';
  sortDirection2: 'asc' | 'desc' = 'asc';
  isFiltering: boolean = false;
  searchQuery: any;
  schedulePercentage: any;
  performancePercentage: any;
  paginatedData: any[] = [];
  paginatedData1: any[] = [];
  totalActivities: any[] = [];
  activities: any[] = [];
  assignedCountManpower: number = 0;
  unassignedCountManpower: number = 0;
  assignedCount: number = 0;
  unassignedCount: number = 0;
  expandedRows: { [key: string]: boolean } = {};
  projectList: any[] = [];
  selectedPjtId!: number;
  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50;
  isShowBtn : boolean = false;

  constructor(private commonService: CommonService, private dprService: DprService, private toastr: ToastrService, private cdr: ChangeDetectorRef, private datePipe: DatePipe, public location : Location) {
    this.barChartOptions = {
      series: [
        {
          name: "",
          data: []
        }
      ],
      chart: {
        type: "bar",
        height: 350
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: "55%",
          endingShape: "rounded"
        }
      },
      dataLabels: {
        enabled: false
      },
      xaxis: {
        categories: []
      },
      title: {
        text: "Monthly Sales",
        align: "left"
      }
    };

  }

  ngOnInit() {
    //console.log('ngtriggred')
    this.getAllPjt();
    // this.projectNumber = sessionStorage.getItem('projectNumber');
    // this.initCharts();
    // this.getAllmanpower();
    // this.getAlldprData();
    // this.getmanpowercount();
    // this.getmanhourscount();
    // this.getAllActivites();
    // this.getAlldprData();
    // this.getSpeedoMeterValues();
    // this.initCharts();
    // setTimeout(() => {
    //   this.initCharts();
    //   this.cdr.detectChanges();
    // }, 0);
    // this.activityBreakdown(1);
    // this.activityBreakdown(2);
    // this.getMancountDistribution();
    // this.cdr.detectChanges();
    if (history.state.projectNo) {
      setTimeout(() => {
        this.selectedPjtId = history.state.projectNo;
        this.isShowBtn = history.state.showBtn;
        this.switchPjt()
      }, 500)
    }
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initCharts();
      this.cdr.detectChanges();
    }, 1000);
  }

  //check wheather logged user is pd or not
  get isPDLogin() {
    // return sessionStorage.getItem('roleName')?.toString() === 'Project Director'
  return (
  sessionStorage.getItem('roleName') === 'Project Director' ||
  sessionStorage.getItem('roleName') === 'Operational Director'
);
  }

  //fetch all project details
  getAllPjt() {
    if (!this.isPDLogin) {
      this.projectNumber = sessionStorage.getItem('projectNumber');
      this.loadAllData();
      return;
    }
    this.commonService.getAllProject({}, Apiendpoint.getAllProjects);
    this.commonService.allProject$.subscribe((pjtData: any[]) => {
      this.projectList = pjtData;
    });
  }

  //switch project information
  switchPjt() {
    console.log(this.selectedPjtId)
    this.projectNumber = this.selectedPjtId?.toString();
    this.loadAllData()
  }

  loadAllData() {
    this.getAllmanpower();
    this.getAlldprData();
    this.getmanpowercount();
    this.getmanhourscount();
    this.getAllActivites();
    this.getAlldprData();
    this.getSpeedoMeterValues();
    this.activityBreakdown(1);
    this.activityBreakdown(2);
    this.getMancountDistribution();
  }


  // Activity Chart
  dprActivityChart: ChartOptions = {
    series: [this.assignedCount, this.unassignedCount],
    chart: {
      type: 'donut',
      width: '380',
    },
    title: {
      text: 'Activity',
      align: 'center',
      style: {
        fontSize: '16px',
        fontWeight: 'bold',
        color: '#263238'
      }
    },
    labels: ['Assigned', 'Unassigned'],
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


  // Assigned Activity details Chart
  activityStatusChartOptions: ChartOptions = {
    series: [25, 25, 25, 25],
    chart: {
      type: 'donut',
      width: '100%',
    },
    title: {
      text: 'Assigned Activity details',
      align: 'left',
      style: {
        fontSize: '16px',
        fontWeight: 'bold',
        color: '#333'
      }
    },
    labels: ['Completed', 'In Progress', 'Pending', 'Forecast'],
    colors: ['#ffc107', '#17a2b8', '#28a745', '#dc3545'],
    tooltip: {
      enabled: true,
      style: {
        fontSize: '12px',
        fontFamily: 'Arial, sans-serif'
      }
    },
    legend: {
      position: 'bottom',
      horizontalAlign: 'center',
      fontSize: '15px',
      labels: {
        useSeriesColors: true
      }
    },
    plotOptions: {
      pie: {
        donut: {
          size: '50%',
          labels: {
            show: true,
            total: {
              show: true,
              label: 'Total',
              formatter: (w: { globals: { seriesTotals: any[]; }; }) => {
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
        fontFamily: 'Arial, sans-serif'
      }
    },
    fill: {
      opacity: 1
    }
  };


  getAlldprData() {
    //debugger;
    const person = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    const param = { projectId: this.projectNumber, cmId: role == 'Construction Manager' ? person : '' };
    this.commonService.getAllSiteEngineersforcm(param, Apiendpoint.GetDprStatus).subscribe((res) => {
      //console.log("fetched datas",res)
      this.dprStatus = res.body.details;
      //console.log('dprstatus log ',this.dprStatus)
      this.count = res.body.count;
      //console.log("count datas",this.count)
      this.filteredStatusData = [...this.dprStatus];
      //console.log("fetched datass",this.dprStatus);
      this.dprHeaders.forEach(header => {
        this.filters[header] = '';
      });
      this.paginatedData = [...this.dprStatus];
      this.updatePaginatedDetails();

    },
      (error: any) => {
        //console.error('Error fetching site engineer details:', error);
      }
    );
  }
  toggleExpand(firNo: any, event: Event): void {
    event.stopPropagation(); // Prevents triggering row click
    this.expandedRows[firNo] = !this.expandedRows[firNo];
  }

  activityBreakdown(statuscode: any) {
    //debugger;
    const proNumber = sessionStorage.getItem('projectNumber');
    const cmId = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName')
    this.dprService.getAllunassignedEmpwithcm(role == 'Construction Manager' ? cmId : '', statuscode, this.projectNumber, Apiendpoint.GetBOQActivityList)
      .subscribe((res) => {
        console.log(res, 'act chart')
        this.totalActivities = res.body.details;
        this.activities = [...this.totalActivities];
        if (statuscode === 1) {
          this.assignedCount = res.body.count;
        } else if (statuscode === 2) {
          this.unassignedCount = res.body.count;
        }

        this.updateAssignedChart();
      });
  }

  updateAssignedChart() {
    this.dprActivityChart = { ...this.dprActivityChart, series: [this.assignedCount, this.unassignedCount], };
    // this.cdr.detectChanges();
  }
  isBeforeYesterday(date: string | Date): boolean {
    // //debugger;
    const inputDate = new Date(date);
    const today = new Date();

    const yesterday = new Date(today);

    yesterday.setDate(today.getDate() - 1);

    // Normalize time
    inputDate.setHours(0, 0, 0, 0);
    yesterday.setHours(0, 0, 0, 0);

    return inputDate < yesterday;
  }


  applyFilter() {
    this.currentPage = 1;
    this.filteredStatusData = this.dprStatus.filter(row => {
      return this.dprHeaders.every(header => {
        const filterValue = this.filters[header]?.trim().toLowerCase() || '';
        const rowValue = this.getRowValue(row, header)?.toString().toLowerCase() || ''; // The value from the row
        return rowValue.includes(filterValue);
      });
    });
    this.updatePaginatedDetails()
    // this.cdr.detectChanges();
  }

  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'DPR ID': return row.dpR_ID;
      case 'Act ID': return row.activityId;
      case 'Activity Description': return row.activityDescription;
      case 'Planned Start': return row.plannedStart;
      case 'Planned Finish': return row.plannedFinish;
      case 'Actual Start': return row.actualStart ? this.datePipe.transform(row.actualStart, 'd MMM yyyy') : '';
      case 'Actual Finish': return row.actualFinish ? this.datePipe.transform(row.actualFinish, 'd MMM yyyy') : '';
      case 'Planned Duration': return row.plannedDuration;
      case 'Actual Duration': return row.actualDuration;
      case 'Delay Start (days)': return row.delayStart;
      case 'Remaining Duration (Days)': return row.remainingDuration;
      case 'Activity Status': return row.activityStatus;

      default: return '';
    }
  }
  toggleFilter() {
    this.displayFilter = !this.displayFilter;
    this.displayDetailFilter = !this.displayDetailFilter;
  }

  onRowClick(activityId: number): void {
    //debugger;
    const selectedActId = activityId;
    const cm = sessionStorage.getItem('personNumberTdc');
    const projectNo = this.projectNumber;
    //console.log("act id", activityId)

    this.commonService.getbasedonact({ selectedActId, projectNo, cm }, Apiendpoint.GetDprStatus).subscribe((res) => {
      //console.log("fetched datas",selectedActId)
      this.dprStatus1 = res.body.details;
      this.drillCount = res.body.count;

      //console.log("fetched datass",this.dprStatus1)
      this.displayDetailFilter = false;

      this.filteredStatusData1 = [...this.dprStatus1];
      this.paginatedData1 = [...this.filteredStatusData1]
      this.dprDetailsHeaders.forEach(header => {
        this.filtersStatus[header] = '';
      });
    },
      (error: any) => {
        //console.error('Error fetching site engineer details:', error);
      }
    );
    this.showFirstTable = false;
    this.resetPagination()

  }

  applyDetailsFilter() {
    this.filteredStatusData1 = this.dprStatus1.filter(row => {
      return this.dprDetailsHeaders.every(header => {
        const filterValue = this.filtersStatus[header]?.trim().toLowerCase() || '';
        const rowValue = this.getDetailsRowValue(row, header)?.toString().toLowerCase() || ''; // The value from the row
        return rowValue.includes(filterValue);
      });
    });
    this.updatePaginatedDetails()
    // this.cdr.detectChanges();
  }

  getDetailsRowValue(row: any, header: string): any {
    switch (header) {
      case 'Activity Id': return row.activityId;
      case 'Date': return row.date;
      case 'Total Qty': return row.totalQTY;
      case 'On Date Planned Qty': return row.onDatePlannedQTY;
      case 'On Date Actual Achieved Qty': return row.onDateActualAchievedQTY;
      case 'Schedule % Complete': return row.scheduleComplete;
      case 'Performance % Complete': return row.performanceComplete;
      case 'Man-Hours': return row.manHours;
      case 'Materials': return row.material;
      case 'Equipments': return row.equipment;

      default: return '';
    }
  }

  getmanpowercount() {
    // EmployeeGetOverAllManpowerByProject
    const user = sessionStorage.getItem('loggedInUser');
    const role = sessionStorage.getItem('roleName');
    const param = { cmId: role == 'Construction Manager' ? user : '', projectId: this.projectNumber };
    this.commonService.getAllSiteEngineersforcm(param, Apiendpoint.EmployeeGetOverAllManpowerByProject).subscribe(
      (res: { body: { overAllCount: number; assignedManPowerCount: number; unAssignedManPowerCount: number; }; }) => {
        if (res.body) {
          //debugger;
          //console.log('Response:manpower', res);
          console.log(res, 'man power')
          // Store counts in component properties
          this.assignedCountManpower = res.body.assignedManPowerCount;
          this.unassignedCountManpower = res.body.unAssignedManPowerCount;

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

  getAllmanpower() {
    //debugger;
    const Id = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    const param = { projectId: this.projectNumber, cmId: role == 'Construction Manager' ? Id : '', statuscode: 1 };
    this.commonService.getAllSiteEngineersdpr(param, Apiendpoint.dprPosted).subscribe(
      (res) => {
        // Check if details array is available and has data
        if (res.body && res.body.details && res.body.details.length > 0) {
          this.siteEngineerName = res.body.details.map((item: { name: any; }) => item.name);
          this.manpowerCount = res.body.details.map((item: { employeeCount: any }) => item.employeeCount);
          // this.donutsiteengineertOptions = {
          //   series: this.manpowerCount,
          //   chart: { type: 'bar' },
          //   labels: this.siteEngineerName,
          // };

        } else {
          //console.error('No details found in the response');

        }
      },
      (error: any) => {
        //console.error('Error fetching site engineer details:', error);
      }
    );
  }

  getmanhourscount() {
    const user = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    const param = { projectId: this.projectNumber, cmId: role == 'Construction Manager' ? user : '' };
    this.commonService.getAllSiteEngineersforcm(param, Apiendpoint.GetSiteEngineerWiseManHours).subscribe(
      (res: { body: { count: number; details: { siteEngineerName: string; manHours: number; }[]; }; }) => {
        if (res.body) {
          console.log('Response: manpower', res);
          this.manhoursoverallcount = res.body.details.map((item: { manHours: any }) => item.manHours);
          this.siteEngineerDetails = res.body.details.map((item: { siteEngineerName: any }) => item.siteEngineerName);
          const siteEngineerData: any = res.body.details[0];

          this.manpowerCount = siteEngineerData?.siteEngineers?.map((item: any) => item.manpowerCount)
          this.siteEngineerName = siteEngineerData?.siteEngineers?.map((item: any) => item.siteEngineerName)

          console.log(this.donutsiteengineertOptions, 'dddddd')
          //console.log('Site Engineer Details:', this.siteEngineerDetails);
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

  initCharts() {
    //debugger;
    // Manpower Details Donut Chart
    // this.donutChartOptions = {
    //   series: [this.assignedCount, this.unassignedCount],
    //   chart: {
    //     type: 'pie',
    //     width: '380',
    //   },
    //   labels: ['Assigned', 'Unassigned'],
    //   legend: {
    //     position: 'bottom',
    //     horizontalAlign: 'center',
    //     floating: false,
    //     fontSize: '14px',
    //     itemMargin: { horizontal: 10 },
    //   },
    //   plotOptions: {
    //     pie: {
    //       donut: {
    //         size: '70%',
    //         labels: {
    //           show: true,
    //           total: {
    //             show: true,
    //             label: 'Total',
    //             formatter: function (w: { globals: { seriesTotals: number[] } }) {
    //               const total = w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
    //               return `${total}`;
    //             }
    //           }
    //         }
    //       }
    //     }
    //   },
    // };
    // this.donutChartOptions = {
    //   series: [
    //     {
    //       name: 'Assigned',
    //       data: [this.assignedCount], // Data for "Assigned"
    //     },
    //     {
    //       name: 'Unassigned',
    //       data: [this.unassignedCount], // Data for "Unassigned"
    //     },
    //   ],
    //   chart: {
    //     type: 'bar', // Simple bar chart type
    //     height: 350, // Set the height of the chart
    //   },
    //   plotOptions: {
    //     bar: {
    //       horizontal: false, // Vertical bars (change to true for horizontal bars)
    //       columnWidth: '50%', // Width of the bars
    //       borderRadius: 5, // Optional: Rounded corners for bars
    //     },
    //   },
    //   colors: ['#FF5733', '#33FF57'], // Custom colors for each bar (Assigned, Unassigned)
    //   xaxis: {
    //     categories: ['Assigned', 'Unassigned'], // Categories on the X-axis
    //   },
    //   yaxis: {
    //     title: {
    //       text: 'Count', // Y-axis label
    //     },
    //   },
    //   title: {
    //     text: 'Assigned vs Unassigned', // Title of the chart
    //     align: 'center', // Title alignment
    //   },
    //   legend: {
    //     position: 'top', // Position of the legend
    //     horizontalAlign: 'center', // Horizontal alignment of the legend
    //   },
    // };


    // Site Engineer Wise Assigned Manpower Details Donut Chart
    // this.donutsiteengineertOptions = {
    //   series: this.manpowerCount,
    //   chart: {
    //     type: 'donut',
    //     width: '380',
    //   },
    //   labels: this.siteEngineerName,
    //   legend: {
    //     position: 'bottom',
    //     horizontalAlign: 'center',
    //     floating: false,
    //     fontSize: '14px',
    //     itemMargin: { horizontal: 10 },
    //   },
    //   plotOptions: {
    //     pie: {
    //       donut: {
    //         size: '70%',
    //         labels: {
    //           show: true,
    //           total: {
    //             show: true,
    //             label: 'Total',
    //             formatter: function (w: { globals: { seriesTotals: number[] } }) {
    //               const total = w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
    //               return `${total}`;
    //             }
    //           }
    //         }
    //       }
    //     }
    //   },
    // };
    this.donutsiteengineertOptions = {
      series: [{
        name: 'Employee Count',
        data: this.manpowerCount,
      }],
      chart: {
        type: 'bar', // Changed to bar chart
        height: 350
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '50%',
          borderRadius: 5
        }
      },
      dataLabels: {
        enabled: true
      },
      xaxis: {
        categories: this.siteEngineerName
      },
      title: {
        text: '',
        align: 'center'
      },
      legend: {
        position: 'top',
        horizontalAlign: 'center'
      },
      fill: {
        opacity: 1
      },
      yaxis: {
        title: {
          text: 'Employee Count'
        }
      }
    };


    this.donutChartOptions = {
      series: [
        {
          name: 'Count',
          data: [
            {
              x: 'Assigned',
              y: this.assignedCountManpower,
            },
            {
              x: 'Unassigned',
              y: this.unassignedCountManpower,
            },
          ],
        },
      ],
      chart: {
        type: 'bar',
        height: 350,
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '50%',
          borderRadius: 5,
        },
      },
      // colors: ['#007bff', '#28a745'], // Example: Blue and Green
      xaxis: {
        type: 'category',
      },
      yaxis: {
        title: {
          text: 'Count',
        },
      },
      title: {
        text: 'Assigned vs Unassigned',
        align: 'center',
      },
      legend: {
        show: false, // Hide legend since we only have one series
      },
      dataLabels: {
        enabled: true,
      },
    };





    // Manhour Chart (Pie/Doughnut Chart)
    this.manhourchart = {
      series: this.manhoursoverallcount,
      chart: {
        type: 'donut',
        width: '380',
      },
      labels: this.siteEngineerDetails,
      legend: {
        position: 'bottom',
        horizontalAlign: 'center',
        floating: false,
        fontSize: '14px',
        itemMargin: { horizontal: 10 },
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
    };

    // Bar Chart (For other purposes)
    // this.barChartOptions = {
    //   series: [{ name: 'Direct', data: [] },
    //   { name: 'Indirect', data: [] }],
    //   chart: { type: 'bar', height: 350,toolbar: { show: false } },
    //   xaxis: { categories: [] }
    // };

  }


  goBack() {
    this.showFirstTable = true;
    this.displayFilter = false;
    this.resetPagination()
  }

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
          value: {
            offsetY: -2,
            fontSize: '22px',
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
          value: {
            offsetY: -2,
            fontSize: '22px',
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

  getSpeedoMeterValues() {
    const params = { projectNo: this.isPDLogin ? this.projectNumber : sessionStorage.getItem('projectNumber') }
    this.commonService.getSpeedoMeterChart(Apiendpoint.CalculateCompletionPercentagesAsync, params).subscribe({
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

  getAllActivites() {
    const Id = sessionStorage.getItem('personNumberTdc');
    const param = { projectId: this.projectNumber, cmId: Id };
    this.commonService.getAllSiteEngineersforcm(param, Apiendpoint.dprPosted).subscribe(
      (res: { body: { details: any[]; }; }) => {
        if (res.body && res.body.details && res.body.details.length > 0) {
          this.tableData = res.body.details;
        } else {
          //console.error('No details found in the response');
        }
      },
      (error: any) => {
        //console.error('Error fetching site engineer details:', error);
      }
    );
  }

  getMancountDistribution() {
    //debugger;
    const PersonNumberTdc = sessionStorage.getItem('loggedInUser');
    const role = sessionStorage.getItem('roleName')
    const params = {
      PersonNumberTdc: role == 'Construction Manager' ? PersonNumberTdc : '',
      projectId: this.projectNumber
    };

    this.commonService.getAllManCountDatas(params, Apiendpoint.AvgMonthlyMancountDistribution).subscribe(
      (res: { body: { details: any[] } }) => {
        const manCount = res.body.details;

        if (Array.isArray(manCount) && manCount.length > 0) {
          const item1 = manCount.map(item => item.direct);
          const item2 = manCount.map(item => item.inDirect); // switched order based on name
          const count = manCount.map(item => item.monthYear);

          this.barChartOptions = {
            ...this.barChartOptions,
            series: [
              {
                name: "Direct",
                data: item1
              },
              {
                name: "InDirect",
                data: item2
              }
            ],
            xaxis: {
              ...this.barChartOptions.xaxis,
              categories: count
            }
          };

          //console.log('Chart Data:', manCount);
          this.cdr.detectChanges(); // optional if not inside *ngIf
        } else {
          //console.warn("Empty AvgMonthlyMancountDistribution data received.");
        }
      },
      (error: any) => {
        //console.error('Error fetching site engineer details:', error);
      }
    );
  }

  // Handle sorting
  sortData(column: string): void {
    if (this.isFiltering) return;
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.sortPaginatedData();
  }

  sortData2(column2: string): void {
    if (this.isFiltering) return;
    if (this.sortColumn2 === column2) {
      this.sortDirection2 = this.sortDirection2 === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn2 = column2;
      this.sortDirection = 'asc';
    }
    this.sortPaginatedData2();
  }

  // Apply sorting to paginated activities
  sortPaginatedData(): void {
    this.paginatedData.sort((a: any, b: any) => {
      let valueA = a[this.mapColumnKey(this.sortColumn)] ?? '';
      let valueB = b[this.mapColumnKey(this.sortColumn)] ?? '';

      if (typeof valueA === 'string') {
        valueA = valueA.toLowerCase();
        valueB = valueB.toLowerCase();
      }

      if (!isNaN(valueA) && !isNaN(valueB)) {
        valueA = Number(valueA);
        valueB = Number(valueB);
      }

      if (valueA < valueB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valueA > valueB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  sortPaginatedData2(): void {
    this.filteredStatusData1.sort((a: any, b: any) => {
      let valueA = a[this.mapColumnKey2(this.sortColumn2)] ?? '';
      let valueB = b[this.mapColumnKey2(this.sortColumn2)] ?? '';

      if (typeof valueA === 'string') {
        valueA = valueA.toLowerCase();
        valueB = valueB.toLowerCase();
      }

      if (!isNaN(valueA) && !isNaN(valueB)) {
        valueA = Number(valueA);
        valueB = Number(valueB);
      }

      if (valueA < valueB) return this.sortDirection2 === 'asc' ? -1 : 1;
      if (valueA > valueB) return this.sortDirection2 === 'asc' ? 1 : -1;
      return 0;
    });
  }

  // Map column headers to keys
  mapColumnKey(column: string): string {
    const columnMap: { [key: string]: string } = {
      'DPR ID': 'dpR_ID',
      'Act ID': 'activityId',
      'Activity Description': 'activityDescription',
      'Planned Start': 'plannedStart',
      'Planned Finish': 'plannedFinish',
      'Actual Start': 'actualStart',
      'Actual Finish': 'actualFinish',
      'Planned Duration': 'plannedDuration',
      'Actual Duration': 'actualDuration',
      'Delay Start (days)': 'delayStart',
      'Remaining Duration (Days)': 'remainingDuration',
      'Activity Status': 'activityStatus',

    };
    return columnMap[column] || column;
  }

  mapColumnKey2(column: string): string {
    const columnMap: { [key: string]: string } = {
      'Activity Id': 'activityId',
      'Date': 'date',
      'Total Qty': 'totalQTY',
      'On Date Planned Qty': 'onDatePlannedQTY',
      'On Date Actual Achieved Qty': 'onDateActualAchievedQTY',
      'Schedule % Complete': 'scheduleComplete',
      'Performance % Complete': 'performanceComplete',
      'Man-Hours': 'manHours',
      'Materials': 'material',
      'Equipments': 'equipment',
    };
    return columnMap[column] || column;
  }

  updatePaginatedDetails(): void {
    const pageSize = this.pageSize;
    const start = (this.currentPage - 1) * pageSize;
    const end = start + pageSize;
    //console.log("datasss", this.dprStatus)
    // this.paginatedData = this.filteredStatusData.slice(start, end);
    // if (this.showFirstTable) {
    //   this.paginatedData = this.filteredStatusData.slice(start, end);
    // }
    // else {
    //   this.filteredStatusData1 = this.dprStatus1.slice(start, end)
    // }
    if (this.showFirstTable) {
      this.paginatedData = this.filteredStatusData.slice(start, end);
      console.log(this.paginatedData)
    }
    else {
      this.paginatedData1 = this.filteredStatusData1.slice(start, end)
    }
    this.count = this.dprStatus.length;
  }

  updatePageSize(size: any): void {
    this.pageSize = size;
    this.currentPage = 1; // Reset to first page
    this.updatePaginatedDetails();
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePaginatedDetails();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
      this.updatePaginatedDetails();
    }
  }

  setPage(page: number): void {
    this.currentPage = page;
    this.updatePaginatedDetails();
  }

  totalPages(): number {
    // const dataLength: number = this.showFirstTable ? this.filteredStatusData.length : this.dprStatus1.length
    const dataLength: number = this.showFirstTable ? this.filteredStatusData.length : this.filteredStatusData1.length
    return Math.ceil(dataLength / this.pageSize);
  }

  filterActivities(): void {
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';

    // Apply global filter
    this.filteredStatusData = searchTerm
      ? this.dprStatus.filter((activity: any) =>
        this.toLowerCaseSafe(activity.activityId).includes(searchTerm) ||
        this.toLowerCaseSafe(activity.activityDescription).includes(searchTerm) ||
        this.toLowerCaseSafe(activity.plannedStart).includes(searchTerm) ||
        this.toLowerCaseSafe(activity.plannedFinish).includes(searchTerm) ||
        this.toLowerCaseSafe(activity.actualStart).includes(searchTerm) ||
        this.toLowerCaseSafe(activity.actualFinish).includes(searchTerm) ||
        this.toLowerCaseSafe(activity.plannedDuration).includes(searchTerm) ||
        this.toLowerCaseSafe(activity.actualDuration).includes(searchTerm) ||
        this.toLowerCaseSafe(activity.delayStart).includes(searchTerm) ||
        this.toLowerCaseSafe(activity.remainingDuration).includes(searchTerm) ||
        this.toLowerCaseSafe(activity.activityStatus).includes(searchTerm)
      )
      : [...this.dprStatus];

    // Reset to the first page after filtering
    this.currentPage = 1;

    // Apply pagination and sorting
    this.updatePaginatedDetails();
    this.sortPaginatedData();
  }

  // private toLowerCaseSafe(value: any): string {
  //   return typeof value === 'string' ? value.toLowerCase() : String(value).toLowerCase();
  // }

  private toLowerCaseSafe(value: any): string {
    if (!isNaN(Date.parse(value))) {
      return (
        this.datePipe.transform(value, 'dd MMM yyyy')?.toLowerCase() ?? ''
      );
    }
    return String(value).toLowerCase();
  }

  resetPagination() {
    this.currentPage = 1;
    this.updatePaginatedDetails();
  }

  get dprCumulative() {
    if (!this.dprStatus1?.length) return 0;
    const sum = this.dprStatus1.reduce(
      (acc, val) => acc + (parseFloat(val?.performanceComplete) || 0),
      0
    );
    const average = sum / this.dprStatus1.length;
    return Number(average.toFixed(2));
  }

  get scheduleCumulative() {
    if (!this.dprStatus1?.length) return 0;
    const sum = this.dprStatus1.reduce(
      (acc, val) => acc + (parseFloat(val?.scheduleComplete) || 0),
      0
    );
    const average = sum / this.dprStatus1.length;
    return Number(average.toFixed(2));
  }

}

