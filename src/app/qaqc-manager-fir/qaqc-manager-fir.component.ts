import { CommonModule, DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { FormsModule } from '@angular/forms';
import { NgApexchartsModule } from 'ng-apexcharts';
import { an } from '@fullcalendar/core/internal-common';
import {
  ApexChart,
  ApexDataLabels,
  ApexPlotOptions,
  ApexTitleSubtitle,
  ApexFill,
} from 'ng-apexcharts';
import { Location } from '@angular/common';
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
//   legend: ApexLegend;
//   stroke?: ApexStroke;
// };

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  tooltip: ApexTooltip;
  legend: ApexLegend;
  title?: ApexTitleSubtitle;
  colors: string[];
};

export type firLog = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  plotOptions: ApexPlotOptions;
  responsive: ApexResponsive[];
  labels: any;
  legend: ApexLegend;
  colors: string[]
};

export type overAllFirLog = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  plotOptions: ApexPlotOptions;
  responsive: ApexResponsive[];
  labels: any;
  legend: ApexLegend;
  colors: string[]
};
@Component({
  selector: 'app-qaqc-manager-fir',
  standalone: true,
  imports: [CommonModule, FormsModule, NgApexchartsModule],
  templateUrl: './qaqc-manager-fir.component.html',
  styleUrl: './qaqc-manager-fir.component.scss'
})
export class QaqcManagerFirComponent {


  currentData: any[] = [];
  status = 'i';
  tableData: any[] = [];
  count = 0;
  selectedTab: string = 'i';
  searchQuery: any;
  firDetails: any[] = [];
  totalActivities: any;
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  selectedProject: any = 'undefined';
  paginatedDetails: any[] = [];
  currentPage: number = 1;
  pageSize: number = 5; // Default entries per page
  pageSizes: number[] = [5, 10, 20, 50];
  roleName: any;
  projectNumber: any;
  projects: any;
  firCounts: any;
  isFiltering: boolean = false;
  filters: { [key: string]: string } = {};
  // dprqReview: ChartOptions = {
  //     series: [],
  //     chart: {
  //       type: 'donut',
  //       width: '380',
  //     },
  //     title: {
  //       text: 'DPR q Review',
  //       align: 'center',
  //       style: {
  //         fontSize: '16px',
  //         fontWeight: 'bold',
  //         color: '#263238',
  //       },
  //     },
  //     labels: [],
  //     colors: ['#FF4560', '#00E396'],
  //     tooltip: {
  //       enabled: true,
  //       theme: 'dark',
  //       y: {
  //         formatter: function (val: number) {
  //           return `${val} Activities`;
  //         },
  //       },
  //     },
  //     legend: {
  //       position: 'bottom',
  //       horizontalAlign: 'center',
  //       floating: false,
  //       fontSize: '15px',
  //       labels: {
  //         useSeriesColors: true,
  //       },
  //     },
  //     plotOptions: {
  //       pie: {
  //         donut: {
  //           size: '70%',
  //           labels: {
  //             show: true,
  //             total: {
  //               show: true,
  //               label: 'Total',
  //               formatter: function (w: { globals: { seriesTotals: number[] } }) {
  //                 const total = w.globals.seriesTotals.reduce(
  //                   (a: number, b: number) => a + b,
  //                   0
  //                 );
  //                 return `${total}`;
  //               },
  //             },
  //           },
  //         },
  //       },
  //     },
  //     dataLabels: {
  //       enabled: true,
  //       style: {
  //         fontSize: '12px',
  //         fontWeight: 'normal',
  //         colors: ['#fff'],
  //       },
  //     },
  //     fill: {
  //       opacity: 1,
  //     },
  //   };
  @Input() projectData: any;
  @Output() goBack = new EventEmitter<any>();
  dprqReview: ChartOptions = {
    series: [],
    chart: {
      type: 'bar',
      width: '100%',
      height: 350,
      toolbar: {
        show: false  // ✅ This hides the hamburger menu
      }
    },
    colors: [],
    tooltip: {
      enabled: true,
      theme: 'dark',
      y: {
        formatter: function (val: number) {
          return `${val} Activities`;
        },
      },
    },
    legend: {
      show: true,
      position: 'bottom',
      horizontalAlign: 'center',
      fontSize: '15px',
      labels: {
        useSeriesColors: true,
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '50%',
        dataLabels: {
          position: 'top',
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: function (val: number) {
        return `${val}`;
      },
      offsetY: -20,
      style: {
        fontSize: '12px',
        colors: ['#304758'],
      },
    },
    xaxis: {
      categories: ['Code A', 'Code B', 'Code C', 'Code D'], // Example: ['Pending', 'Completed']
      position: 'bottom',
      labels: {
        style: {
          fontSize: '12px',
        },
      },
    },
  };


  headers: string[] = ['Fir No', 'Description', 'BOQ​ No​', 'BOQ Description', '​Discipline​', 'MIR No​', ' MIR Status​', 'Inspection Date', 'Status​',
    'Revision No​', 'Inspection Submission Date​'];

  firLogChart!: firLog;
  overAllFirChart!: overAllFirLog;
  truncatedBoqDescRow: { [key: number]: boolean } = {};
  truncatedDescRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50;
  
  @Input() set chartClickEvent(value: any) {
    if (!value) return;
      this.currentTab(value);
  }



  constructor(private commonservice: CommonService, private datePipe: DatePipe,private location:Location) {
    this.firLogChart = {
      series: [0, 0, 0],
      chart: {
        height: 350,
        type: "donut" // ✅ Changed from "pie" to "donut"
      },
      labels: ["Not Started", "In Progress", "Completed"],
      plotOptions: {
        pie: {
          donut: {
            size: '70%', // ✅ Controls the inner radius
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
      colors: ['#FBBF24', '#3B82F6', '#22C55E'],
      legend: {
        position: 'bottom',
        horizontalAlign: 'center',
        fontSize: '14px',
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: 200
            },
            legend: {
              position: "bottom"
            }
          }
        }
      ]
    };

    this.overAllFirChart = {
      series: [0, 0],
      chart: {
        height: 350,
        type: "donut" // ✅ Changed from "pie" to "donut"
      },
      labels: ["APPROVED (A, B, C)", "REJECTED (D)"],
      plotOptions: {
        pie: {
          donut: {
            size: '70%', // ✅ Controls the inner radius
            labels: {
              show: true,
              total: {
                show: true,
                label: 'Total IR Raised',
                formatter: function (w: { globals: { seriesTotals: number[] } }) {
                  const total = w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
                  return `${total}`;
                }
              }
            }
          }
        }
      },
      colors: ['#22C55E', '#3B82F6'],
      legend: {
        position: 'bottom',
        horizontalAlign: 'center',
        fontSize: '14px',
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: 200
            },
            legend: {
              position: "bottom"
            }
          }
        }
      ]
    };
  }

  ngOnInit() {
    this.roleName = sessionStorage.getItem('roleName');
    this.projectNumber = history.state.projectId ? history.state.projectId : sessionStorage.getItem('projectNumber');
    //it's for pd login
    if (this.projectData) {
      this.projectNumber = this.projectData;
    }
    this.getAllProjects();
    this.currentTab(this.selectedTab);

    this.getAllFIRDetails();
  }

  getAllFIRDetails() {
    // if(!this.projectNumber) return;
    const cm = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleId');
    const param = { Status: this.status, projectNo: this.projectNumber, cmId: role == '3' ? cm : '', statuscode: role == '3' ? 1 : 2 };
    this.commonservice.getAllFirStatus(param, Apiendpoint.GetAllFIRDetailsBasedOnStatus).subscribe((res) => {
      console.log(res)
      this.tableData = res.body.firDetails;
      console.log(res.body, 'Fir details')
      this.firDetails = this.tableData;
      this.firCounts = res.body
      console.log(res.body)
      const A = res.body.firA;
      const B = res.body.firB;
      const C = res.body.firC;
      const D = res.body.firD;
      const approvedCount = (A ? A : 0) + (B ? B : 0) + (C ? C : 0);
      const rejectedCount = (D ? D : 0)
      this.dprqReview.series = [{ data: [A, B, C, D] }];
      this.firLogChart = {
        ...this.firLogChart,
        series: [res?.body?.fir_NotStarted, res?.body?.firinprogress, res?.body?.fir_completed],
        labels: ["Not Started", "In Progress", "Completed"]
      };
      this.overAllFirChart = {
        ...this.overAllFirChart,
        series: [approvedCount, rejectedCount],
        labels: ["APPROVED (A, B, C)", "REJECTED (D)"],
      }

      // this.dprqReview.labels = ['Code A', 'Code B', 'Code C', 'Code D'];
      this.count = res.body.count;
      this.totalActivities = this.tableData;
      this.currentPage = 1;
      this.updatePaginatedDetails();
    })
  }

  currentTab(tabId: any) {
    this.selectedTab = 'i';
    this.selectedTab = tabId;
    if (tabId === 'i' || tabId === 'd' || tabId === 'c' || tabId === 'b' || tabId === 'a') {
      this.status = tabId;
      this.getAllFIRDetails();
    } else {
      //console.log("no data")
    }
  }

  // filterActivities(): void {
  //   //debugger;
  //   const searchTerm = this.searchQuery?.toLowerCase().trim() || '';

  //   if (searchTerm) {
  //     this.firDetails = this.totalActivities.filter((activity: any) => {
  //       return (
  //         activity.description?.toLowerCase().includes(searchTerm) ||
  //         (typeof activity.issuedFIRNo === 'string' ? activity.issuedFIRNo.includes(searchTerm) : String(activity.issuedFIRNo).includes(searchTerm)) ||
  //         (typeof activity.description === 'string' ? activity.description.includes(searchTerm) : String(activity.description).includes(searchTerm)) ||
  //         (typeof activity.clientApprovalStatus === 'string' ? activity.clientApprovalStatus.includes(searchTerm) : String(activity.clientApprovalStatus).includes(searchTerm)) ||
  //         (typeof activity.boqNo === 'string' ? activity.boqNo.includes(searchTerm) : String(activity.boqNo).includes(searchTerm)) ||
  //         (typeof activity.shortDescription === 'string' ? activity.shortDescription.includes(searchTerm) : String(activity.shortDescription).includes(searchTerm)) ||
  //         (typeof activity.divisions === 'string' ? activity.divisions.includes(searchTerm) : String(activity.divisions).includes(searchTerm)) ||
  //         (typeof activity.boqfiR_Line.mirNoNo === 'string' ? activity.fiR_Line.mirNo.includes(searchTerm) : String(activity.fiR_Line.mirNo).includes(searchTerm)) ||
  //         (typeof activity.mirStatus === 'string' ? activity.mirStatus.includes(searchTerm) : String(activity.mirStatus).includes(searchTerm)) ||
  //         (typeof activity.inspectionDate === 'string' ? activity.inspectionDate.includes(searchTerm) : String(activity.inspectionDate).includes(searchTerm)) ||
  //         (typeof activity.revisionNo === 'string' ? activity.revisionNo.includes(searchTerm) : String(activity.revisionNo).includes(searchTerm)) ||
  //         (typeof activity.clientSubmissionDate === 'string' ? activity.clientSubmissionDate.includes(searchTerm) : String(activity.clientSubmissionDate).includes(searchTerm))
  //       );
  //     });
  //   } else {
  //     this.firDetails = [...this.totalActivities];
  //   }
  //   this.updatePaginatedDetails();
  // }

  updatePaginatedDetails(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    // this.paginatedDetails = this.firDetails.slice(start, end);
    this.currentData = this.firDetails.slice(start, end);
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
    if (!this.firDetails || this.firDetails.length === 0) {
      return 1;  // Handle case where there's at least 1 page
    }
    return Math.ceil(this.firDetails.length / this.pageSize);
  }
  onProjectChange(selectedProject: any) {

    this.projectNumber = selectedProject;
    //console.log('Selected project:', selectedProject);
    this.getAllFIRDetails();
  }


  getAllProjects() {
    this.commonservice.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      //console.log('projects', res.body.details)
      this.projects = res.body.details;
      // if(this.userRole == 'Super Admin'){
      //   this.selectedProject = this.projects[0].id;
      // }
      //console.log('projects', this.projects);
    })
  }

  sortData(column: string): void {
    if (this.isFiltering) return
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.firDetails.sort((a, b) => {
      const aValue = a[this.sortColumn];
      const bValue = b[this.sortColumn];

      // Handle sorting for numbers and strings
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return this.sortDirection === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      } else {
        return this.sortDirection === 'asc'
          ? (aValue > bValue ? 1 : -1)
          : (aValue < bValue ? 1 : -1);
      }
    });
    this.updatePaginatedDetails();

  }

  //#region Global filter


  filterActivities(): void {
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';
    const statusKeys: any[] = ['issuedFIRNo', 'description', 'boqNo', 'shortDescription', 'divisions', 'fiR_Line.mirNo', 'mirStatus', 'inspectionDate', 'clientApprovalStatus', 'revisionNo', 'clientSubmissionDate']

    if (searchTerm) {
      this.firDetails = this.tableData.filter((activity: any) => {
        // Check if any of the keys contains the search term
        return statusKeys.some(key => {
          const value = activity[key];
          return this.toLowerCaseSafe(value).includes(searchTerm);
        });
      });
    } else {
      this.firDetails = [...this.tableData];
    }
    this.updatePaginatedDetails();
  }

  // private toLowerCaseSafe(value: any): string {
  //   return typeof value === 'string' ? value.toLowerCase() : String(value).toLowerCase();
  // }

  private toLowerCaseSafe(value: any): string {
    if (!isNaN(Date.parse(value))) {
      const format1 = this.datePipe.transform(value, 'dd MMM yyyy')?.toLowerCase() ?? '';
      const format2 = this.datePipe.transform(value, 'dd-MM-yyyy')?.toLowerCase() ?? '';
      return `${format1} ${format2}`;
    }
    return String(value).toLowerCase();
  }

  //#endregion

  //#region Individual filter

  toggleFilter() {
    this.isFiltering = !this.isFiltering;
  }

  applyFilter() {
    this.currentPage = 1
    this.firDetails = this.tableData.filter(row => {
      return this.headers.every(header => {
        const filterValue = this.filters[header]?.trim().toLowerCase() || '';
        const rowValue = this.getRowValue(row, header)?.toString().toLowerCase() || ''; // The value from the row
        return rowValue.includes(filterValue);
      });
    });
    this.updatePaginatedDetails()
  }

  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'Fir No': return row.issuedFIRNo;
      case 'Description': return row.description;
      case 'BOQ​ No​': return row.boqNo;
      case 'BOQ Description': return row.shortDescription;
      case '​Discipline​': return row.divisions;
      case 'MIR No​': return row.fiR_Line?.mirNo || '';
      case ' MIR Status​': return row.mirStatus;
      case 'Inspection Date': return row.inspectionDate ? this.datePipe.transform(row.inspectionDate, 'dd MMM yyyy') : '';
      case 'Status​': return row.clientApprovalStatus;
      case 'Revision No​': return row.revisionNo;
      case 'Inspection Submission Date​': return row.clientSubmissionDate ? this.datePipe.transform(row.clientSubmissionDate, 'dd-MM-yyyy') : '';
      default: return '';
    }
  }

  locationBack() {
    this.selectedTab = ''
    this.location.back();
    // this.location.back();
  }


  //#endregion
}

