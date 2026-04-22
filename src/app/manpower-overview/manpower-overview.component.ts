import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { NgApexchartsModule } from 'ng-apexcharts';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonService } from '../services/common.service';
import { FormsModule } from '@angular/forms';
export type donutjobOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  plotOptions: ApexPlotOptions;
  responsive: ApexResponsive[];
  labels: any;
  legend: ApexLegend;
  colors: string[]
};


@Component({
  selector: 'app-manpower-overview',
  standalone: true,
  imports: [CommonModule, NgApexchartsModule, FormsModule],
  templateUrl: './manpower-overview.component.html',
  styleUrl: './manpower-overview.component.scss'
})
export class ManpowerOverviewComponent {
  sortColumn: string = 'Manpower ID';
  sortColumn2: string = 'Act ID';
  sortDirection: 'asc' | 'desc' = 'asc';
  sortDirection2: 'asc' | 'desc' = 'asc';
  isFiltering: boolean = false;

  tableHeaders: string[] = ['Manpower ID', 'Name', 'Actual Position', 'Job', 'Category', 'Type', 'Assigned', 'Assigned to Site Engineer', 'Assigned From Date', 'Assigned End Date', 'No.of Day Assigned', 'Cum.Working Days', 'Cum.Working Normal Hours', 'Cum.Working OT Hours', 'Cum.Overall Working Hours', 'Avg Working Hours/Day'];
  productivityHeaders: string[] = ['Act ID', 'Date', 'Worker Present', 'Description', 'Shift Start', 'Shift End', 'Break Time', 'Hours Worked', 'Overtime', 'Total Hours', 'Planned Productivity', 'Actual Productivity'];

  filters: { [key: string]: string } = {};
  filtersStatus: { [key: string]: string } = {};

  showFirstTable: boolean = true;
  // selectedManpowerId: string = '';
  projectNumber: any;
  reporterName: any;

  manpowerData: any[] = [];

  activityData: any[] = []

  donutChartOptions: any;
  donutsiteengineertOptions: any;
  manhourchart: any;
  donutjobOptions: any;
  barChartOptions: any;
  barChartOptions1: any;
  directIndirect: any;
  assignedCount: any;
  unassignedCount: any;
  jobcategory: any;
  jobcount: any;
  siteEngineerName: any;
  manpowerCount: any;
  count: any;
  displayFilter: boolean = false;
  pageSize: number = 5; // Default entries per page
  pageSizes: number[] = [5, 10, 20, 50];
  currentPage: number = 1;
  searchQuery: any;
  filteredStatusData: any[] = [];
  paginatedData: any[] = [];
  paginatedData1: any[] = [];
  projectList: any[] = [];
  selectedPjtId!: number;
  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50
  constructor(private commonservice: CommonService, private cdr: ChangeDetectorRef, private datePipe: DatePipe) {
    this.directIndirect = {
      series: [{
        name: 'Direct',
        data: []
      }, {
        name: 'Indirect',
        data: []
      }],
      chart: { type: 'bar', height: 350 },
      xaxis: {
        categories: []
      },
      colors: ['#33FF57', '#C70039', '#3357FF', '#F0E130',]
    };
  }
  ngOnInit() {
    this.getAllPjt()
    // this.projectNumber = sessionStorage.getItem('projectNumber');
    // this.getmanpowerdetails();
    // this.getmanpowercount();
    // this.getmanhourscount();
    // this.getjobdetails();
    // this.getAllmanpower();
    // this.getMancountDistribution();
    // setTimeout(() => {
    //   this.initCharts();
    //   this.cdr.detectChanges();
    // }, 1000);
    // this.initCharts();
    // this.cdr.detectChanges();
  }



  activityDataCount: any;
  showActivityDetails(manpowerId: any) {
    // this.selectedManpowerId = manpowerId;
    let param = {}; // Default empty object
    const user = manpowerId.employeeId;
    const reporterId = manpowerId.reporterId;
    const projectNumber = sessionStorage.getItem('projectNumber') ? sessionStorage.getItem('projectNumber') : this.projectNumber;
    //console.log('user', user);
    param = { emp: user, reporter: reporterId, projectNo: projectNumber };
    this.commonservice.getmanhourssiteengineerwise(param, Apiendpoint.EmployeeGetEmployeeLevelManhours).subscribe((res) => {
      console.log(res, 'amn')
      this.activityData = res.body.details;
      this.activityDataCount = res.body.count;
      this.filteredStatusData1 = [...this.activityData];
      this.paginatedData1 = [...this.filteredStatusData1]
      this.reporterName = res.body.reporterName;
    })
    this.showFirstTable = false;
    this.resetPagination()
  }

  goBack() {
    this.showFirstTable = true;
    this.resetPagination()

  }
  getMancountDistribution() {
    const PersonNumberTdc = sessionStorage.getItem('loggedInUser');
    const role = sessionStorage.getItem('roleName');
    const params = {
      PersonNumberTdc: role == 'Construction Manager' ? PersonNumberTdc : '',
      projectId: this.projectNumber
    };

    this.commonservice.getAllManCountDatas(params, Apiendpoint.AvgMonthlyMancountDistribution).subscribe(
      (res: { body: { details: any[] } }) => {
        const manCount = res.body.details;

        if (Array.isArray(manCount) && manCount.length > 0) {
          const item1 = manCount.map(item => item.direct);
          const item2 = manCount.map(item => item.inDirect); // switched order based on name
          const count = manCount.map(item => item.monthYear);

          this.directIndirect = {
            ...this.directIndirect,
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
              ...this.directIndirect.xaxis,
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
            chart: { type: 'pie' },
            labels: ['Assigned', 'Unassigned'],
            colors: ['#42ff33', '#008000']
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


  manhoursoverallcount: any;
  siteEngineerDetails: any[] = [];
  getmanhourscount() {
    const cm = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    const param = { projectId: this.projectNumber, cmId: role == 'Construction Manager' ? cm : '' };
    // const param = { projectId: this.projectNumber,cmId:cm };
    this.commonservice.getAllSiteEngineersforcm(param, Apiendpoint.GetSiteEngineerWiseManHours).subscribe(
      (res: {
        body: {
          count: number;
          details: {
            constructionManagerId: string;
            constructionManagerName: string;
            siteEngineers: {
              siteEngineerId: string;
              siteEngineerName: string;
              manpowerCount: number;
              manHours: number;
            }[];
          }[];
        };
      }) => {
        if (res.body) {
          const siteEngineers = res.body.details.flatMap(item => item.siteEngineers);

          this.manhoursoverallcount = siteEngineers.map(engineer => engineer.manHours);
          this.siteEngineerDetails = siteEngineers.map(engineer => engineer.siteEngineerName);

          this.barChartOptions = {
            series: this.manhoursoverallcount,
            chart: { type: 'donut' },
            labels: this.siteEngineerDetails,
            colors: ['#337aff', '#d733ff', '#ff9933', '#66cc66', '#ff6666']  // Add more if needed
          };

          //console.log('Site Engineer Details:', this.siteEngineerDetails);
          this.initCharts();
        } else {
          //console.error('No data found in the response');
        }
      }
    );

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
            series: this.jobcount,  // Correct way to assign array
            chart: { type: 'donut' },
            labels: this.jobcategory, // Correct way to assign array
            colors: ['#FF5733', '#33FF57', '#3357FF', '#F0E130', '#FF8C00']
          };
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
    const Id = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    const param = { projectId: this.projectNumber, cmId: role == 'Construction Manager' ? Id : '', statuscode: 2 };
    // const param = { projectId: this.projectNumber, cmId:Id , statuscode:2};
    this.commonservice.getAllSiteEngineersdpr(param, Apiendpoint.dprPosted).subscribe(
      (res) => {
        this.count = res.body.count;
        // Check if details array is available and has data
        this.count = res.body.count;

        if (res.body && res.body.details) {
          this.siteEngineerName = res.body.details.map((item: { name: any; }) => item.name);
          this.manpowerCount = res.body.details.map((item: { employeeCount: any }) => item.employeeCount);
          // this.barChartOptions1 = {
          //   series: this.manpowerCount,
          //   chart: { type: 'donut' },
          //   labels: this.siteEngineerName,
          //   colors: ['#d733ff ', '#ff3396', '#3357FF', '#F0E130', '#FF8C00']
          // };
          this.initCharts();

        } else {
          //console.error('No details found in the response');

        }
      },
      (error: any) => {
        //console.error('Error fetching site engineer details:', error);
      }
    );
  }

  manpowerDataCount: any;
  getmanpowerdetails() {
    const param = { projectId: this.projectNumber };
    this.commonservice.getAllSiteEngineers(param, Apiendpoint.EmployeeGetEmployeesManHoursBySE).subscribe(
      (res) => {
        // Check if details array is available and has data
        if (res.body && res.body.details && res.body.details) {
          this.manpowerData = res.body.details;
          this.manpowerDataCount = res.body.count;
          this.filteredStatusData = [...this.manpowerData];


          this.tableHeaders.forEach(header => {
            this.filters[header] = '';
          });
          this.updatePaginatedDetails();
        } else {
          //console.error('No details found in the response');

        }
      },
      (error: any) => {
        //console.error('Error fetching site engineer details:', error);
      }
    );
  }
  // initCharts() {
  //   this.donutChartOptions = {
  //     series: [this.assignedCount, this.unassignedCount],
  //     chart: { type: 'pie' },
  //     labels: ['Assigned', 'Unassigned'],
  //   };
  //   this.donutsiteengineertOptions = {
  //     series: this.manpowerCount,
  //     chart: { type: 'donut' },
  //     labels: this.siteEngineerName,
  //   };
  //   this.manhourchart = {
  //     series: this.manhoursoverallcount,
  //     chart: { type: 'donut' },
  //     labels: this.siteEngineerDetails,
  //   }

  //   this.barChartOptions = {
  //     series: [{ name: 'Direct', data: [42, 60, 75, 94, 171, 174, 185] }, { name: 'Indirect', data: [28, 40, 45, 53, 80, 97, 97] }],
  //     chart: { type: 'bar', height: 350 },
  //     xaxis: { categories: ['Aug-22', 'Sep-22', 'Oct-22', 'Nov-22', 'Dec-22', 'Jan-23', 'Feb-23'] }
  //   };
  // }


  initCharts() {
    const customColors = ['#FF5733', '#33FF57', '#3357FF', '#F0E130', '#FF8C00'];

    this.donutChartOptions = {
      series: [this.assignedCount, this.unassignedCount],
      chart: { type: 'pie' },
      labels: ['Assigned', 'Unassigned'],
      colors: ['#FF5733', '#33FF57', '#3357FF', '#F0E130', '#FF8C00']
    };
       this.donutjobOptions = {
  series: this.jobcount,   // pass array directly, e.g. [10, 20, 15]
  chart: {
    height: 285,
    type: 'donut' as ApexChart['type']
  },
  labels: this.jobcategory,  // pass array directly, e.g. ['Admin', 'Driver', 'Engg']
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
            formatter: (w: { globals: { seriesTotals: number[] } }) => {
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
          position: 'top'
        }
      }
    }
  ]
};


    this.donutsiteengineertOptions = {
      series: this.manpowerCount,
      chart: { type: 'donut' },
      labels: this.siteEngineerName,
      colors: ['#FF5733', '#33FF57', '#3357FF', '#F0E130', '#FF8C00']
    };

    // this.manhourchart = {
    //   series: this.manhoursoverallcount,
    //   chart: { type: 'donut' },
    //   labels: this.siteEngineerDetails,
    //   colors: ['#FF5733', '#33FF57', '#3357FF', '#F0E130', '#FF8C00']
    // };

    this.manhourchart = {
      series: [{
        name: 'Man Hours Consumed',
        data: this.manhoursoverallcount,
      }],
      chart: {
        type: 'area',
        height: 350,
      },
      stroke: {
        curve: 'smooth',
        width: 3,
      },
      xaxis: {
        categories: this.siteEngineerDetails,
      },
      yaxis: {
        title: {
          text: 'Man Hours',
        },
      },
      fill: {
        opacity: 0.3, // Adjust the opacity of the area fill
      },
      title: {
        text: 'Man Hours Consumed by Site Engineer',
        align: 'center',
      },
    };

    // this.barChartOptions = {
    //   series: [{
    //     name: 'Assigned Manpower',
    //     data: this.manpowerCount,
    //   }, {
    //     name: 'Man Hours Consumed',
    //     data: this.manhoursoverallcount,
    //   }],
    //   chart: { type: 'bar', height: 350 },
    //   xaxis: {
    //     categories: this.siteEngineerDetails,
    //   },
    //   yaxis: {
    //     title: {
    //       text: 'Count / Hours',
    //     },
    //   },
    //   title: {
    //     text: 'Site Engineer Wise Assigned Manpower & Man Hours Consumed',
    //     align: 'center',
    //   },
    //   colors: ['#FF5733', '#33FF57', '#3357FF', '#F0E130', '#FF8C00']
    // };
    this.barChartOptions = {
      series: [
        {
          name: 'Man Hours Consumed',
          data: this.manhoursoverallcount,
        },
      ],
      chart: {
        type: 'bar',
        height: 350,
        stacked: false,
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '100%',
          endingShape: 'rounded',
        },
      },
      xaxis: {
        categories: this.siteEngineerDetails,  // Categories for the x-axis (site engineers)
      },
      yaxis: {
        title: {
          text: 'Count / Hours',  // Y-axis label
        },
      },
      title: {
        text: 'Site Engineer Wise Assigned Manpower & Man Hours Consumed',  // Chart title
        align: 'center',  // Align the title at the center
      },
      colors: ['#ff33b5', '#4f33ff'],  // Color for the bars (assigned manpower and man hours)
      legend: {
        position: 'top',  // Position of the legend
        horizontalAlign: 'center',  // Horizontal alignment of the legend
      },
    };
    //console.log('dd',this.manpowerCount, this.manhoursoverallcount, this.siteEngineerName);



    // this.barChartOptions1 = {
    //   series: [{
    //     name: 'Assigned Manpower',
    //     data: this.manpowerCount,
    //   }],
    //   chart: {
    //     type: 'bar',
    //     height: 350,
    //   },
    //   xaxis: {
    //     categories: this.siteEngineerName,
    //   },
    //   yaxis: {
    //     title: {
    //       text: 'Number of Assigned Manpower',
    //     },
    //   },
    //   title: {
    //     text: '',
    //     align: 'center',
    //   },
    //   colors: ['#FF5733', '#33FF57', '#3357FF', '#F0E130', '#FF8C00']
    // };

    this.barChartOptions1 = {
      series: [{
        name: 'Assigned Manpower',
        data: this.manpowerCount,
      }],
      chart: {
        type: 'bar',
        height: 350,
        toolbar: {
          show: true,
        },
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '60%',
          endingShape: 'rounded',
        },
      },
      dataLabels: {
        enabled: true,
        style: {
          colors: ['#000'],
        },
      },
      xaxis: {
        categories: this.siteEngineerName,
        title: {
          text: 'Site Engineers',
        },
        labels: {
          rotate: -45,
          style: {
            fontSize: '12px',
          },
        },
      },
      yaxis: {
        title: {
          text: 'Number of Assigned Manpower',
        },
        labels: {
          formatter: function (val: number) {
            return val.toFixed(0); // Ensure whole numbers
          }
        }
      },
      tooltip: {
        y: {
          formatter: function (val: number) {
            return `${val} Manpower`;
          }
        }
      },
      colors: ['#ff3396'],
      title: {
        text: 'Assigned Manpower by Site Engineer',
        align: 'center',
        style: {
          fontSize: '16px',
          fontWeight: 'bold',
        },
      },
      legend: {
        show: false, // Only one series
      },
      grid: {
        borderColor: '#e7e7e7',
        strokeDashArray: 4,
        xaxis: {
          lines: {
            show: true,
          },
        },
        yaxis: {
          lines: {
            show: true,
          },
        },
      },
    };



  }

  toggleFilter() {
    this.displayFilter = !this.displayFilter;
  }

  // Calculate Totals
  // getTotal(column: string): number {
  //   // return this.manpowerData.reduce((total, row) => total + (row[column] || 0), 0);
  //   const dataToUse = this.filteredStatusData.length > 0 ? this.filteredStatusData : this.manpowerData;
  //   return dataToUse.reduce((total, row) => total + (row[column] || 0), 0);
  // }
  getTotal(column: string): number {
    return this.paginatedData.reduce((total, row) => {
      const value = parseFloat(row[column]) || 0;
      return total + value;
    }, 0);
  }


  applyFilter() {
    this.filteredStatusData = this.manpowerData.filter(row => {
      return this.tableHeaders.every(header => {
        const filterValue = this.filters[header]?.trim().toLowerCase() || '';
        const rowValue = this.getRowValue(row, header)?.toString().toLowerCase() || ''; // The value from the row
        return rowValue.includes(filterValue);
      });
    });
    this.updatePaginatedDetails()
  }
  filteredStatusData1: any[] = [];
  applyStatusFilter() {
    this.filteredStatusData1 = this.activityData.filter(row => {
      return this.productivityHeaders.every((header) => {
        const filterValue = this.filtersStatus[header]?.trim().toLowerCase() || '';
        const rowValue = this.getStatusRowValue(row, header)?.toString().toLowerCase() || '';

        return rowValue.includes(filterValue);
      });
    });
    this.updatePaginatedDetails()
    // ngAfterViewInit() {
    //   setTimeout(() => {
    //     this.cdr.detectChanges();
    //   }, 0);
  }
  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'Manpower ID': return row.employeeId;
      case 'Name': return row.name;
      case 'Actual Position': return row.actualPostion;
      case 'Job': return row.job;
      case 'Category': return row.category;
      case 'Type': return row.type;
      case 'Deployed at site from Date': return row.deployedDate;
      case 'Assigned': return row.isAssigned;
      case 'Assigned to Site Engineer': return row.assignedTo;
      case 'Assigned From Date': return row.assignedFrom ? this.datePipe.transform(row.assignedFrom, 'dd MMM yyyy') : '';
      case 'Assigned End Date': return row.assignedEnd ? this.datePipe.transform(row.assignedEnd, 'dd MMM yyyy') : '';
      case 'No.of Day Assigned': return row.daysAssigned;
      case 'Cum.Working Days': return row.workingDays;
      case 'Cum.Working Normal Hours': return row.normalWorkingHours;
      case 'Cum.Working OT Hours': return row.otWorkingHours;
      case 'Cum.Overall Working Hours': return row.overAllWorkingHours;
      case 'Avg Working Hours/Day': return row.averageWorkingHours;
      default: return '';
    }
  }

  getStatusRowValue(row: any, header: string): any {
    switch (header) {
      case 'Assigned Site Engineer': return row.reporterName;
      case 'Date': return row.date;
      case 'Worker Present': return row.workerPresent;
      case 'Act ID': return row.activityId;
      case 'Description': return row.activityDescription;
      case 'Shift Start': return row.shiftStartTime ? this.datePipe.transform(row.shiftStartTime, 'dd-MM-yyyy HH:mm:ss') : '';
      case 'Shift End': return row.shiftEndTime ? this.datePipe.transform(row.shiftEndTime, 'dd-MM-yyyy HH:mm:ss') : '';
      case 'Break Time': return row.breakTime ? this.datePipe.transform(row.breakTime, 'dd-MM-yyyy HH:mm:ss') : '';;
      case 'Hours Worked': return row.hoursWorked;
      case 'Overtime': return row.overTimeHours;
      case 'Total Hours': return row.totalHoursWorked;
      case 'Planned Productivity': return row.plannedProductivity;
      case 'Actual Productivity': return row.actualProductivity;
      default: return '';
    }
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
  sortData2(column: string): void {
    if (this.isFiltering) return;
    if (this.sortColumn2 === column) {
      this.sortDirection2 = this.sortDirection2 === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn2 = column;
      this.sortDirection2 = 'asc';
    }
    this.sortPaginatedData2();
  }

  // Apply sorting to paginated activities
  sortPaginatedData(): void {
    this.filteredStatusData.sort((a: any, b: any) => {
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
      'Manpower ID': 'employeeId',
      'Name': 'name',
      'Actual Position': 'actualPosition',
      'Job': 'job',
      'Category': 'category',
      'Type': 'type',
      'Deployed at site from Date': 'deployedDate',
      'Assigned': 'isAssigned',
      'Assigned to Site Engineer': 'assignedTo',
      'Assigned From Date': 'assignedFrom',
      'Assigned End Date': 'assignedEnd',
      'No.of Day Assigned': 'daysAssigned',
      'Cum.Working Days': 'workingDays',
      'Cum.Working Normal Hours': 'normalWorkingHours',
      'Cum.Working OT Hours': 'otWorkingHours',
      'Cum.Overall Working Hours': 'overAllWorkingHours',
      'Avg Working Hours/Day': 'averageWorkingHours'
    };
    return columnMap[column] || column;
  }

  mapColumnKey2(column: string): string {
    const columnMap: { [key: string]: string } = {
      'Assigned Site Engineer': 'reporterName',
      'Date': 'date',
      'Worker Present': 'isPresent',
      'Act ID': 'activityId',
      'Description': 'activityDescription',
      'Shift Start': 'shiftStartTime',
      'Shift End': 'shiftEndTime',
      'Break Time': 'breakTime',
      'Hours Worked': 'hoursWorked',
      'Overtime': 'overTimeHours',
      'Total Hours': 'totalHoursWorked',
      'Planned Productivity': 'plannedProductivity',
      'Actual Productivity': 'actualProductivity'
    };
    return columnMap[column] || column;
  }


  updatePaginatedDetails(): void {

    const pageSize = Number(this.pageSize);
    // const pageSize = this.pageSize;
    const start = (this.currentPage - 1) * pageSize;
    const end = start + pageSize;
    if (this.showFirstTable) {
      this.paginatedData = this.filteredStatusData.slice(start, end);
    }
    else {
      this.paginatedData1 = this.filteredStatusData1.slice(start, end)
    }
    // this.count = this.paginatedDetails.length;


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
    const dataLength: number = this.showFirstTable ? this.filteredStatusData.length : this.filteredStatusData1.length;
    // const dataLength: any = this.showFirstTable ? this.manpowerData.length : this.activityData.length
    return Math.ceil(dataLength / this.pageSize);
  }

  resetPagination() {
    this.currentPage = 1;
    this.updatePaginatedDetails();
  }
  filterActivities(): void {
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';
    if (searchTerm) {
      this.filteredStatusData = this.manpowerData.filter((activity: any) => {
        return (
          this.toLowerCaseSafe(activity.employeeId).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.name).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.actualPostion).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.ajobencyName).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.category).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.type).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.deployedDate).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.isAssigned).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.assignedTo).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.assignedFromDate).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.assignedToDate).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.daysAssigned).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.workingDays).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.normalWorkingHours).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.otWorkingHours).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.overAllWorkingHours).includes(searchTerm) ||
          this.toLowerCaseSafe(activity.averageWorkingHours).includes(searchTerm)

        );
      });
    } else {
      this.filteredStatusData = [...this.manpowerData];
    }

    this.updatePaginatedDetails();
  }
  private toLowerCaseSafe(value: any): string {
    if (!isNaN(Date.parse(value))) {
      return (
        this.datePipe.transform(value, 'dd MMM yyyy')?.toLowerCase() ?? ''
      );
    }
    return String(value).toLowerCase();
  }

  //#region Across the project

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
    this.commonservice.getAllProject({}, Apiendpoint.getAllProjects);
    this.commonservice.allProject$.subscribe((pjtData: any[]) => {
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
    this.getmanpowerdetails();
    this.getmanpowercount();
    this.getmanhourscount();
    this.getjobdetails();
    this.getAllmanpower();
    this.getMancountDistribution();
  }


  //#endregion

}
