import { Component } from '@angular/core';
import * as XLSX from 'xlsx';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonModule, DatePipe, Location } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-material',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  providers: [DatePipe],
  templateUrl: './material.component.html',
  styleUrls: ['./material.component.scss']
})
export class MaterialComponent {

  // #region properties
  mlHeaders: string[] = ['MR NO', 'PO NO', 'GRN NO', 'GRN Date', 'Material Code', 'Material Description', 'UOM', 'PO Qty', 'Receipt Qty', 'Inspected Qty', 'Issued Qty', 'Stocks in Stores Qty'];
  poHeaders: string[] = ['EMR NO', 'PO NO', 'PO Date', 'Category', 'Item Code', 'Item Description', 'UOM', 'Qty', 'Status'];
  mrHeaders: string[] = ['UMR NO', 'UMR Date', 'EMR NO', 'EMR Date', 'Item Code', 'Item Description', 'Category', 'UOM', 'Qty', 'Status'];
  activeTab: string = 'receivedMaterial';
  currentPage: number = 1;
  pageSize: number = 5;
  pageSizes: number[] = [5, 10, 20, 50];
  materialListCollection: any[] = [];
  originalMlCollection: any[] = [];
  poListCollection: any[] = [];
  originalPoCollection: any[] = [];
  mrListCollection: any[] = [];
  originalMrCollection: any[] = [];
  filterMlCollection: any[] = [];
  filterPoCollection: any[] = [];
  filterMrCollection: any[] = [];
  filters: { [key: string]: string } = {};
  projects: any[] = [];
  sortColumn: string = 'Id';
  sortOrder: 'asc' | 'desc' = 'asc';
  searchQuery: any;
  projectNumber: any;
  loginUser: any;
  // selectedProject: any = 'null';

selectedProject: any = null;  roleName: any;
  isFiltering: boolean = false;
  isShowSearch: boolean = false;
  collectionsMap: any = {
    receivedMaterial: {
      current: 'materialListCollection',
      original: 'originalMlCollection',
      filter: 'filterMlCollection',
      headers: 'mlHeaders',
      getData: this.getAllMaterialList.bind(this),
      method: this.getMaterialValue.bind(this)
    },
    po: {
      current: 'poListCollection',
      original: 'originalPoCollection',
      headers: 'poHeaders',
      filter: 'filterPoCollection',
      getData: this.getAllPoData.bind(this),
      method: this.getPoValue.bind(this)
    },
    mr: {
      current: 'mrListCollection',
      original: 'originalMrCollection',
      headers: 'mrHeaders',
      filter: 'filterMrCollection',
      getData: this.getAllMrData.bind(this),
      method: this.getMoValue.bind(this)
    }
  };


  truncatedMatDesRow: { [key: number]: boolean } = {};
  truncatedItemDesRow: { [key: number]: boolean } = {};
  truncatedItem2DesRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50;
  isShowButton : boolean = false;

  // #endregion


  constructor(
    private commonService: CommonService, private datePipe: DatePipe,  public  location: Location) { }

  ngOnInit(): void {
    this.loginUser = sessionStorage.getItem('loggedInUser');
    this.roleName = sessionStorage.getItem('roleName');
    //console.log('this.roleName',this.roleName)
    if (this.roleName === 'Super Admin' || this.roleName === 'Project Director' || this.roleName === 'Operational Director') {
      this.getAllProjects();
    }
    this.projectNumber = sessionStorage.getItem('projectNumber');

    if(history.state.projectNo){
      this.projectNumber = history.state.projectNo;
      this.selectedProject = history.state.projectNo;
      this.isShowButton = history.state.showBtn
    }

    const project = sessionStorage.getItem('projectName');
    // this.selectedProject = project;
    this.getAllMaterialList();
    // this.getPo();

    // if (history.state.projectNo) {
    //   setTimeout(() => {
    //     this.selectedProject = history.state.projectNo;
    //     this.onProjectChange(this.selectedProject)
    //   }, 500)
    // }
  }

  //#region tab change logic
  setActiveTab(tab: string) {
    this.sortColumn = '';
    this.activeTab = tab;
    this.currentPage = 1;
    this.isShowSearch = false;
    this.filters = {};
    const { current, original, getData } = this.collectionsMap[tab] || this.collectionsMap['receivedMaterial'];
    getData();  // Call the corresponding fetch function if it exists
    (this as any)[current] = [...(this as any)[original]];
    this.updatePagination();
  }

  //#endregion

  //#region Get all projects

  onProjectChange(selectedProject: any) {
    this.projectNumber = selectedProject;
    //console.log('Selected project:', selectedProject);

    this.getAllMaterialList();
  }

  getAllProjects() {
    this.commonService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      //console.log('projects', res.body.details)
      this.projects = res.body.details;
      // if(this.userRole == 'Super Admin'){
      //   this.selectedProject = this.projects[0].id;
      // }
      //console.log('projects', this.projects)

    });
  }

  //#endregion


  //#region get material list, Po & MR data

  getAllMaterialList() {
    if (this.projectNumber !== '') {
      const param = { projectNo: this.projectNumber };
      this.commonService.getAllSiteEngineers2(param, Apiendpoint.MaterialReceipt_Unifier_GetAll).subscribe((res) => {
        this.materialListCollection = res.body?.details?.flatMap((parentData: any) =>
          parentData.mR_LineItemDtos?.map((childData: any) => ({
            ...childData,
            id: parentData.id,
            grnDate: parentData.grnDate
          }))
        ) || [];
        this.originalMlCollection = structuredClone(this.materialListCollection)
        console.log(this.materialListCollection)
        this.updatePagination();
      });
    }
  }

  getAllPoData() {
    if (this.projectNumber !== '') {
      const param = { projectNo: this.projectNumber };
      this.commonService.getAllSiteEngineers2(param, Apiendpoint.GetAllPurchaseOrder).subscribe((res) => {
        this.poListCollection = res.body?.details || [];
        this.originalPoCollection = structuredClone(this.poListCollection)
        this.updatePagination();
      });
    }
  }

  // getAllMrData() {
  //   if (this.projectNumber !== '') {
  //     const param = { projectNo: this.projectNumber };
  //     this.commonService.getAllSiteEngineers2(param, Apiendpoint.getMrMaterial).subscribe((res) => {
  //       this.mrListCollection = res.body?.details || [];
  //       this.originalMlCollection = structuredClone(this.mrListCollection)
  //       this.updatePagination();
  //     });
  //   }
  // }
  getAllMrData() {
  if (this.projectNumber !== '') {
    const param = { projectNo: this.projectNumber };
    this.commonService.getAllSiteEngineers2(param, Apiendpoint.getMrMaterial)
      .subscribe((res) => {

        this.mrListCollection = res.body?.details || [];


        this.originalMrCollection = structuredClone(this.mrListCollection);

        this.updatePagination();
      });
  }
}

  //#endregion

  //#region Sorting data

  sortTable(column: string) {
    if (this.isShowSearch) return;
    if (this.sortColumn === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortOrder = 'asc';
    }
    const { filter } = this.collectionsMap[this.activeTab] || this.collectionsMap['receivedMaterial'];
    (this as any)[filter].sort((a: any, b: any) => {
      let valA = a[column];
      let valB = b[column];
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
      return this.sortOrder === 'asc' ? (valA > valB ? 1 : -1) : (valA < valB ? 1 : -1);
    });

  }

  //#endregion

  //#region Pagination

  updatePagination(): void {
    const pageSize = Number(this.pageSize);
    const start = (this.currentPage - 1) * pageSize;
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = start + pageSize;
    const { current, filter } = this.collectionsMap[this.activeTab] || this.collectionsMap['receivedMaterial'];
    (this as any)[filter] = (this as any)[current].slice(startIndex, endIndex);
  }

  // toggleRow(assetId: number) {
  //   this.expandedRow = this.expandedRow === assetId ? null : assetId;
  // }

  updatePageSize(size: any): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.updatePagination();
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  setPage(page: number) {
    this.currentPage = page;
    this.updatePagination();
  }

  totalPages(): number {
    const pageSize = Number(this.pageSize);
    const collection = (this as any)[this.collectionsMap[this.activeTab]?.current] || this.materialListCollection;
    return Math.ceil(collection.length / pageSize);
  }

  //#endregion

  //#region Search material list, po and mo

  globalSearch(): void {
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';
    const { current, original } = this.collectionsMap[this.activeTab] || this.collectionsMap['receivedMaterial'];
    const clone = structuredClone((this as any)[original]);

    if (searchTerm) {
      console.log(clone)

      this.currentPage = 1;
      (this as any)[current] = clone?.filter((item: any) =>
        Object.values(item).some(value =>
          String(value ?? '').toLowerCase().includes(searchTerm)
        )
      );
    } else {
      (this as any)[current] = clone; // reset from original
    }
    this.updatePagination();
  }


  columnSearch() {

    const { current, original, headers, method } = this.collectionsMap[this.activeTab] || this.collectionsMap.receivedMaterial;
    const sourceData = [...(this as any)[original]];
    const allFiltersEmpty = Object.values(this.filters).every(
      val => !val?.trim()
    );

    (this as any)[current] = allFiltersEmpty
      ? sourceData
      : sourceData.filter((act: any) =>
        (this as any)[headers].every((header: string) => {
          const filterValue = this.filters[header]?.trim().toLowerCase() || '';
          const activityValue = method(act, header)?.toString().toLowerCase() || '';
          return activityValue.includes(filterValue);
        })
      );

    this.updatePagination();
  }


  getMaterialValue(row: any, header: string): any {
    switch (header) {
      case 'MR NO': return row.id;
      case 'PO NO': return row.poReceipt;
      case 'GRN NO': return row.grnSlipNoTdc;
      case 'GRN Date': return row.grnDate;
      case 'Material Code': return row.itemCodeNew;
      case 'Material Description': return row.itemDescription;
      case 'UOM': return row.uomrM3;
      case 'PO Qty': return row.qtyPO;
      case 'Receipt Qty': return row.receiptAcc;
      // case 'Inspected Qty': return row.yetToStart;
      // case 'Issued Qty': return row.type;
      // case 'Stocks in Stores Qty': return row.type;
      default: return '';
    }
  }

  getPoValue(row: any, header: string): any {
    switch (header) {
      case 'EMR NO': return row.emrNo;
      case 'PO NO': return row.poNo;
      case 'PO Date': return row.poDate;
      case 'Category': return row.category;
      case 'Item Code': return row.itemCode;
      case 'Item Description': return row.itemDescription;
      case 'UOM': return row.uom;
      case 'Qty': return row.qty;
      case 'Status': return row.status;
      default: return '';
    }
  }

  getMoValue(row: any, header: string): any {
    switch (header) {
      case 'UMR NO': return row.umrno;
      case 'UMR Date': return row.umrDate;
      case 'EMR NO': return row.emrno;
      case 'EMR Date': return row.emrDate;
      case 'Item Code': return row.itemCode;
      case 'Item Description': return row.itemDescription;
      case 'Category': return row.category;
      case 'UOM': return row.uom;
      case 'Qty': return row.qty;
      case 'Status': return row.status;
      default: return '';
    }
  }

  toggleFilter() {
    this.isShowSearch = !this.isShowSearch;
    if (!this.isShowSearch) {
      this.filters = {};
      const { current, original } = this.collectionsMap[this.activeTab] || this.collectionsMap['receivedMaterial'];
      (this as any)[current] = (this as any)[original];
      this.updatePagination();
    }
  }

  //#endregion


  // #region Export Tabel data to excel

  // Export Material Table data to Excel
  exportMaterialList() {
      let sno = 1;

    const exportData: any[] = [];
    this.materialListCollection.forEach((materialData: any) => {
      const rowData: any = {
          'S.No': sno++,   // ✅ ADDED
        'MR NO': materialData.id,
        'PO NO': materialData.poReceipt,
        'GRN NO': materialData.grnSlipNoTdc,
        // 'GRN Date': materialData.grnDate,
        'GRN Date': materialData.grnDate ? materialData.grnDate.split('T')[0] : '',
        'Material Code': materialData.itemCodeNew,
        'Material Description': materialData.itemDescription,
        'UOM': materialData.uomrM3,
        'PO Qty ': materialData.qtyPO,
        'Receipt Qty': materialData.receiptAcc,
        'Inspected Qty': '-',
        'Issued Qty': '-',
        'Stocks in Stores Qty': '-'
      };

      exportData.push(rowData);
    });
    this.exportXLSheet(exportData, "Material List", "Material_list")
  }

  // Export PO Table data to Excel
  exportPoList() {
    const exportData: any[] = [];
      let sno = 1;
    this.poListCollection.forEach((poData: any) => {
      const rowData: any = {
          'S.No': sno++,   // ✅ ADDED
        'EMR NO': poData.emrNo,
        'PO NO': poData.poNo,
        'PO Date': this.datePipe.transform(poData?.poDate, 'dd-MM-yyyy'),
        'Category': poData.category,
        'Item Code': poData.itemCode,
        'Item Description': poData.itemDescription,
        'UOM': poData.uom,
        'Qty': poData.qty,
        'Status': poData.status,
      }
      exportData.push(rowData);
    })
    this.exportXLSheet(exportData, "PO List", "PO_list")
  }

  // Export MR Table data to Excel
  // exportMrList() {
  //   const exportData: any[] = [];
  //     let sno = 1;
  //   this.mrListCollection.forEach((mrData: any) => {
  //     const rowData: any = {
  //       'S.No': sno++,
  //       'UMR NO': mrData.umrno,
  //       'UMR Date': this.datePipe.transform(mrData?.umrDate, 'dd-MM-yyyy'),
  //       'EMR NO': mrData.emrno,
  //       'EMR Date': this.datePipe.transform(mrData?.emrDate, 'dd-MM-yyyy'),
  //       'Item Code': mrData.itemCode,
  //       'Item Description': mrData.itemDescription,
  //       'Category': mrData.category,
  //       'UOM': mrData.uom,
  //       'Qty': mrData.qty,
  //       'Status': mrData.status,
  //     }
  //     exportData.push(rowData);
  //   })
  //   this.exportXLSheet(exportData, "MR List", "MR_list")
  // }
  exportMrList() {
  if (!this.mrListCollection || this.mrListCollection.length === 0) {
    alert('No MR data available');
    return;
  }

  let sno = 1;

  const exportData: any[] = [];

  this.mrListCollection.forEach((mrData: any) => {
    exportData.push({
      'S.No': sno++,
      'UMR NO': mrData.umrno,
      'UMR Date': this.datePipe.transform(mrData?.umrDate, 'dd-MM-yyyy'),
      'EMR NO': mrData.emrno,
      'EMR Date': this.datePipe.transform(mrData?.emrDate, 'dd-MM-yyyy'),
      'Item Code': mrData.itemCode,
      'Item Description': mrData.itemDescription,
      'Category': mrData.category,
      'UOM': mrData.uom,
      'Qty': mrData.qty,
      'Status': mrData.status,
    });
  });

  this.exportXLSheet(exportData, "MR List", "MR_list");
}

  // exportXLSheet(exportData: any, sheetName: string, fileName: string) {
  //   if (!exportData.length) {
  //     alert('No data available to export.');
  //     return;
  //   }

  //   const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);

  //   // 🔹 Auto-fit column widths
  //   const colWidths = Object.keys(exportData[0] || {}).map(key => ({
  //     wch: Math.max(
  //       key.length, // header length
  //       ...exportData.map((row: any) => (row[key] ? row[key].toString().length : 0))
  //     ) + 2
  //   }));

  //   worksheet['!cols'] = colWidths;

  //   // 🔹 Create workbook and export
  //   const workbook: XLSX.WorkBook = XLSX.utils.book_new();
  //   XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  //   XLSX.writeFile(workbook, `${fileName}.xlsx`);
  // }

async exportXLSheet(exportData: any[], sheetName: string, fileName: string) {

  if (!exportData || exportData.length === 0) {
    alert('No data available to export.');
    return;
  }

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(sheetName);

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
    ext: { width: 120, height: 40 }
  });

  worksheet.getRow(1).height = 20;
  worksheet.getRow(2).height = 20;

  // =========================
  // ✅ DATE + TIME
  // =========================
  const now = new Date();

  worksheet.getCell('A4').value = 'Date: ' + now.toLocaleDateString('en-GB');
  worksheet.getCell('B4').value = 'Time: ' + now.toLocaleTimeString('en-GB');

  worksheet.getCell('A4').font = { bold: true };
  worksheet.getCell('B4').font = { bold: true };

  // =========================
  // 🚨 SAFE HEADER (FIXED)
  // =========================
  const headers = Object.keys(exportData[0] || {});  // 🔥 FIX HERE

  const headerRow = worksheet.getRow(6);
  headerRow.values = headers;

  headerRow.eachCell(cell => {
    cell.font = { bold: true, color: { argb: 'FFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '2F5597' }
    };
    cell.alignment = { horizontal: 'center' };
    cell.border = {
      top: { style: 'thin' },
      bottom: { style: 'thin' },
      left: { style: 'thin' },
      right: { style: 'thin' }
    };
  });

  // =========================
  // ✅ DATA (SAFE)
  // =========================
  let rowIndex = 7;

  exportData.forEach(rowData => {
    const row = worksheet.getRow(rowIndex++);
    row.values = headers.map(h => rowData[h] ?? '-'); // 🔥 FIX NULL ISSUE

    row.eachCell(cell => {
      cell.border = {
        top: { style: 'thin' },
        bottom: { style: 'thin' },
        left: { style: 'thin' },
        right: { style: 'thin' }
      };
    });
  });

  // =========================
  // ✅ AUTO WIDTH SAFE
  // =========================
  worksheet.columns = headers.map(h => ({
    width: Math.max(h.length + 5, 20)
  }));

  // =========================
  // ✅ DOWNLOAD
  // =========================
  const buffer = await workbook.xlsx.writeBuffer();
  saveAs(new Blob([buffer]), `${fileName}.xlsx`);
}
  //#endregion

async convertImageUrlToBase64(imageUrl: string): Promise<string> {
  const response = await fetch(imageUrl);
  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onloadend = () => {
      const base64String = reader.result as string;

      // ExcelJS expects ONLY base64 (remove prefix)
      const base64 = base64String.split(',')[1];

      resolve(base64);
    };

    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
}
