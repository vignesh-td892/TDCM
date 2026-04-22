import { Component, OnInit } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';
import * as XLSX from 'xlsx';
import { CommonService } from '../services/common.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { SharedService } from '../services/shared.service';
import { ActivatedRoute, Router } from '@angular/router';
import { NgApexchartsModule } from 'ng-apexcharts';

@Component({
  selector: 'app-boq-ipc',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgApexchartsModule],
  templateUrl: './boq-ipc.component.html',
  styleUrl: './boq-ipc.component.scss'
})
export class BoqIpcComponent implements OnInit {
  boqHeaders: string[] = ['Progress', 'BOQ NO', 'BOQ Description', 'UOM', 'System', 'Contract Qty', 'Contract Amount (SAR)', 'Claimed IPC Qty', 'Claimed IPC Amount (SAR)',];
  boqDetails: any[] = [];
  totalActivities: any;
  filters: { [key: string]: string } = {};
  isFiltering: boolean = false;
  projectNumber: any;
  displayFilter: boolean = false;
  expandedRows: { [key: string]: boolean } = {};
  boqType: string = 'all';
  actualSourceData: any[] = [];
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc'; // Sort direction
  currentPage: number = 1;
  pageSize: number = 10;
  pageSizes: number[] = [10, 25, 50, 100];
  selectedProject: any = 'undefined';
  projects: any[] = [];
  boqSourceData: any[] = [];
  boqFilterData: any[] = [];
  actualData: any[] = [];
  filterData: any[] = [];
  selectedBoqNo: any = 0;
  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50;
  boqPageType: string = 'Boq';
  actualBoqData: any[] = [];
  filteredBoqData: any[] = [];
  paginatedBoqData: any[] = [];
  searchValue1: any;
  projectNo: any;
  loginUser: any;
  roleName: any;
  boqStatusList: any[] = [
    { statusCode: 'all', statusName: 'All' },
    { statusCode: 'yet-to-start', statusName: 'Yet To Start' },
    { statusCode: 'in-progress', statusName: 'In Progress' },
    { statusCode: 'completed', statusName: 'Completed' },
  ];
  boqCounts = {
    completed: {
      count: 0,
      percentage: 0
    },
    inprogress: {
      count: 0,
      percentage: 0
    },
    notStart: {
      count: 0,
      percentage: 0
    }
  };
  collectionMap: any = {
    Boq: {
      current: 'actualBoqData',
      filter: 'filteredBoqData',
      headers: 'boqHeaders',
      sortcolumn: 'Progress',
      pagination: 'paginatedBoqData',
      searchTerm: 'searchValue1',
      sorting: 'boqSortItems'
    }
  };
  showPagination: boolean = true


  // tableData = [];

  constructor(
    private adminService: AdminService,
    private sharedService: SharedService,
    private commonservice: CommonService,
    private activatedRoute: ActivatedRoute,
    private router: Router
  ) {
    this.sortColumn = this.collectionMap[this.boqPageType].sortcolumn
  }

  ngOnInit(): void {
    this.loginUser = sessionStorage.getItem('loggedInUser');
    const project = sessionStorage.getItem('projectName');
    this.projectNo = sessionStorage.getItem('projectNumber');
    this.activatedRoute.queryParams.subscribe((params: any) => {
      this.boqType = params['status'] ? params['status'] : 'all';
      if (params['id']) {
        setTimeout(() => {
          this.selectedProject = params['id'];
          this.onProjectChange(this.selectedProject)
        }, 500)
      }
    });

    if (history.state.projectId) {
      setTimeout(() => {
        this.selectedProject = history.state.projectId;
        this.onProjectChange(this.selectedProject)
      }, 500)
    }

    this.sharedService.currentEmployees$.subscribe((data) => {
      //console.log('Received employees data:', data);
      this.totalActivities = data;
      // this.count = data.count;
      this.boqDetails = this.totalActivities;
      console.log(this.boqDetails, 'ddddd')
      this.renderPagination();
    });

    //console.log('this.loggeduser',this.loginUser);
    this.roleName = sessionStorage.getItem('roleName');
    //console.log('this.roleName',this.roleName)
    // if (this.loginUser === '9000901') {
    //   this.getAllProjects();
    // }

    // this.selectedProject = project;

    this.getAllProjects();
    this.getAllBoqList();


  }

  toggleFilter() {
    this.displayFilter = !this.displayFilter;
  }
  toggleExpand(firNo: any, event: Event): void {
    event.stopPropagation(); // Prevents triggering row click
    this.expandedRows[firNo] = !this.expandedRows[firNo];
  }

  //get all project list
  getAllProjects() {
    this.commonservice.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      this.projects = res.body.details.length ? res.body.details : [];
      console.log(this.projects)
    })
  }

  //get all boq list by project wise
  onProjectChange(selectedProject: any) {
    this.projectNo = selectedProject;
    this.getAllBoqList();
  }

  //get all boq list
  getAllBoqList(): void {
    if (!this.projectNo) {
      return;
    };
    const pN = sessionStorage.getItem('projectNumber');
    const param1 = { projectNo: this.projectNo };
    this.commonservice.getAllSiteEngineers2(param1, Apiendpoint.GetAll_QS_BOQ_List).subscribe((res) => {
      const total = res.body?.boq_count || 0;
      const completed = res.body?.workCompletedCount || 0;
      const inProgress = res.body?.inProgressCount || 0;
      const notStarted = res.body?.yetToStartCount || 0;
      this.boqCounts = {
        completed: {
          count: completed,
          percentage: total ? Math.round((completed / total) * 100) : 0
        },
        inprogress: {
          count: inProgress,
          percentage: total ? Math.round((inProgress / total) * 100) : 0
        },
        notStart: {
          count: notStarted,
          percentage: total ? Math.round((notStarted / total) * 100) : 0
        }
      };
      this.boqDetails = res.body?.boq;
      this.actualBoqData = this.filterBoqType(res.body?.boq) || [];
      this.filteredBoqData = structuredClone(this.actualBoqData);
      this.renderPagination()
    });
  }

  filterBoqType(boqList: any[]) {
    this.boqDetails = boqList.map((boq: any) => {
      return {
        ...boq,
        ipcGeneratedPercent: (boq.boQ_QTY && boq.ipcGeneratedQty) ? parseFloat(((parseFloat(boq.ipcGeneratedQty) / parseFloat(boq.boQ_QTY)) * 100).toFixed(1)) : 0,
      }
    })

    return this.filterboqStatus();
  }

  get cummulativeBoq() {
    if (!this.boqDetails?.length) return 0;
    const sumOfWorkDone = this.boqDetails.reduce(
      (acc, val) => acc + (parseFloat(val?.ipcGeneratedQty) || 0),
      0
    );
    const sumOfTotalBoqQty = this.boqDetails.reduce(
      (acc, val) => acc + (parseFloat(val?.boQ_QTY) || 0),
      0
    );
    const average = (sumOfWorkDone / sumOfTotalBoqQty) * 100;
    return Number(average.toFixed(1));
  }

  setBoqStatusColor(workPercent: number) {
    let color = '';
    if (workPercent > 90) color = '#4CAF50';
    else if (workPercent > 50) color = '#FFC107';
    else if (workPercent > 25) color = '#ff7400';
    else color = '#fe1505ff';
    return color
  }

  //filter boq by actual status
  swtichBoqStatus() {
    this.searchValue1 = '';
    this.currentPage = 1
    this.actualBoqData = this.filterboqStatus();
    this.filteredBoqData = structuredClone(this.actualBoqData);
    this.renderPagination();
  }

  filterboqStatus() {
    return this.boqDetails.filter((boqData: any) => {
      if (!this.boqType || this.boqType === 'all') {
        return true;
      }
      switch (this.boqType) {
        case 'yet-to-start':
          return boqData.yetToStart === 'Yet to Start';
        case 'in-progress':
          return boqData.inProgress === 'In Progress';
        case 'completed':
          return boqData.workCompleted === 'Completed';
        default:
          return false;
      }
    });
  }

  get boqTitle() {
    let boqType: string = '';
    if (this.boqType === 'all') {
      boqType = 'ALL';
    } else if (this.boqType === 'yet-to-start') {
      boqType = 'Not Started';
    } else if (this.boqType === 'in-progress') {
      boqType = 'In Progress';
    } else if (this.boqType === 'completed') {
      boqType = 'Completed';
    } else {
      boqType = 'All';
    }
    return boqType;
  }

  get allowBoqDrill() {
    let roleName = sessionStorage.getItem('roleName')?.toString();
    let allowRoles: any[] = ['Construction Manager', 'Project Manager', 'Project Director'];
    return allowRoles.includes(roleName)
  }


  //#endregion

  //#region sorting
  sortData(column: string): void {
    if (this.isFiltering) return;
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    const { filter } = this.collectionMap[this.boqPageType] || this.collectionMap['Boq'];
    (this as any)[filter].sort((a: any, b: any) => {
      const aValue = a[(this as any)[this.collectionMap[this.boqPageType].sorting][column]]
      const bValue = b[(this as any)[this.collectionMap[this.boqPageType].sorting][column]]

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
    })
    this.renderPagination()
  }


  get boqSortItems() {
    return {
      'Progress': 'ipcGeneratedPercent',
      'BOQ NO': 'boqNo',
      'BOQ Description': 'description',
      'UOM': 'unit',
      'System': 'system',
      'Contract Qty': 'boQ_QTY',
      'Contract Amount (SAR)': 'boqTotalamount',
      'Cummulative IPC Qty': 'ipcGeneratedQty',
      'Cummulative Amount  (SAR)': 'ipcGeneratedAmount',
      // 'Previous Qty': 'ipcPreviousQty',
      // 'Previous Amount': 'ipcPreviousAmount',
    }
  }

  //#endregion

  //#region Global Search
  globalSearch() {
    console.log(this.collectionMap[this.boqPageType].searchTerm)
    const searchTerm = (this as any)[this.collectionMap[this.boqPageType].searchTerm]?.toLowerCase().trim() || '';
    const { current, filter } = this.collectionMap[this.boqPageType] || this.collectionMap['Boq'];
    const clone = structuredClone((this as any)[current]);

    if (!searchTerm) {
      (this as any)[filter] = clone; // reset
      return this.renderPagination();
    }
    this.currentPage = 1;
    // Define searchable keys for each page type
    const searchKeysMap: Record<string, string[]> = {
      Boq: [
        'boqNo', 'description', 'boQ_QTY', 'ipcGeneratedQty', 'boqTotalamount', 'unit', 'system', 'type',
        'discipline', 'ipcGeneratedPercent', 'ipcGeneratedAmount',

      ]
    };
    const extraConditions: any = {
      Boq: (item: any) =>
        ['inProgress', 'yetToStart', 'workCompleted'].some(key =>
          (item[key] === 'In Progress' && 'y'.includes(searchTerm)) ||
          (item[key] === 'Yet to Start' && 'y'.includes(searchTerm)) ||
          (item[key] === 'Completed' && 'y'.includes(searchTerm))
        ),
      Activity: () =>
        String(this.selectedBoqNo || '').toLowerCase().includes(searchTerm),
      Activity_Submission: () =>
        String(this.selectedBoqNo || '').toLowerCase().includes(searchTerm)
    };

    const keys = searchKeysMap[this.boqPageType] || [];

    (this as any)[filter] = (this as any)[current].filter((item: any) =>
      keys.some(key =>
        String(item[key] ?? '').toLowerCase().includes(searchTerm)
      ) ||
      (extraConditions[this.boqPageType]?.(item) ?? false)
    );

    this.renderPagination();
  }
  //#endregion

  //#region Column filter

  applyFilter() {
    this.currentPage = 1;
    this.boqDetails = this.totalActivities.filter((act: any) => {
      return this.boqHeaders.every(header => {
        const filterValue = this.filters[header]?.toLowerCase().trim() || '';
        const activityValue = this.getRowValue(act, header)?.toString().toLowerCase() || '';

        return activityValue.includes(filterValue);
      });
    });
    this.renderPagination();
  }


  getRowValue(row: any, header: string): any {
    switch (header) {
      case 'BOQ NO': return row.boqNo;
      case 'BOQ Description': return row.description;
      case 'UOM': return row.unit;
      case 'System': return row.system;
      case 'Contract Qty': return row.boQ_QTY;
      case 'Contract Amount (SAR)': return row.boqTotalamount;
      case 'Cummulative IPC Qty': return row.ipcGeneratedQty;
      case 'Cummulative Amount (SAR)': return row.ipcGeneratedAmount;
      // case 'Previous Qty': return row.ipcPreviousQty;
      // case 'Previous Amount': return row.ipcPreviousAmount;
      // case 'Current Qty': return row.ipcCurrentQty;
      // case 'Current Amount': return row.ipcCurrentAmount;
      case 'Progress': return row.ipcGeneratedPercent;
      default: return '';
    }
  }

  //#endregion

  //#region Pagination

  switchPagination(event: any) {
    if (event.target.checked) {
      this.showPagination = true;
      this.currentPage = 1;
      this.renderPagination();
    }
    else {
      this.paginatedBoqData = this.filteredBoqData;
    }
  }

  renderPagination(): void {
    const pageSize = Number(this.pageSize);
    const start = (this.currentPage - 1) * pageSize;
    const end = start + pageSize;
    const { filter, pagination } = this.collectionMap[this.boqPageType] || this.collectionMap['Boq'];
    (this as any)[pagination] = (this as any)[filter].slice(start, end);
    console.log((this as any)[pagination], (this as any)[filter])
  }

  updatePageSize(size: any): void {
    this.pageSize = size;
    this.currentPage = 1; // Reset to first page
    this.renderPagination();
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.renderPagination();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
      this.renderPagination();
    }
  }

  setPage(page: number): void {
    this.currentPage = page;
    this.renderPagination();
  }

  totalPages(): number {
    const pageSize = Number(this.pageSize);
    const collection = (this as any)[this.collectionMap[this.boqPageType]?.filter];
    return Math.ceil(collection.length / pageSize);
  }

  //#endregion

  //#region Export boq 

  exportProjectsData(): void {
    if (!this.boqDetails || this.boqDetails.length === 0) {
      alert('No BOQ data available for export.');
      return;
    }
    const exportData: any[] = [];
    console.log(this.boqDetails[0])
    let s=0
    // Loop through the boqDetails array and create rows for each project
    this.boqDetails.forEach(project => {
      const rowData: any = {
        'S.No':s++,
        'BOQ NO': project.boqNo,
        'Item Description': project.description,
        'UOM': project.unit,
        'System': project.system,
        'Contract Qty': project.boQ_QTY,
        'Contract Amount (SAR)': project.boqTotalamount,
        // 'Previous Qty': project.ipcPreviousQty,
        // 'Previous Amount': project.ipcPreviousAmount,
        'Cummulative IPC Qty': project.ipcGeneratedQty,
        'Cummulative Amount (SAR)': project.ipcGeneratedAmount,
      };
      exportData.push(rowData);
    });

    //console.log('Export Data:', exportData);
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
    const colWidths = Object.keys(exportData[0] || {}).map(key => ({
      wch: Math.max(
        key.length, // header length
        ...exportData.map(row => (row[key] ? row[key].toString().length : 0))
      ) + 2
    }));
    worksheet['!cols'] = colWidths;
    const workbook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'BOQ Details');
    const fileName = `BOQ_Details.xlsx`;
    XLSX.writeFile(workbook, fileName);
  }

  //#endregion

  get boqIpcPercentage() {
    if (!this.boqDetails || this.boqDetails.length === 0) {
      return { boqTotalQty: 0, ipcTotalQty: 0 };
    }
    return this.boqDetails.reduce(
      (acc: any, curr: any) => {
        acc.boqTotalQty += parseFloat(curr.boQ_QTY) || 0;
        acc.ipcTotalQty += parseFloat(curr.ipcGeneratedQty) || 0;
        return acc;
      },
      { boqTotalQty: 0, ipcTotalQty: 0 }
    );
  }
  get toBeClaimedQty() {
    return (this.boqIpcPercentage.boqTotalQty - this.boqIpcPercentage.ipcTotalQty)
  }

  get claimedPercent() {
    const { boqTotalQty, ipcTotalQty } = this.boqIpcPercentage;
    if (!boqTotalQty || boqTotalQty === 0) return 0;

    const percent = (ipcTotalQty / boqTotalQty) * 100;
    return Number.isInteger(percent) ? percent : percent.toFixed(1);
  }

  get toBeClaimedPercent() {
    const { boqTotalQty } = this.boqIpcPercentage;
    if (!boqTotalQty || boqTotalQty === 0) return 0;

    const percent = (this.toBeClaimedQty / boqTotalQty) * 100;
    return Number.isInteger(percent) ? percent : percent.toFixed(1);
  }
}
