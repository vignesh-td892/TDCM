import { CommonModule, NgFor } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import { NgFooterTemplateDirective } from '@ng-select/ng-select';
import { NgApexchartsModule } from 'ng-apexcharts';
import { ApexChart, ApexNonAxisChartSeries, ApexTitleSubtitle, ApexDataLabels, ApexPlotOptions, ApexFill, ApexTooltip, ApexLegend, ApexStroke } from 'ng-apexcharts';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { environment } from '../environment/environment';
import { ToastrService } from 'ngx-toastr';
import { an } from '@fullcalendar/core/internal-common';
import { Location } from '@angular/common';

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

@Component({
  selector: 'app-ncr',
  standalone: true,
  imports: [NgApexchartsModule, CommonModule, FormsModule],
  templateUrl: './ncr.component.html',
  styleUrl: './ncr.component.scss'
})
export class NcrComponent {
  currentData: any[] = [];
  searchQuery: any;
  count: any = 0;
  totalActivities: any;
  ncrDetails: any[] = [];
  paginatedDetails: any[] = [];
  sortColumn: string = 'Ncr No';
  sortDirection: 'asc' | 'desc' = 'asc';
  selectedTab: string = 'open';
  selectedProject: any = 'undefined';
  currentPage: number = 1;
  pageSize: number = 5; // Default entries per page
  pageSizes: number[] = [5, 10, 20, 50];
  status: any[] = ['InProgress'];
  siteEngineer: any[] = [];
  workforce: any[] = [];
  projects: any[] = [];
  departments: any[] = [];
  ncrData: any;
  paginatedData: any[] = [];
  isShowFilter: boolean = false;
  filters: { [key: string]: string } = {};
  @Input() projectData: any;
  @Output() goBack = new EventEmitter<any>();


  ncrHeaders: string[] = ['Ncr No', 'Details', 'BOQ​ No​', 'Discipline​', 'Location​', 'Resp. Dept​​', 'Resp. Engg​​', 'Resp Site Engineer', 'Resp Worforce',
    'CAR No​​', 'Status​​', 'Photos', 'Updated Photo by site Engineer', 'Action'];
  headersForQAQC: string[] = ['Ncr No', 'Details', 'BOQ​ No​', 'Discipline​', 'Location​', 'Resp. Engg​​',
    'CAR No​​', 'Status​​', 'Photos', 'Updated Photo by site Engineer'];

  openTabData: any[] = [];
  dprActivityChart: ChartOptions = {
    series: [0, 0, 0],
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
    labels: ['Open', 'closed', 'In progress'],
    colors: ['#FF4560', '#00E396', '#00E576'],
    tooltip: {
      enabled: true,
      theme: 'dark',
      y: {
        formatter: function (val: number) {
          return `${val}`;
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
              label: 'Total NCR',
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
  projectNumber: any;
  roleName: any;
  closedTabData: any[] = [];

  constructor(private commonservice: CommonService, private toastr: ToastrService,private location:Location) {

  }

  ngOnInit() {
    this.projectNumber = sessionStorage.getItem('projectNumber');
    this.roleName = sessionStorage.getItem('roleName');
    //it's for pd login
    if (this.projectData) {
      this.projectNumber = this.projectData;
    }
    this.getAllProjects();
    this.currentTab(this.selectedTab);
    this.loadChart();
    this.Issuedepartment();
    this.IssueRespectiveSiteEngineerDropDown();
    this.totalActivities = this.currentData;
    this.ncrDetails = this.totalActivities;
  }

  IssueRespectiveSiteEngineerDropDown() {
    const params = { projectId: this.projectNumber }
    this.commonservice.getAllSiteEngineersNcr(params, Apiendpoint.IssueRespectiveSiteEngineerDropDown).subscribe(res => {
      //console.log('res site', res);
      this.siteEngineer = res.body?.details;
    })
  }
  onSiteEngineerChange(selectedTDCNo: any): void {
    console.log('selectedd', selectedTDCNo);

    this.IssueRespectiveworkforce(selectedTDCNo);
  }

  IssueRespectiveworkforce(val: any) {
    const params = { projectId: this.projectNumber, seId: val }
    this.commonservice.getAllSiteEngineersworkforce(params, Apiendpoint.IssueRespectivePersonDropDown).subscribe(res => {
      //console.log('res site', res);
      this.workforce = res.body?.details;
    })
  }
  Issuedepartment() {
    const params = { projectId: this.projectNumber }
    this.commonservice.getAllSiteEngineersNcr(params, Apiendpoint.IssueRespectiveDepartmentDropDown).subscribe(res => {
      //console.log('res site', res);
      this.departments = res.body?.details;
    })
  }
  onProjectChange(selectedProject: any) {

    this.projectNumber = selectedProject;
    //console.log('Selected project:', selectedProject);
    this.currentTab(this.selectedTab);
    this.loadChart();
    // this.IssueRespectiveSiteEngineerDropDown();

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
  loadChart() {
    //debugger;
    if (!this.projectNumber) return;
    const params = { statuscode: 4, NCRId: '', projectNo: this.projectNumber };
    //console.log('chart loads')
    this.commonservice.getNCR(params, Apiendpoint.apiIssueGetNCR).subscribe(res => {
      //console.log('dpeechart', res.body.ncrOpenCount)
      this.dprActivityChart.series = [res.body.ncrOpenCount, res.body.ncrClosedCount, res.body.ncrInProgressCount]

    })
  }

  currentTab(tabId: any) {
    this.selectedTab = tabId;
    const statusList: any = { open: 1, closed: 2, inprogress: 3 };
    const params = {
      statuscode: statusList[this.selectedTab] || 1,
      NCRId: '',
      projectNo: this.projectNumber
    };
    console.log(params)
    this.commonservice.getNCR(params, Apiendpoint.apiIssueGetNCR).subscribe(res => {
      this.count = res.body?.count;
      this.totalActivities = res.body.details.map((item: any) => ({
        ...item,
        field1: item.respectiveEngg || item.updatedSiteengineer || '',
        field2: item.respectiveWorkForce || item.workforce || '',
        field3: item.status || '',
        field4: item.respectiveDepartment || '',
      }));
      this.currentData = [...this.totalActivities]
      this.paginatedData = [...this.currentData];
      // if (this.selectedTab === 'open') {
      //   this.currentData = this.openTabData.length ? this.openTabData : this.currentData;
      // } else if (this.selectedTab === 'closed') {
      //   this.currentData = this.closedTabData.length ? this.closedTabData : this.currentData;
      // }
      this.updatePaginatedDetails();
    });
  }

  openUrl(filepath: any) {
    const baseUrl = environment.baseUrl.replace(/\/api\/$/, '/');
    const fullUrl = baseUrl + filepath;
    window.open(fullUrl, '_blank');
  }
  filterActivities(): void {
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';

    if (searchTerm) {
      this.currentPage = 1;
      this.currentData = this.totalActivities.filter((activity: any) => {
        const searchableFields = [
          'ncrno',
          'details',
          'boqNo',
          'location',
          'carNo',
          'status',
          'updatedSiteengineerName',
          'discipline',
          'ncrPostedBy'
        ];
        this.count = this.currentData?.length;
        return searchableFields.some((field) => {
          const value = activity[field];
          return value && value.toString().toLowerCase().includes(searchTerm);
        });
      });
    } else {
      this.currentData = [...this.totalActivities]; // Reset
    }
    this.updatePaginatedDetails()
  }

  update(data: any) {
    //console.log('daeaaa', data);
    const updatePayload = {
      ncrId: data.id,
      respectiveDepartment: data.field4,
      // Add selected dropdown values
      respectiveEngg: data.field1,
      respectiveWorkForce: data.field2,
      status: data.field3 ? data.field3 : data.status,
    };
    //console.log('updated pa', updatePayload);
    const params = { projectNo: this.projectNumber }
    this.commonservice.updatePostNcr(params, Apiendpoint.IssueUpdateNCRStatus, updatePayload).subscribe(res => {
      //console.log('resddd', res);
      this.toastr.success(`NCR Updated Successfully`, 'Success', {
        timeOut: 2000,
        extendedTimeOut: 1000,
      });


    })
    this.currentTab(this.selectedTab);
  }

  sortData(column: string): void {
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
    this.updatePaginatedDetails()
  }

  // Activity Chart



  updatePaginatedDetails(): void {
    const pageSize = this.pageSize;
    const start = (this.currentPage - 1) * pageSize;
    const end = start + pageSize;
    this.paginatedData = this.currentData.slice(start, end);
    this.count = this.currentData.length;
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
    const dataLength: number = this.currentData.length
    return Math.ceil(dataLength / this.pageSize);
  }

  // projectNumber:any;
  // onProjectChange(selectedProject:any){

  //   this.projectNumber = selectedProject;
  //   //console.log('Selected project:', selectedProject);

  //   // this.getAllFIRDetails();
  // }

  toggleFilter() {
    this.isShowFilter = !this.isShowFilter
  }
  applyFilter() {
    this.currentPage = 1;

    this.currentData = this.totalActivities.filter((row: any) => {
      const headers = this.roleName === 'Construction Manager' ? this.ncrHeaders : this.headersForQAQC;
      return headers.every(header => {
        const filterValue = this.filters[header]?.trim().toLowerCase() || '';
        const rowValue = this.getRowValue(row, header)?.toString().toLowerCase() || '';
        return rowValue.includes(filterValue);
      });
    });

    this.updatePaginatedDetails();
  }


  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'Ncr No': return row.ncrno;
      case 'Details': return row.details;
      case 'BOQ​ No': return row.boqNo;
      case 'Discipline​': return row.discipline;
      case 'Location​': return row.location;
      case 'Resp. Dept': return this.departments.find(d => d.id === row.field4)?.name || ''
      case 'Resp. Engg': return row.updatedSiteengineerName
      case 'Resp Site Engineer': return this.siteEngineer.find(d => d.personTDCNo === row.field1)?.name || ''
      case 'Resp Worforce': return this.workforce.find(d => d.employeeId === row.field2)?.name || '';
      case 'CAR No​': return row.carno;
      case 'Status​​': return row.status;
      case 'Photos': return row.ncrPictureFilepath;
      case 'Updated Photo by site Engineer': return row.siteEngineerUploadedImagePath;
      default: return '';
    }
  }

  locationBack() {
    this.selectedTab = ''
    this.goBack.emit(true);
    this.location.back();
  }

  get isPdLogin(){
    return sessionStorage.getItem('roleName');
  }

  // ? this.datePipe.transform(row.createdDate, 'd MMM y') : ''

}




