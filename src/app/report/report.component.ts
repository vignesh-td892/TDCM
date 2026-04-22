import { CommonModule, DatePipe, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import jsPDF from 'jspdf';
import { autoTable } from 'jspdf-autotable'
import { ToastrService } from 'ngx-toastr';
import { cairoFont } from '../../assets/fonts/cario-fonts';


@Component({
  selector: 'app-report',
  standalone: true,
  imports: [CommonModule, FormsModule, NgIf],
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.scss']
})
export class ReportComponent implements OnInit {

  actualSourceData: any[] = [];
  dateFilterDate: string = 'Planned'
  filteredData: any[] = [];
  paginatedData: any[] = [];
  projectNumber: any;
  desciplineName: any[] = [];
  disciplines: any[] = [];
  wbsSystem: any[] = [];
  wbsName: any[] = [];
  activityList: string[] = [];
  boqList: string[] = [];
  constructionManagers: { constructionID: string, constructionManagerName: string }[] = [];
  siteEngineerList: { siteengineerID: string; siteEngineerName: string }[] = [];
  workStatuses = ['Not-Started', 'In-Progress', 'Completed'];
  allData: any[] = [];
  hasSubmitted = false;
  filterData = {
    PlanStartOriginal: '',
    PlanFinishOriginal: '',
    fromDate: '',
    toDate: '',
    discipline: '',
    wbsSystem: '',
    constructionManager: '',
    workStatus: '',
    activityID: '',
    siteEngineer: '',
    boqNo: '',
    plannedActual: false,
    scheduleComplete: false,
    performanceComplete: false,
    manpower: false,
    material: false,
    equipment: false,
    showActivityDesc: false,
    showBOQDesc: false
  };
  tableHeaders = [
    { headerName: 'S.No', field: 'sNo', isShow: true },
    { headerName: 'Activity ID', field: 'activityId', isShow: true },
    { headerName: 'Discipline', field: 'discipline', isShow: true },
    { headerName: 'WBS System', field: 'wbsSystem', isShow: true },
    { headerName: 'BOQ No', field: 'boqNo', isShow: true },
    { headerName: 'Executed Qty', field: 'executedQty', isShow: true },
    { headerName: 'BOQ Description', field: 'boqDescription', isShow: true },
    { headerName: 'Activity Name', field: 'activityName', isShow: true },
    { headerName: 'Planned Start', field: 'actualPlanStartOriginallStart', isShow: true },
    { headerName: 'Planned End', field: 'actualPlanFinishOriginal', isShow: true },
    { headerName: 'Duration', field: 'duration', isShow: true },
    { headerName: 'Actual Start', field: 'actualStart', isShow: true },
    { headerName: 'Actual End', field: 'actualEnd', isShow: true },
    { headerName: 'Work Status', field: 'workStatus', isShow: true },
    { headerName: 'Schedule % complete', field: 'scheduleCompletePercent', isShow: true },
    { headerName: 'Performance % complete', field: 'performanceCompletePercent', isShow: true },
    { headerName: 'Manforce', field: 'manpower', isShow: true },
    { headerName: 'Material', field: 'materials', isShow: true },
    { headerName: 'Equipment', field: 'equipment', isShow: true },
  ];

  truncatedBoqDes: { [key: number]: boolean } = {};
  truncatedWbsDes: { [key: number]: boolean } = {};
  truncatedActDes: { [key: number]: boolean } = {};
  truncatedManDes: { [key: number]: boolean } = {};
  truncatedMatDes: { [key: number]: boolean } = {};
  truncatedEqpDes: { [key: number]: boolean } = {};
  showMoreStates: { [key: string]: boolean } = {};
  truncateLimit: number = 50
  expandedRows: { [rowIndex: number]: { [field: string]: boolean } } = {};
  currentPage: number = 1;
  pageSize: number = 5;
  pageSizes: number[] = [5, 10, 20, 50];



  constructor(private commonService: CommonService, private datePipe: DatePipe, private toaster: ToastrService) { }



  ngOnInit() {
    const savedState = localStorage.getItem('filterFormState');
    if (savedState) {
      this.filterData = JSON.parse(savedState);
    }
    this.projectNumber = sessionStorage.getItem('projectNumber');
    //console.log('proj number', this.projectNumber);
    this.getDescipline();
    this.getWbs();
    this.getActivities();
    this.getBOQList();
    this.getConstructionManagers();
  }


  //#region Get all dropdown

  getDescipline() {
    const param = { projectNo: this.projectNumber };
    this.commonService.getAllSiteEngineers2(param, Apiendpoint.DisciplineDropdown).subscribe({
      next: (res: any) => {
        this.desciplineName = res?.body?.details || [];
        this.disciplines = this.desciplineName.map((item: any) => item.name);
        //console.log('Disciplines:', this.disciplines);
      },
      error: (err) => {
        //console.error('Failed to load disciplines:', err);
      }
    });
  }

  getWbs() {
    const param = { projectNo: this.projectNumber };
    this.commonService.getAllSiteEngineers2(param, Apiendpoint.WBSSystemDropdown).subscribe({
      next: (res: any) => {
        this.wbsName = res?.body?.details || [];
        this.wbsSystem = this.wbsName.map((item: any) => item.name);
        //console.log('Disciplines:', this.disciplines);
      },
      error: (err) => {
        //console.error('Failed to load disciplines:', err);
      }
    });
  }

  getActivities() {
    const param = { projectNo: this.projectNumber };
    this.commonService.getAllSiteEngineers2(param, Apiendpoint.ActivityIdDropdown).subscribe({
      next: (res: any) => {
        const details = res?.body?.details || [];
        this.activityList = details.map((item: any) => item.name);
        //console.log('Activity List:', this.activityList);
      },
      error: (err) => {
        //console.error('Failed to load activity list:', err);
      }
    });
  }

  getBOQList() {
    const param = { projectNo: this.projectNumber };
    this.commonService.getAllSiteEngineers2(param, Apiendpoint.BOQNoDropdown).subscribe({
      next: (res: any) => {
        const details = res?.body?.details || [];
        this.boqList = details.map((item: any) => item.name);
        //console.log('BOQ List:', this.boqList);
      },
      error: (err) => {
        //console.error('Failed to load BOQ list:', err);
      }
    });
  }

  getConstructionManagers() {
    const param = { projectNo: this.projectNumber };
    this.commonService.getAllSiteEngineers2(param, Apiendpoint.ConstructionManagerDropdown).subscribe({
      next: (res: any) => {
        this.constructionManagers = res?.body?.details || [];
        //console.log('Construction Managers:', this.constructionManagers);
      },
      error: (err) => {
        //console.error('Failed to load construction managers:', err);
      }
    });
  }

  getSiteEngineers() {
    if (!this.filterData.constructionManager) {
      this.siteEngineerList = [];
      return;
    }
    const param = {
      projectNo: this.projectNumber,
      ConstructionManagerId: this.filterData.constructionManager
    };
    this.commonService.getAllSiteEngineers2SIteEng(param, Apiendpoint.SiteEngineerDropdown).subscribe({
      next: (res: any) => {
        const details = res?.body?.details || [];
        this.siteEngineerList = details;
        //console.log('Site Engineers:', this.siteEngineerList);
      },
      error: (err) => {
        //console.error('Failed to load site engineers:', err);
      }
    });
  }
  //#endregion

  //#region get report data

  dataSubmit() {
    this.hasSubmitted = true;
    const filters = this.filterData;
    const params = {
      PlanStartOriginal: this.dateFilterDate === 'Planned' ? filters.PlanStartOriginal : '',
      PlanFinishOriginal: this.dateFilterDate === 'Planned' ? filters.PlanFinishOriginal : '',
      fromDate: this.dateFilterDate === 'Actual' ? filters.fromDate : '',
      toDate: this.dateFilterDate === 'Actual' ? filters.toDate : '',
      discipline: filters.discipline,
      wbsSystem: filters.wbsSystem,
      constructionManager: filters.constructionManager,
      siteEngineer: filters.siteEngineer,
      workStatus: filters.workStatus,
      boqNo: filters.boqNo,
      activityId: filters.activityID,
      includeMaterial: filters.material,
      includeManforce: filters.manpower,
      includeEquipment: filters.equipment,
      includeBOQDescription: filters.showBOQDesc
    };

    this.commonService.getFilter(params, Apiendpoint.Reports).subscribe({
      next: (response: any[]) => {
        console.log(response, 'report data')
        this.currentPage = 1;
        this.actualSourceData = (Array.isArray(response) && response.length) ? response : [];
        this.filteredData = structuredClone(this.actualSourceData);
        this.tableHeaders.forEach((val: any) => {
          if (val.headerName === 'BOQ Description') val.isShow = this.filterData.showBOQDesc;
          if (val.headerName === 'Manforce') val.isShow = this.filterData.manpower;
          if (val.headerName === 'Material') val.isShow = this.filterData.material;
          if (val.headerName === 'Equipment') val.isShow = this.filterData.equipment;
        });
        this.renderPagination();
      },
      error: (err: any) => {
        this.toaster.error("Unable to fetch report data.")
      }
    });
  }

  //#endregion

  //#region Export report

  exportPDF() {
    if (!this.actualSourceData.length) {
      alert('No data available to export.');
      return;
    }
    // const doc = new jsPDF('l', 'mm', 'a4');
    const doc = new jsPDF({
          orientation: 'l',
          unit: 'mm',
          format: 'a4',
          compress: true   // important
        })

    //Add Cairo font
    doc.addFileToVFS('Cairo-Regular.ttf', cairoFont);
    doc.addFont('Cairo-Regular.ttf', 'Cairo', 'normal');
    doc.setFont('Cairo');

    //Add Logo
    const imgUrl = 'assets/images/TDC logo.png';
    const imgWidth = 30;
    const imgHeight = 15;
    doc.addImage(imgUrl, 'PNG', 5, 5, imgWidth, imgHeight);

    //Report Title
    doc.setFontSize(16);
    doc.text('DPR Report', doc.internal.pageSize.getWidth() / 2, 15, {
      align: 'center',
    });

    const projectName = sessionStorage.getItem('projectName')?.toString() || 'Project Name Not Available';
    doc.setFontSize(12);
    doc.text(`Project: ${projectName}`, doc.internal.pageSize.getWidth() / 2, 22, {
      align: 'center',
    });

    // Date & Time (top-right corner)
    const now = new Date();
    const dateTimeStr = now.toLocaleDateString('en-GB') + ' ' + now.toLocaleTimeString('en-GB');
    doc.setFontSize(10);
    doc.text(dateTimeStr, doc.internal.pageSize.getWidth() - 10, 10, {
      align: 'right',
    });

    // doc.setFontSize(10);
    // doc.text(
    //   `Report Generated: ${now.toLocaleDateString('en-GB')}`,
    //   doc.internal.pageSize.getWidth() / 2,
    //   28,
    //   { align: 'center' }
    // );

    //Arabic fix helper
    const fixArabic = (text: string) => {
      if (!text) return '-';
      return text.split(' ').reverse().join(' ');
    };

    const columns = this.tableHeaders
      .filter((header) => header.isShow)
      .map((header) =>
        /[\u0600-\u06FF]/.test(header.headerName)
          ? fixArabic(header.headerName)
          : header.headerName
      );

    const rows = this.actualSourceData.map((item, index) => {
      return this.tableHeaders
        .filter((header) => header.isShow)
        .map((header) => {
          let value: any;
          switch (header.field) {
            case 'sNo':
              value = String(index + 1);
              break;
            case 'actualPlanStartOriginallStart':
            case 'actualPlanFinishOriginal':
            case 'actualStart':
            case 'actualEnd':
              value = item[header.field]
                ? this.datePipe.transform(item[header.field], 'dd-MM-yyyy')
                : '-';
              break;
            case 'manpower':
              value = item.manpower?.length
                ? item.manpower
                  .map((mp: any, index: number) => `${index + 1}. ${mp.employeeName}`)
                  .join(', ')
                : '-';
              break;
            case 'materials':
              value = item.materials?.length
                ? item.materials
                  .map((mp: any, index: number) => `${index + 1}. ${mp.itemDescription}`)
                  .join(', ')
                : '-';
              break;
            case 'equipment':
              value = item.equipment?.length
                ? item.equipment
                  .map((mp: any, index: number) => `${index + 1}. ${mp.equipmentDescription}`)
                  .join(', ')
                : '-';
              break;
            default:
              value = item[header.field] ?? '-';
              break;
          }
          return /[\u0600-\u06FF]/.test(value) ? fixArabic(value) : value;
        });
    });

    // Generate Table
    autoTable(doc, {
      head: [columns],
      body: rows,
      styles: {
        font: 'Cairo',
        fontSize: 7,
        cellPadding: 1,
        overflow: 'linebreak',
      },
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        valign: 'middle',
        halign: 'center',
      },
      bodyStyles: {
        valign: 'top',
        halign: 'left',
      },
      startY: 25,
      margin: { left: 5, right: 5 },
      theme: 'grid',
    });

    //Add page numbers AFTER table is rendered
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(9);
      doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.getWidth() - 10, doc.internal.pageSize.getHeight() - 5, {
        align: 'right',
      });
    }

    doc.save('report.pdf');
  }

  toggleExpandedRow(rowIndex: number, field: string): void {
    if (!this.expandedRows[rowIndex]) {
      this.expandedRows[rowIndex] = {};
    }
    this.expandedRows[rowIndex][field] = !this.expandedRows[rowIndex][field];
  }

  //#endregion


  //#region Pagination

  renderPagination(): void {
    const pageSize = this.pageSize;
    const start = (this.currentPage - 1) * pageSize;
    const end = start + pageSize;
    this.paginatedData = this.filteredData.slice(start, end)
  }

  updatePageSize(size: any): void {
    this.pageSize = size;
    this.currentPage = 1;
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
    return Math.ceil(this.filteredData.length / this.pageSize);
  }


  //#endregion

  //#region Reset 

  resetFilter() {
    this.filterData = {
      PlanStartOriginal: '',
      PlanFinishOriginal: '',
      fromDate: '',
      toDate: '',
      discipline: '',
      wbsSystem: '',
      constructionManager: '',
      workStatus: '',
      activityID: '',
      siteEngineer: '',
      boqNo: '',
      plannedActual: false,
      scheduleComplete: false,
      performanceComplete: false,
      manpower: false,
      material: false,
      equipment: false,
      showActivityDesc: false,
      showBOQDesc: false
    };
    this.actualSourceData = [];
    this.filteredData = [];
    this.renderPagination();
    this.hasSubmitted = false;
  }

  // switchDateState() {
  //   // if(this.dateFilterDate === 'Planned'){
  //   //   console.log(this.dateFilterDate, this.filterData)
  //   //   this.filterData.fromDate = '';
  //   //   this.filterData.toDate = '';
  //   // }
  //   // if(this.dateFilterDate === 'Actual'){
  //   //   console.log(this.dateFilterDate, this.filterData)

  //   //   this.filterData.PlanStartOriginal = '';
  //   //   this.filterData.PlanFinishOriginal = '';
  //   // }
  // }

  //#endregion


  onDisciplineChange() {
    if (this.filterData.discipline === 'ALL') {
      this.filterData.wbsSystem = '';
    }
  }





  // exportPDF() {
  //   const doc = new jsPDF();
  //   const margin = 10;
  //   const lineHeight = 7;
  //   let y = margin;

  //   const columns = [
  //     "S.No", "Discipline", "WBS", "Constr. Mgr", "Work Status",
  //     "Activity ID", "Site Eng.", "BOQ No"
  //   ];

  //   if (this.filterData.showBOQDesc) {
  //     columns.push("BOQ Desc");
  //   }

  //   columns.push(
  //     "Actual Start", "Actual End", "Sched %", "Perf %", "Mat. Desc",
  //     "Mat. Code", "Tot Qty", "Used Qty", "Rem Qty", "Emp Name", "Others",
  //     "Reg HRS", "Equip Name", "Equip Desc", "Equip HRS"
  //   );

  //   const pageWidth = doc.internal.pageSize.getWidth();
  //   const usableWidth = pageWidth - 2 * margin;
  //   const colWidth = usableWidth / columns.length;

  //   doc.setFontSize(8);
  //   columns.forEach((col, i) => {
  //     doc.text(col, margin + i * colWidth, y);
  //   });
  //   y += lineHeight;

  //   this.actualSourceData.forEach((item, index) => {
  //     const row = [
  //       String(index + 1),
  //       item.discipline || "-",
  //       item.wbsSystem || "-",
  //       item.constructionManager || "-",
  //       item.workStatus || "-",
  //       item.activityID || "-",
  //       item.siteEngineer || "-",
  //       item.boqNo || "-"
  //     ];

  //     if (this.filterData.showBOQDesc) {
  //       row.push(item.boqDescription || "-");
  //     }

  //     row.push(
  //       item.actualStart || "-",
  //       item.actualEnd || "-",
  //       String(item.schedulePercentageComplete ?? "-"),
  //       String(item.performancePercentageComplete ?? "-"),
  //       item.materialItemDescription || "-",
  //       item.materialItemCode || "-",
  //       String(item.materialTotalQTY ?? "-"),
  //       String(item.materialConsumedQTY ?? "-"),
  //       String(item.materialRemainingQTY ?? "-"),
  //       item.employeeName || "-",
  //       item.othrs || "-",
  //       String(item.regularHRS ?? "-"),
  //       item.equipmentName || "-",
  //       item.equipmentDescription || "-",
  //       String(item.equipmentConsumedHRS ?? "-")
  //     );

  //     row.forEach((cell, i) => {
  //       const text = cell.length > 12 ? cell.slice(0, 10) + "…" : cell;
  //       doc.text(text, margin + i * colWidth, y);
  //     });
  //     y += lineHeight;

  //     if (y > doc.internal.pageSize.getHeight() - margin) {
  //       doc.addPage();
  //       y = margin;
  //     }
  //   });

  //   doc.save("report.pdf");
  // }





  // applyFilters() {
  //   const filters = this.filterData;
  //   this.actualSourceData = this.allData.filter(item =>
  //     (!filters.discipline || filters.discipline === 'ALL' || item.discipline === filters.discipline) &&
  //     (!filters.workStatus || item.workStatus === filters.workStatus) &&
  //     (!filters.wbsSystem || item.wbsSystem === filters.wbsSystem) &&
  //     (!filters.constructionManager || item.constructionManager === filters.constructionManager) &&
  //     (!filters.activityID || item.activityID === filters.activityID) &&
  //     (!filters.siteEngineer || item.siteEngineer === filters.siteEngineer) &&
  //     (!filters.boqNo || item.boqNo === filters.boqNo)
  //   );
  // }


}
