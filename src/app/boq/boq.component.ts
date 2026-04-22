import { Component } from '@angular/core';
import * as XLSX from 'xlsx';
import { CommonService } from '../services/common.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { SharedService } from '../services/shared.service';
import { Apiendpoint } from '../api/apiendpoint';
import { ActivatedRoute, Router } from '@angular/router';
import { NgApexchartsModule } from 'ng-apexcharts';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';


@Component({
  selector: 'app-boq',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgApexchartsModule],
  templateUrl: './boq.component.html',
  styleUrl: './boq.component.scss'
})
export class BoqComponent {
  boqHeaders: string[] = ['Progress', 'BOQ NO', 'BOQ Description', 'Contract Qty', 'Work Done Qty', 'UOM', 'System', 'Discipline', 'Revised Qty', 'Work Completed', 'In progress', 'Yet to Start', 'Type'];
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
  activityHeaders: string[] = ['Progress', 'BOQ No', 'Activity Id', 'Activity Name', 'BOQ Qty', 'Activity Qty', 'System', 'Division', 'Planned Start Date', 'Planned End Date'];
  actSubmissionHeaders: string[] = ['BOQ No', 'Activity Id', 'Executed Qty', 'Submitted Date', 'Site Engineer Name', 'Comments']
  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50;
  boqPageType: string = 'Boq';
  actualBoqData: any[] = [];
  filteredBoqData: any[] = [];
  actualActData: any[] = [];
  filteredActData: any[] = [];
  actualActSubData: any[] = [];
  filteredActSubData: any[] = [];
  paginatedBoqData: any[] = [];
  paginatedActData: any[] = [];
  paginatedActSubData: any[] = [];
  searchValue1: any;
  searchValue2: any;
  searchValue3: any;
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
    },
    Activity: {
      current: 'actualActData',
      filter: 'filteredActData',
      headers: 'activityHeaders',
      sortcolumn: 'Progress',
      pagination: 'paginatedActData',
      searchTerm: 'searchValue2',
      sorting: 'activitySortItems'
    },
    Activity_Submission: {
      current: 'actualActSubData',
      filter: 'filteredActSubData',
      headers: 'actSubmissionHeaders',
      sortcolumn: 'Boq No',
      pagination: 'paginatedActSubData',
      searchTerm: 'searchValue3',
      sorting: 'actSubSortItems'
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
      console.log('Received employees data:', data);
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
      console.log('booob',this.boqDetails)
      this.actualBoqData = this.filterBoqType(res.body?.boq) || [];
      this.filteredBoqData = structuredClone(this.actualBoqData);
      this.renderPagination()
    });
  }

  getActivityByBoq(boqNo: number) {
    if (!this.allowBoqDrill) return
    this.selectedBoqNo = boqNo;
    const params = { boqNo: boqNo, projectNo: this.projectNo };
    this.commonservice.getAllActByBoqNo(Apiendpoint.activityByBoqNo, params).subscribe({
      next: (res: any) => {
        this.actualActData = res.body ? res.body.activities : [];
        this.filteredActData = structuredClone(this.actualActData);
        this.boqPageType = 'Activity';
        this.currentPage = 1;
        this.renderPagination();
      },
    })
  }

  getAllActSubmission(actId: number) {
    const params = { activityId: actId, projectNo: this.projectNo };
    this.commonservice.getAllActSubmission(Apiendpoint.getAllActivitySubmission, params).subscribe({
      next: (res: any) => {
        this.actualActSubData = res.body ? res.body : [];
        this.filteredActSubData = structuredClone(this.actualActSubData);
        this.boqPageType = 'Activity_Submission';
        this.currentPage = 1;
        this.renderPagination();
      },
    })
  }

  filterBoqType(boqList: any[]) {
    this.boqDetails = boqList.map((boq: any) => {
      return {
        ...boq,
        workDonePercent: (boq.boQ_QTY && boq.workDone) ? parseFloat(((parseFloat(boq.workDone) / parseFloat(boq.boQ_QTY)) * 100).toFixed(1)) : 0,
      }
    })

    return this.filterboqStatus();
  }

  get cummulativeBoq() {
    if (!this.boqDetails?.length) return 0;
    // const sumOfBoqPercent = this.boqDetails.reduce(
    //   (acc, val) => acc + (parseFloat(val?.workDonePercent) || 0),
    //   0
    // );;
    // const boqCount = this.boqDetails.length || 0
    const sumOfWorkDone = this.boqDetails.reduce(
      (acc, val) => acc + (parseFloat(val?.workDone) || 0),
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
      'Progress': 'workDonePercent',
      'BOQ NO': 'boqNo',
      'BOQ Description': 'description',
      'Contract Qty': 'boQ_QTY',
      'Work Done Qty': 'workDone',
      'UOM': 'unit',
      'System': 'system',
      'Discipline': 'discipline',
      'Revised Qty': 'revisedQty',
      'Work Completed': 'workCompleted',
      'In progress': 'inProgress',
      'Yet to Start': 'yetToStart',
      'Type': 'type'
    }
  }

  get activitySortItems() {
    return {
      'Progress': 'progress',
      'BOQ No': 'selectedBoqNo',
      'Activity Id': 'uuuP6ActivityId',
      'Activity Name': 'uuuP6ActivityName',
      'BOQ Qty': 'qty',
      'Activity Qty': 'activityBOQQty',
      'System': 'system',
      'Division': 'divisions',
      'Planned Start Date': 'uuuP6PlannedStart',
      'Planned End Date': 'uuuP6PlannedFinish'
    };
  }

  get actSubSortItems() {
    return {
      'BOQ No': 'selectedBoqNo',
      'Activity Id': 'activityId',
      'Executed Qty': 'executedQty',
      'Submitted Date': 'createdAt',
      'Site Engineer Name': 'siteEngineerName',
      'Comments': 'comments'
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
        'boqNo', 'description', 'boQ_QTY', 'workDone', 'unit', 'system', 'type',
        'discipline', 'workDonePercent'
      ],
      Activity: [
        'uuuP6ActivityId', 'uuuP6ActivityName', 'qty', 'activityBOQQty', 'system',
        'divisions', 'uuuP6PlannedStart', 'uuuP6PlannedFinish', 'schedulePercentage'
      ],
      Activity_Submission: [
        'activityId', 'executedQty', 'createdAt', 'siteEngineerName', 'comments'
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
    this.filteredBoqData = this.actualBoqData.filter((act: any) => {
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
      case 'Contract Qty': return row.boQ_QTY;
      case 'UOM': return row.unit;
      case 'System': return row.system;
      case 'Discipline': return row.discipline;
      case 'Revised Qty': return row.revisedQty;
      case 'Work Completed': return row.workCompleted == 'Completed' ? 'Y' : 'N';
      case 'In progress': return row.inProgress == 'In Progress' ? 'Y' : 'N';
      case 'Yet to Start': return row.yetToStart == 'Yet to Start' ? 'Y' : 'N';
      case 'Type': return row.type;
      case 'Progress': return row.workDonePercent;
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

  // exportProjectsData(): void {
  //   if (!this.boqDetails || this.boqDetails.length === 0) {
  //     alert('No BOQ data available for export.');
  //     return;
  //   }
  //   const exportData: any[] = [];
  //   console.log(this.boqDetails[0])
  //   // Loop through the boqDetails array and create rows for each project
  //   this.boqDetails.forEach(project => {
  //     const rowData: any = {
  //       'BOQ NO': project.boqNo,
  //       'Item Description': project.description,
  //       'Contract Qty': project.boQ_QTY,
  //       'Work Done Qty': project.workDone,
  //       'UOM': project.unit,
  //       'System': project.system,
  //       'Discipline': project.discipline,
  //       'Revised Qty': project.revisedQty,
  //       'Work Completed': project.workCompleted == 'Completed' ? 'Y' : 'N',
  //       'In progress': project.inProgress == 'In Progress' ? 'Y' : 'N',
  //       'Yet to Start': project.yetToStart == 'Yet to Start' ? 'Y' : 'N',
  //       'Type': project.type,
  //     };
  //     exportData.push(rowData);
  //   });

  //   //console.log('Export Data:', exportData);
  //   const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
  //   const colWidths = Object.keys(exportData[0] || {}).map(key => ({
  //     wch: Math.max(
  //       key.length, // header length
  //       ...exportData.map(row => (row[key] ? row[key].toString().length : 0))
  //     ) + 2
  //   }));
  //   worksheet['!cols'] = colWidths;
  //   const workbook: XLSX.WorkBook = XLSX.utils.book_new();
  //   XLSX.utils.book_append_sheet(workbook, worksheet, 'BOQ Details');
  //   const fileName = `BOQ_Details.xlsx`;
  //   XLSX.writeFile(workbook, fileName);
  // }
  async exportProjectsData(): Promise<void> {

  if (!this.boqDetails || this.boqDetails.length === 0) {
    alert('No BOQ data available for export.');
    return;
  }

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('BOQ Details');

  // =========================
  // ✅ LOGO
  // =========================
  const base64Logo = await this.convertImageUrlToBase64('assets/images/TDC logo.png');

  const imageId = workbook.addImage({
    base64: base64Logo,
    extension: 'png'
  });

  worksheet.addImage(imageId, {
    tl: { col: 0, row: 0 },
    ext: { width: 120, height: 50 }
  });

  worksheet.getRow(1).height = 20;
  worksheet.getRow(2).height = 20;

  // =========================
  // ✅ DATE & TIME
  // =========================
  const now = new Date();

  worksheet.getCell('A4').value =
    'Date: ' + now.toLocaleDateString('en-GB').replace(/\//g, '-');

  worksheet.getCell('B4').value =
    'Time: ' + now.toLocaleTimeString('en-GB');

  ['A4', 'B4'].forEach(cell => {
    worksheet.getCell(cell).font = { bold: true };
  });

  worksheet.getRow(5).height = 10;

  // =========================
  // ✅ HEADERS + SERIAL NO
  // =========================
  const headers = [
    'S.No',
    'BOQ NO',
    'Item Description',
    'Contract Qty',
    'Work Done Qty',
    'UOM',
    'System',
    'Discipline',
    'Revised Qty',
    'Work Completed',
    'In progress',
    'Yet to Start',
    'Type'
  ];

  const headerRow = worksheet.getRow(6);
  headerRow.values = headers;

  headerRow.eachCell((cell: ExcelJS.Cell) => {
    cell.font = { bold: true };
    cell.alignment = { horizontal: 'center' };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFF00' }
    };
    cell.border = {
      top: { style: 'thin' },
      left: { style: 'thin' },
      right: { style: 'thin' },
      bottom: { style: 'thin' }
    };
  });

  // =========================
  // ✅ DATA ROWS
  // =========================
  let rowIndex = 7;
  let sno = 1;

  this.boqDetails.forEach(project => {

    const row = worksheet.getRow(rowIndex++);

    row.values = [
      sno++,
      project.boqNo,
      project.description,
      project.boQ_QTY,
      project.workDone,
      project.unit,
      project.system,
      project.discipline,
      project.revisedQty,
      project.workCompleted === 'Completed' ? 'Y' : 'N',
      project.inProgress === 'In Progress' ? 'Y' : 'N',
      project.yetToStart === 'Yet to Start' ? 'Y' : 'N',
      project.type
    ];

    row.eachCell((cell: ExcelJS.Cell) => {
      cell.border = {
        top: { style: 'thin' },
        bottom: { style: 'thin' },
        left: { style: 'thin' },
        right: { style: 'thin' }
      };
    });
  });

  // =========================
  // ✅ AUTO COLUMN WIDTH
  // =========================
  worksheet.columns = headers.map(h => ({
    width: Math.max(h.length + 5, 15)
  }));

  // =========================
  // ✅ DOWNLOAD
  // =========================
  const buffer = await workbook.xlsx.writeBuffer();
  saveAs(new Blob([buffer]), 'BOQ_Details.xlsx');
}
async convertImageUrlToBase64(imageUrl: string): Promise<string> {
  const response = await fetch(imageUrl);
  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

  //#endregion

  navigationBack(backtype: string) {
    (this as any)[this.collectionMap[this.boqPageType].searchTerm] = ''
    this.boqPageType = backtype;
  }









}
