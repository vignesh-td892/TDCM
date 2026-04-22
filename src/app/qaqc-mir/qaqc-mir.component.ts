import { CommonModule, DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from '../services/common.service';
import { FormsModule } from '@angular/forms';
import { NgApexchartsModule } from 'ng-apexcharts';
import {
  ApexAxisChartSeries,
  ApexChart,
  ChartComponent,
  ApexDataLabels,
  ApexPlotOptions,
  ApexYAxis,
  ApexTitleSubtitle,
  ApexXAxis,
  ApexFill
} from "ng-apexcharts";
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

export type mirLog = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  plotOptions: ApexPlotOptions;
  responsive: ApexResponsive[];
  labels: any;
  legend: ApexLegend;
  colors: string[]
};

export type overAllMirLog = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  plotOptions: ApexPlotOptions;
  responsive: ApexResponsive[];
  labels: any;
  legend: ApexLegend;
  colors: string[]
};

@Component({
  selector: 'app-qaqc-mir',
  standalone: true,
  imports: [CommonModule, FormsModule, NgApexchartsModule],
  templateUrl: './qaqc-mir.component.html',
  styleUrls: ['./qaqc-mir.component.scss']
})
export class QaqcMirComponent implements OnInit {
  currentData: any[] = [];
  // headers: string[] = ['MIR no', 'Description', 'Item Code', 'Item Description', 'BOQ No', 'BOQ description', 'Discipline', 'MIR Qty', 'Inspection Date', 'Client Approved Date', 'Revision No', 'Status'];
  headers: string[] = ['MIR no', 'Description', 'BOQ No', 'Delivery Note', 'BOQ description', 'Discipline', 'MIR Qty', 'Inspection Date', 'Client Approved Date', 'Revision No', 'Status'];
  selectedTab: string = 'inprogress';
  tableData: any[] = [];
  count: number = 0;
  sortColumn: string = 'MIR no';
  sortDirection: 'asc' | 'desc' = 'asc';
  paginatedActivities: any[] = [];
  currentPage: number = 1;
  pageSize: number = 5;
  pageSizes: number[] = [5, 25, 50, 75, 100];
  roleName: any;
  searchQuery: any;
  projectNumber: any;
  projects: any;
  selectedProject = 'undefined';
  mirData: any;
  isShowFilter: boolean = false;
  filters: { [key: string]: string } = {};
  truncatedBoqDesRow: { [key: number]: boolean } = {};
  truncatedDesRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50
  dprqReview: ChartOptions = {
    series: [{
      data: [0, 0, 0, 0]
    }],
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
      type: 'category',
      categories: ['Code A', 'Code B', 'Code C', 'Code D'], // Example: ['Pending', 'Completed']
      position: 'bottom',
      labels: {
        style: {
          fontSize: '12px',
        },
      },
    },
  };
  // dprqReview: ChartOptions = {
  //   series: [],
  //   chart: {
  //     type: 'donut',
  //     width: '380',
  //   },
  //   title: {
  //     text: 'DPR q Review',
  //     align: 'center',
  //     style: {
  //       fontSize: '16px',
  //       fontWeight: 'bold',
  //       color: '#263238'
  //     }
  //   },
  //   labels: [],
  //   colors: ['#FF4560', '#00E396'],
  //   tooltip: {
  //     enabled: true,
  //     theme: 'dark',
  //     y: {
  //       formatter: function (val: number) {
  //         return `${val} Activities`;
  //       }
  //     }
  //   },
  //   legend: {
  //     position: 'bottom',
  //     horizontalAlign: 'center',
  //     floating: false,
  //     fontSize: '15px',
  //     labels: {
  //       useSeriesColors: true
  //     }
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
  //   dataLabels: {
  //     enabled: true,
  //     style: {
  //       fontSize: '12px',
  //       fontWeight: 'normal',
  //       colors: ['#fff']
  //     }
  //   },
  //   fill: {
  //     opacity: 1
  //   }
  // };

  mirLog!: mirLog;
  overAllMirLog!: overAllMirLog;
  @Input() projectData: any;
  @Output() goBack = new EventEmitter<any>();

  @Input() set chartClickEvent(value: any) {
    if (!value) return;
      this.currentTab(value);
  }


  constructor(private toastr: ToastrService, private commonService: CommonService, private datePipe: DatePipe) {
    this.mirLog = {
      series: [0, 0, 0],
      chart: {
        height: 350,
        type: "donut"
      },
      labels: ["Not Started", "In Progress", "Completed"],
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
    this.overAllMirLog = {
      series: [0, 0],
      chart: {
        height: 350,
        type: "donut"
      },
      labels: ["APPROVED (A, B, C)", "REJECTED (D)"],
      plotOptions: {
        pie: {
          donut: {
            size: '70%',
            labels: {
              show: true,
              total: {
                show: true,
                label: 'Total MIR Raised',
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
    console.log('Received project data:', this.projectData);
    this.roleName = sessionStorage.getItem('roleName');
    this.projectNumber = sessionStorage.getItem('projectNumber');
    //it's for pd login
    if (this.projectData) {
      this.projectNumber = this.projectData;
    }
    this.getAllProjects();
    this.getQaqcMir();
  }

  currentTab(tabId: string) {
    //console.log('selected tab',tabId,this.selectedTab);
    if (this.selectedTab === tabId && !this.projectNumber) {
      return;
    }
    this.selectedTab = tabId;
    this.getQaqcMir();
  }
  onProjectChange(selectedProject: any) {

    this.projectNumber = selectedProject;
    //console.log('Selected project:', selectedProject);
    this.currentTab(this.selectedTab);

  }


  getAllProjects() {
    this.commonService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      //console.log('projects', res.body.details)
      this.projects = res.body.details;
      // if(this.userRole == 'Super Admin'){
      //   this.selectedProject = this.projects[0].id;
      // }
      //console.log('projects', this.projects)
    })
  }

  getQaqcMir() {
    //debugger;
    //console.log('gettt')
    let status: string;

    switch (this.selectedTab) {
      case 'inprogress':
        status = 'i';
        break;
      case 'coded':
        status = 'd';
        break;
      case 'codec':
        status = 'c';
        break;
      case 'codeb':
        status = 'b';
        break;
      case 'codea':
        status = 'a';
        break;
      default:
        status = '';
        break;
    }

    if (!status) {
      this.toastr.error('Not Properly Fetched', 'Error', {
        timeOut: 3000,
        progressBar: true,
        extendedTimeOut: 2000,
      });
      return;
    }
    //console.log('status hitss')
    const cm = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleId');
    const param = { status: status, projectNo: this.projectNumber, cmId: role == '3' ? cm : '', statuscode: role == '3' ? 1 : 2 };
    //console.log('parammaa',param)
    this.commonService.getAllmirrecipetStatus(param, Apiendpoint.MaterialReceipt).subscribe(
      (res: any) => {
        console.log(res)
        if (res?.body?.details) {
          this.mirData = res?.body;
          this.tableData = res.body.details;
          this.count = res.body.count;
          const A = this.projectNumber ? res.body.mirStatus_A : res.body.allProject_MIRStatus_A;
          const B = this.projectNumber ? res.body.mirStatus_B : res.body.allProject_MIRStatus_B;
          const C = this.projectNumber ? res.body.mirStatus_C : res.body.allProject_MIRStatus_C;
          const D = this.projectNumber ? res.body.mirStatus_D : res.body.allProject_MIRStatus_D;
          const approvedCount = (A ? A : 0) + (B ? B : 0) + (C ? C : 0);
          const rejectedCount = (D ? D : 0)
          this.dprqReview.series = [{ data: [A, B, C, D] }];
          // this.dprqReview.series = [A, B, C, D];
          // this.dprqReview.labels = ['Code A', 'Code B', 'Code C', 'Code D'];
          this.mirLog = {
            ...this.mirLog,
            series: [this.mirData?.mir_NotStart, this.mirData?.mirinProgress, this.mirData?.mirCompleted],
            labels: ["Not Started", "In Progress", "Completed"]
          };
          this.overAllMirLog = {
            ...this.overAllMirLog,
            series: [approvedCount, rejectedCount],
            labels: ["APPROVED (A, B, C)", "REJECTED (D)"],
          }

          this.currentData = [...this.tableData];
          this.paginatedActivities = [...this.currentData]
          // this.sortData();
          this.paginateActivities();
        } else {
          this.toastr.error('Invalid response data', 'Error', {
            timeOut: 3000,
            progressBar: true,
            extendedTimeOut: 2000,
          });
        }
      },
      (error: any) => {
        this.toastr.error('Failed to fetch data', 'Error', {
          timeOut: 3000,
          progressBar: true,
          extendedTimeOut: 2000,
        });
      }
    );
  }

  // sortData(column: string): void {
  //   if (this.sortColumn === column) {
  //     this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
  //   } else {
  //     this.sortColumn = column;
  //     this.sortDirection = 'asc';
  //   }
  //   this.sortPaginatedData();
  //   this.paginateActivities();
  // }

  // sortPaginatedData(): void {
  //   this.paginatedActivities.sort((a: any, b: any) => {
  //     let valueA = a[this.mapColumnKey(this.sortColumn)] ?? '';
  //     let valueB = b[this.mapColumnKey(this.sortColumn)] ?? '';

  //     if (typeof valueA === 'string') {
  //       valueA = valueA.toLowerCase();
  //       valueB = valueB.toLowerCase();
  //     }

  //     if (!isNaN(valueA) && !isNaN(valueB)) {
  //       valueA = Number(valueA);
  //       valueB = Number(valueB);
  //     }

  //     if (valueA < valueB) return this.sortDirection === 'asc' ? -1 : 1;
  //     if (valueA > valueB) return this.sortDirection === 'asc' ? 1 : -1;
  //     return 0;
  //   });
  //   this.paginateActivities();

  // }

  sortData(column: string): void {
    console.log(this.sortColumn, column)
    if (this.isShowFilter) return;
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.currentData.sort((a, b) => {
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
    this.paginateActivities();

  }

  mapColumnKey(column: string): string {
    const columnMap: { [key: string]: string } = {
      'MIR ID': 'mirId',
      'Description': 'description',
      'BOQ No': 'boqNo',
      'Delivery Note': 'deliveryNote',
      'BOQ Description': 'boqDescription',
      'Discipline': 'discipline',
      'MIR Qty': 'mirQty',
      'Inspection Date': 'inspectionDate',
      'Client Approved Date': 'clientApprovedDate',
      'Revision No': 'revisionNo',
      'Status': 'status'
    };
    return columnMap[column] || column;
  }

  paginateActivities(): void {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedActivities = this.currentData.slice(startIndex, endIndex);
  }

  totalPages(): number {
    return Math.ceil(this.currentData?.length / this.pageSize);
  }

  setPage(page: number): void {
    this.currentPage = page;
    this.paginateActivities();
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.paginateActivities();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
      this.paginateActivities();
    }
  }

  updatePageSize(size: number): void {
    this.pageSize = size;
    this.paginateActivities();
  }

  filterActivities(): void {
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';
    if (searchTerm) {
      this.currentPage = 1;
      this.currentData = this.tableData.filter((activity: any) => {
        return [
          activity.referenceNo,
          activity.description,
          activity.mirId,
          activity.boqDescription,
          activity.boqNo,
          activity.deliveryNote,
          activity.discipline,
          activity.mirQty,
          activity.inseptionDate,
          activity.clientApprovedDate,
          activity.revisionNo,
          activity.status
        ].some(field => {
          const fieldValue = this.toLowerCaseSafe(field);
          const result = fieldValue.includes(searchTerm);
          return result;
        });
      })

    } else {
      this.currentData = [...this.tableData];
    }

    this.paginateActivities();
  }


  private toLowerCaseSafe(value: any): string {
    if (value == null) return '';
    if (!isNaN(Date.parse(value))) {
      return this.datePipe.transform(value, 'dd MMM yyyy')?.toLowerCase() ?? '';
    }
    return String(value).toLowerCase();
  }


  //#region Individual filter

  toggleFilter() {
    this.isShowFilter = !this.isShowFilter
  }

  applyFilter() {
    this.currentPage = 1;
    this.currentData = this.tableData.filter(row => {
      return this.headers.every(header => {
        const filterValue = this.filters[header]?.trim().toLowerCase() || '';
        const rowValue = this.getRowValue(row, header)?.toString().toLowerCase() || ''; // The value from the row
        return rowValue.includes(filterValue);
      });
    });
    this.paginateActivities()
  }

  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'MIR no': return row.referenceNo;
      case 'Description': return row.description;
      case 'Item Code': return row.itemCode;
      case 'Item Description': return row.itemDescription;
      case 'BOQ No': return row.boqNo;
      case 'Delivery Note': return row.deliveryNote;
      case 'BOQ description': return row.boqDescription;
      case 'Discipline': return row.discipline;
      case 'MIR Qty': return row.mirQty;
      case 'Inspection Date': return row.createdDate ? this.datePipe.transform(row.createdDate, 'd MMM y') : '';
      case 'Client Approved Date': return row.clientApprovalDate ? this.datePipe.transform(row.clientApprovalDate, 'd MMM y') : '';
      case 'Revision No': return row.revisionNo;
      case 'Status': return row.clientApprovalStatus;

      default: return '';
    }
  }

  locationBack() {
    this.selectedTab = ''
    this.goBack.emit(true)
  }

  //#endregion


}

