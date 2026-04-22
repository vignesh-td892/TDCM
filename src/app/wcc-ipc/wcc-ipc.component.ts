import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonService } from '../services/common.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import autoTable, { CellInput } from 'jspdf-autotable';
import jsPDF from 'jspdf';

@Component({
  selector: 'app-wcc-ipc',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './wcc-ipc.component.html',
  styleUrl: './wcc-ipc.component.scss'
})
export class WccIpcComponent {
  selectAll = false;
  vendorTypes: any[] = []; // Example types
  selectedVendorType: any;
  headerGroups = [
    { title: 'BOQ Item Details', colspan: 3 },
    { title: 'BOQ - Contract Quantity', colspan: 3 },
    { title: 'Cumulative', colspan: 2 },
    { title: 'Previous upto IPC', colspan: 2 },
    { title: 'Current', colspan: 2 },
    // { title: 'Remaining', colspan: 0 }
  ];
  showMirWarning: boolean = false;
  missingMirFirNos: string = '';
  pendingUpdateMethod: string = ''; // to know which update method called


  // Dynamic subheaders
  headers = [
    'BOQ Item No', 'Description', 'Unit',
    'Quantity', 'Rate', 'Amount',
    'Quantity', 'Amount',
    'Quantity', 'Amount',
    'Quantity', 'Amount',
  ];

  // Sample dynamic data
  boqData: any[] = [];
  boqIpcCollection: any[] = [];
  isFreezeGenerate: boolean = true;
  currentIPCNumber: string = '';
  previousBoqData: any[] = [];
  flowStatus: number | any = 1;
  isShowDialog: boolean = false;
  boqFirList: any[] = [];
  selectAllFir: boolean = true;
  currentBoqNo: number | string = 0;
  projectNumber: string | null = null;
  ipcGeneratedDate: any;
  vendorId:any;

  constructor(
    private commonService: CommonService,
    private toaster: ToastrService,
    private router: Router

  ) {
    this.projectNumber = sessionStorage.getItem('projectNumber')
  }
  ngOnInit() {
    this.getIpcGeneration(false);
    this.getVendor();

  }
  onVendorTypeChange(val: any): void {
    console.log('eee', val);
    this.vendorId = val;
    this.selectedVendorType = val;
    if (this.selectedVendorType) {
      this.getIpcGeneration(false);
    }
  }
  getVendor() {
    const id = sessionStorage.getItem('projectNumber');
    const params = { projectId: id }
    this.commonService.getAllSiteEngineers(params, Apiendpoint.GetSubContractVendorsDropDown).subscribe(res => {
      this.vendorTypes = res.body;
    })

  }


  //#region IPC Data

  getIpcGeneration(isGenerate: boolean) {
    this.ipcGeneratedDate = null;
    const projectId = sessionStorage.getItem('projectNumber')?.toString();
    this.commonService.getAllIpaGenerationwithvendor(Apiendpoint.FIRSubContractGetBOQQuantifyQtyforIPC, projectId,this.vendorId?this.vendorId:'').subscribe((res: any) => {
      if (res.body) {
        console.log(res)
        this.ipcGeneratedDate = res.body.lastIPCDate;
        this.currentIPCNumber = res.body.lastIPCNumber;
        this.ipcGeneratedDate
        this.flowStatus = res.body.flowSeries
        // this.boqIpcData = (res.body.boqDetails || []).map((item: any) => ({
        //   ...item,
        //   editableFirQty: item.ipcCurrentQty,
        //   baseIpaCurrentQty: item.ipcCurrentQty,
        //   selected: false
        // }));
        this.boqIpcCollection = (res.body.boqDetails || []).map((item: any) => {
          const contractQty = parseFloat(item.contractQty) || 0;
          const ipcPreviousQty = parseFloat(item.ipcPreviousQty) || 0;
          const ipcCurrentQty = parseFloat(item.ipcCurrentQty) || 0;
          const currentQty = parseFloat(item.currentQty) || 0;
          const rate = parseFloat(item.rate) || 0;

          // Editable FIR quantity = current IPA qty + current qty
          const editableFirQty = ipcCurrentQty || 0;

          return {
            ...item,
            selected: false,
            contractQty,
            editableFirQty,

            // Getters — auto-update when editableFirQty changes
            get cumulativeQty() {
              return this.editableFirQty + ipcPreviousQty;
            },
            get cumulativeAmount() {
              return ((this.editableFirQty || 0) + (ipcPreviousQty || 0)) * rate;
            },
            get boqContractAmount() {
              return contractQty * rate;
            },
            get previousAmount() {
              return ipcPreviousQty * rate;
            },
            get currentAmount() {
              return parseFloat(this.editableFirQty) * rate;
            },
          };
        });
        if (isGenerate) {
          this.generateIPCBill()
        }
      }
    });

  }

  getFirCummulative(current: any, pervious: any) {
    return parseFloat(current) + parseFloat(pervious)
  }

  //#endregion

  //#region Generate IPC

  //generate ipc
  generateIPC() {
    const payload = this.boqIpcCollection.map(item => ({
      boqNo: item.boqno,
      ipcCurrentQty: item.editableFirQty.toString(),
      projectNo: sessionStorage.getItem('projectNumber')
    }));
    this.commonService.addUpdateFirMaterial(Apiendpoint.FIRSubContractIPCGeneration, payload).subscribe((res) => {
      console.log('response from ipsa', res);
      if (res.status === 400) {
        this.toaster.error(res.statusText);
        return;
      }
      if (res) {
        this.getIpcGeneration(true);
        this.toaster.success('IPC generated successfully.')
      }
    })
  }
  //#endregion

  //#region count generation

  getTotalAmount(item: any): number {
    const qty = item.editableFirQty ?? 0;
    return qty * (item.rate ?? 0);
  }

  // Get grand total
  getGrandTotal() {
    return this.boqData.reduce((sum, item) => sum + this.getTotalAmount(item), 0);
  }

  toggleSelectAll() {
    this.boqData.forEach(item => (item.selected = this.selectAll));
  }

  // 🔹 Handle individual checkbox toggle
  checkIfAllSelected() {
    this.selectAll = this.boqData.every(item => item.selected);
  }

  // 🔹 Get only selected rows
  getSelectedItems() {
    return this.boqData.filter(item => item.selected);
  }

  getPreviousTotal() {
    return this.boqData.reduce((sum, item) => sum + (item.ipcPreviousQty * item.rate || 0), 0);
  }

  // 🔹 Get total for Cumulative Amount
  getCumulativeTotal() {
    return this.boqData.reduce((sum, item) => sum + (item.ipcCummulativeQty * item.rate || 0), 0);
  }

  //get total for boq amount
  get boqAmount() {
    return this.boqData.reduce((sum, item) => sum + (item.contractQty * item.rate || 0), 0)
  }

  //validation to restict current qty cannot exceed the eligible qty
  onQtyChange(item: any) {
    if (item.editableFirQty > item.ipaCurrentQty) {
      item.editableFirQty = item.ipaCurrentQty;
    } else if (item.ipaCurrentQty < 0) {
      item.editableFirQty = 0;
    }
  }


  //#endregion

  //#region Report generation

  generateIPCBill() {
    // const doc = new jsPDF('l', 'pt', 'a4'); // landscape
    const doc = new jsPDF({
          orientation: 'l',
          unit: 'pt',
          format: 'a4',
          compress: true   // important
        })
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const generatedDate = new Date().toLocaleDateString();

    const leftLogo = 'assets/images/TDC logo.png';
    const rightLogo = 'assets/images/ZATCA_Logo.png';
    const headerHeight = 60;
    const marginHorizontal = 20;
    const firstPageHeaderHeight = 90; // Space for logos + title

    // Table headers
    const headers: CellInput[][] = [
      [
        { content: 'S.No', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'BOQ Item Details', colSpan: 3, styles: { halign: 'center', valign: 'middle' } },
        { content: 'BOQ - Contract Quantity', colSpan: 3, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Cumulative', colSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Previous upto IPC', colSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Current', colSpan: 2, styles: { halign: 'center', valign: 'middle' } },
      ],
      [
        { content: 'BOQ Item No' },
        { content: 'Description' },
        { content: 'Unit' },
        { content: 'Quantity' },
        { content: 'Rate' },
        { content: 'Amount\n(SAR)' },
        { content: 'Quantity' },
        { content: 'Amount\n(SAR)' },
        { content: 'Quantity' },
        { content: 'Amount\n(SAR)' },
        { content: 'Quantity' },
        { content: 'Amount\n(SAR)' },
      ],
    ];

    const highlightIndex: number[] = [];
    this.boqIpcCollection.forEach((val, index) => {
      if (val.editableFirQty > 0) highlightIndex.push(index);
    });

    // Prepare table data
    // const rawData = this.boqData.map((item, index) => [
    //   item.boqno,
    //   item.boqDescription,
    //   item.unit,
    //   item.contractQty,
    //   item.rate,
    //   item.contractQty * item.rate,
    //   highlightIndex.includes(index) ? parseFloat(item.ipcCummulativeQty) : (parseFloat(item.ipcCummulativeQty) || ''),
    //   highlightIndex.includes(index) ? (parseFloat(item.ipcCummulativeQty) * item.rate) : ((parseFloat(item.ipcCummulativeQty) * item.rate) || ''),
    //   highlightIndex.includes(index) ? parseFloat(item.ipaPreviousQty) : (parseFloat(item.ipaPreviousQty) || ''),
    //   highlightIndex.includes(index) ? (parseFloat(item.ipaPreviousQty) * item.rate) : ((parseFloat(item.ipaPreviousQty) * item.rate) || ''),
    //   highlightIndex.includes(index) ? parseFloat(item.editableFirQty) : (parseFloat(item.editableFirQty) || ''),
    //   highlightIndex.includes(index) ? this.getTotalAmount(item) : (this.getTotalAmount(item) || '')
    // ]);

    const rawData = this.boqIpcCollection.map((item, index) => [
      item.boqno,
      item.boqDescription,
      item.unit,
      this.formatSaudiNumber(item.contractQty),
      this.formatSaudiNumber(item.rate),
      this.formatSaudiNumber(item.boqContractAmount),
      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.cumulativeQty))
        : (parseFloat(item.cumulativeQty) ? this.formatSaudiNumber(parseFloat(item.cumulativeQty)) : ''),
      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.cumulativeAmount))
        : (parseFloat(item.cumulativeAmount) ? this.formatSaudiNumber(parseFloat(item.cumulativeAmount)) : ''),
      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.ipcPreviousQty))
        : (parseFloat(item.ipcPreviousQty) ? this.formatSaudiNumber(parseFloat(item.ipcPreviousQty)) : ''),
      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.previousAmount))
        : (parseFloat(item.previousAmount) ? this.formatSaudiNumber(parseFloat(item.previousAmount)) : ''),
      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.editableFirQty))
        : (parseFloat(item.editableFirQty) ? this.formatSaudiNumber(parseFloat(item.editableFirQty)) : ''),
      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.currentAmount))
        : (parseFloat(item.currentAmount) ? this.formatSaudiNumber(parseFloat(item.currentAmount)) : '')
    ]);


    // Highlight rows where ipaCurrentQty > 0


    const data = rawData.map((row, i) => [i + 1, ...row]);

    // Footer totals
    const sum = (index: number) =>
      rawData.reduce((a, b) => a + (parseFloat(String(b[index]).replace(/,/g, '')) || 0), 0);
    const footer: CellInput[][] = [
      [
        { content: 'Total', colSpan: 6, styles: { halign: 'center', fontStyle: 'bold', fillColor: [230, 230, 230] } },
        { content: sum(5).toLocaleString(), styles: { halign: 'right', fontStyle: 'bold', fillColor: [230, 230, 230] } },
        { content: '', styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },
        { content: sum(7).toLocaleString(), styles: { halign: 'right', fontStyle: 'bold', fillColor: [230, 230, 230] } },
        { content: '', styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },
        { content: sum(9).toLocaleString(), styles: { halign: 'right', fontStyle: 'bold', fillColor: [230, 230, 230] } },
        { content: '', styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },
        { content: sum(11).toLocaleString(), styles: { halign: 'right', fontStyle: 'bold', fillColor: [230, 230, 230] } },
      ]
    ];

    let firstPage = true;

    autoTable(doc, {
      head: headers,
      body: data,
      foot: footer,
      startY: firstPageHeaderHeight,
      theme: 'grid',
      showHead: 'everyPage',  // repeat header on every page
      showFoot: 'lastPage',   // footer only on last page
      styles: {
        font: 'helvetica',
        fontSize: 8.5,               // smaller for cleaner layout
        cellPadding: 3,              // even padding for all cells
        lineWidth: 0.5,              // consistent line thickness
        lineColor: [0, 0, 0],        // black borders
        halign: 'center',
        valign: 'middle',
        textColor: [0, 0, 0],        // black text
        fillColor: [255, 255, 255],  // white background
      },
      headStyles: {
        fillColor: [230, 230, 230],  // light gray header
        textColor: [0, 0, 0],
        lineColor: [0, 0, 0],
        lineWidth: 0.5,
        fontStyle: 'bold',
      },
      bodyStyles: {
        lineColor: [0, 0, 0],
        lineWidth: 0.5,
        fillColor: [255, 255, 255],
      },
      footStyles: {
        fillColor: [240, 240, 240],  // very light gray footer
        textColor: [0, 0, 0],
        lineColor: [0, 0, 0],
        lineWidth: 0.5,
        fontStyle: 'bold',
      },
      columnStyles: {
        2: { cellWidth: 200, halign: 'left' }, // Description column wider
        3: { halign: 'left' },
        4: { halign: 'right' },
        5: { halign: 'right' },
        6: { halign: 'right' },
        7: { halign: 'right' },
        8: { halign: 'right' },
        9: { halign: 'right' },
        10: { halign: 'right' },
        11: { halign: 'right' },
        12: { halign: 'right' },
      },
      margin: { left: marginHorizontal, right: marginHorizontal, top: 10 },

      didParseCell: (dataArg) => {
        if (dataArg.section === 'body' && highlightIndex.includes(dataArg.row.index)) {
          dataArg.cell.styles.fontStyle = 'bold';
        }
      },

      didDrawPage: (dataArg) => {
        const currentPage = dataArg.pageNumber;
        const totalPages = doc.getNumberOfPages();

        // Header with logos & title only on first page
        if (firstPage) {
          doc.addImage(leftLogo, 'PNG', marginHorizontal, 30, 70, 45);
          doc.addImage(rightLogo, 'PNG', pageWidth - marginHorizontal - 70, 30, 70, 45);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(16);
          doc.text(this.currentIPCNumber, pageWidth / 2, 55, { align: 'center' });
          firstPage = false;
        }

        // Footer: pagination & date
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Page ${currentPage} of ${totalPages}`, pageWidth - marginHorizontal, pageHeight - 10, { align: 'right' });
        doc.text(`Generated on: ${generatedDate}`, marginHorizontal, pageHeight - 10);
      }
    });

    // Save PDF
    const ipaName = this.currentIPCNumber;
    const projectName = sessionStorage.getItem('projectName');
    const entireFileName = ipaName + "_" + projectName + "_" + "_" + generatedDate;
    doc.save(entireFileName);
  }

  //#endregion

  generateInvoice() {
    this.router.navigate(['/wcc-invoice'], {
      state: {
        invoiceType: 'SubContractIPC',
        projectName: sessionStorage.getItem('projectName'),
        projectNumber: sessionStorage.getItem('projectNumber'),
        ipaNo: this.currentIPCNumber,
        ipaDate: new Date(),
        boqContractTotal: this.boqTotalAmount,
        boqPerviousTotal: this.previousAmount,
        boqCurrentTotal: this.currentAmount
      }
    });
  }

  formatSaudiNumber(value: number): string {
    if (value == null) return '';
    // Check if value has decimal part
    const hasDecimal = value % 1 !== 0;

    return value.toLocaleString('en-SA', {
      minimumFractionDigits: hasDecimal ? 2 : 0,
      maximumFractionDigits: 2
    });
  }

  //switch current Qty value
  get ipcCurrentQty() {
    return this.isFreezeGenerate ? 'ipaCurrentQty' : 'ipcCurrentQty';
  }







  onSubmit() {
    // this.generateIPCBill()
    // const selectedItems = this.getSelectedItems();
    // if (selectedItems.length === 0) {
    //   console.warn('⚠️ No items selected!');
    //   return;
    // }
    // const payload = selectedItems.map(item => ({
    //   boqNo: item.boqno, // Assuming itemNo represents BOQ number
    //   ipaCurrentQty: item.currentQty.toString(),
    //   projectNo: sessionStorage.getItem('projectNumber')
    // }));
    // this.commonService.addUpdateFirMaterial(Apiendpoint.FIRIPAGeneration, payload).subscribe((res) => {
    //   console.log('response from ipsa', res);

    // })

    // // Add computed fields (optional)
    // const formattedData = selectedItems.map(item => ({
    //   itemNo: item.itemNo,
    //   description: item.description,
    //   unit: item.unit,
    //   rate: item.rate,
    //   boqQty: item.boqQty,
    //   cumulativeQty: item.cumulativeQty,
    //   previousQty: item.previousQty,
    //   currentQty: item.currentQty,
    //   currentAmount: this.getTotalAmount(item)
    // }));

    // console.log('✅ Selected BOQ Items:', formattedData);
  }




  //  getGrandTotal() {
  //   return this.boqData.reduce((sum, item) => sum + this.getTotalAmount(item), 0);
  // }
  restrictToBaseQty(event: any, item: any) {
    const inputValue = parseFloat(event.target.value);
    const max = parseFloat(item.baseIpaCurrentQty) || 0;

    if (isNaN(inputValue) || inputValue < 0) {
      item.editableFirQty = 0;
    }
    else if (inputValue > max) {
      item.editableFirQty = max;
    }
    else {
      item.editableFirQty = inputValue;
    }

    // Sync UI instantly
    event.target.value = item.editableFirQty;
  }

  clearIfZero(item: any) {
    if (parseFloat(item.editableFirQty) === 0) {
      item.editableFirQty = null;
    }
  }

  //end region

  //#region Add Fir qty region

  openFirQtyModel(boqNo: string | number) {
    debugger;
    this.currentBoqNo = boqNo;
    const param: any = { projectNo: this.projectNumber, boqNo: boqNo };
    this.commonService.getAllFirQuantification(Apiendpoint.SubContractIPCBoqQuantificationFir, param).subscribe((res: any) => {
      if (res.body.result.length === 0) {
        this.toaster.error("No FIR records found for this BOQ.")
      }
      if (res.body.result.length) {
        console.log(res);
        this.boqFirList = res.body.result.map((val: any) => {
          val.isChecked = val.ipaDone;
          val.eligibleQty = parseFloat(val.currentQty) + (parseFloat(val.remainingQty) || 0);
          val.isEditableQty = val.ipaDone ? val.currentQty : 0;
          console.log('boqq00,0', this.boqFirList)
          return val;
        }) || [];
        this.isShowDialog = true
        console.log('boqq00,0', this.boqFirList)
      }

    })
    // this.isShowDialog = !this.isShowDialog;
    console.log('boqq00,0', this.boqFirList)
  }

  //select all fir qty for boq ipa
  selectAllFirQty(event: any) {
    this.boqFirList.forEach((val: any, index: any) => {
      this.boqFirList[index].isChecked = event.target.checked;
      // if(!event.target.checked){

      // }
      this.boqFirList[index].isEditableQty = event.target.checked ? val.currentQty : 0
    })
  }

  //select fir qty for boq ipa
  selectFirQty(event: any, index: number) {
    this.boqFirList[index].isChecked = event.target.checked;
    if (event.target.checked) {
      this.boqFirList[index].isEditableQty = this.boqFirList[index].currentQty
    }
    else {
      this.boqFirList[index].isEditableQty = 0
    }
    if (this.isAllFirCheck) {
      this.selectAllFir = false
    }
  }

  // updateEligibleQty() {
  //   // this.isShowDialog = !this.isShowDialog;
  //   let payload: any[] = [];
  //   this.boqFirList.forEach((val: any) => {
  //     payload.push({
  //       "firId": val.firid,
  //       "boqNo": this.currentBoqNo,
  //       "currentQty": val.isChecked ? val.isEditableQty : val.currentQty,
  //       "projectNo": this.projectNumber,
  //       "firInclude": val.isChecked,
  //       "generationType": 'IPA',
  //       'invoiceNumber': this.currentIPCNumber
  //     })
  //   });
  //   this.commonService.updateBoqCurrentQty(Apiendpoint.FIRSubContractPostCurrentQtyforIPC, payload).subscribe((res: any) => {
  //     console.log(res)
  //     this.toaster.success('Quantity updated successfully')
  //     this.isShowDialog = !this.isShowDialog;
  //     this.getIpcGeneration(false)
  //   })
  // }

  //reset current qty
 updateEligibleQty() {

  // Find all checked FIRs without MIR
  const noMirItems = this.boqFirList.filter((val: any) =>
    val.isChecked && !val.isMIRAvailable
  );

  // MIR missing? → Show popup and stop execution
  if (noMirItems.length > 0) {

    this.missingMirFirNos = noMirItems.map(x => x.issuedFIRNo).join(', ');
    this.showMirWarning = true;

    // mark this method as pending
    this.pendingUpdateMethod = 'updateEligibleQty_IPC';

    return; 
  }

  // else proceed immediately
  this.proceedUpdateEligibleQty_IPC();
}
closeMirWarning(userConfirmed: boolean) {
  this.showMirWarning = false;

  if (!userConfirmed) {
    this.pendingUpdateMethod = '';
    return;
  }

  if (this.pendingUpdateMethod === 'updateEligibleQty_IPC') {
    this.proceedUpdateEligibleQty_IPC();
  }

  this.pendingUpdateMethod = '';
}
proceedUpdateEligibleQty_IPC() {
  let payload: any[] = [];

  this.boqFirList.forEach((val: any) => {
    payload.push({
      firId: val.firid,
      boqNo: this.currentBoqNo,
      currentQty: val.isChecked ? val.isEditableQty : val.currentQty,
      projectNo: this.projectNumber,
      firInclude: val.isChecked,
      generationType: 'IPA',
      invoiceNumber: this.currentIPCNumber,

      // 🔥 Add this
      withoutMIR: val.isChecked && !val.isMIRAvailable ? true : false
    });
  });

  this.commonService
    .updateBoqCurrentQty(Apiendpoint.FIRSubContractPostCurrentQtyforIPC, payload)
    .subscribe((res: any) => {

      this.toaster.success('Quantity updated successfully');
      this.isShowDialog = !this.isShowDialog;
      this.getIpcGeneration(false);
    });
}


  resetCurrentQty() {
    let payload: any[] = [];
    this.boqFirList.forEach((val: any) => {
      payload.push({
        "firId": val.firid,
        "boqNo": this.currentBoqNo,
        "currentQty": 0,
        "projectNo": this.projectNumber,
        "firInclude": true,
        "generationType": 'IPA',
        'invoiceNumber': this.currentIPCNumber
      })
    });
    this.commonService.resetCurrentQty(Apiendpoint.SubContractResetCurrentQty, payload).subscribe((res: any) => {
      console.log(res);
      this.openFirQtyModel(this.currentBoqNo);
      this.getIpcGeneration(false)

      setTimeout(() => {
        this.boqFirList.forEach((val: any, index: any) => {
          this.boqFirList[index].isChecked = true
          this.boqFirList[index].isEditableQty = true ? val.currentQty : 0
        })
      }, 0)
    })
  }

  cancelDialog() {
    this.isShowDialog = !this.isShowDialog;
  }


  //get boq fir cummulative qty
  get firCummulativeQty() {
    return this.boqFirList.reduce((acc: any, curr: any) => acc += curr.isEditableQty, 0)
  }

  get isAllFirCheck() {
    return !this.boqFirList.some((val: any) => val.isChecked);
  }

  //#region Cummulative counts

  // Total BOQ Cumulative Amount (Contract Qty × Rate)
  get boqTotalAmount() {
    return this.boqIpcCollection.reduce((acc: number, curr: any) => {
      return acc + (parseFloat(curr.boqContractAmount) || 0);
    }, 0);
  }

  // Total Cumulative Amount
  get cummulativeAmount() {
    return this.boqIpcCollection.reduce((acc: number, curr: any) => {
      return acc + (parseFloat(curr.cumulativeAmount) || 0);
    }, 0);
  }

  // Total Previous Amount (Previous Qty × Rate)
  get previousAmount() {
    return this.boqIpcCollection.reduce((acc: number, curr: any) => {
      return acc + (parseFloat(curr.previousAmount) || 0);
    }, 0);
  }

  // Total Current Amount (Editable FIR Qty × Rate)
  get currentAmount() {
    return this.boqIpcCollection.reduce((acc: number, curr: any) => {
      return acc + (parseFloat(curr.currentAmount) || 0);
    }, 0);
  }
  restrictQty(event: any, item: any) {
    const inputValue = parseFloat(event.target.value);
    const max = parseFloat(item.eligibleQty) || 0;
    if (isNaN(inputValue) || inputValue < 0) {
      item.isEditableQty = 0;
    }
    else if (inputValue > max) {
      item.isEditableQty = max;
    }
    else {
      item.isEditableQty = inputValue;
    }
    event.target.value = item.isEditableQty;
  }
  get isFirUpdated() {
    return this.boqFirList.some((item: any) => item.isUpdated === true);
  }



}
