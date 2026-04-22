import { Component } from '@angular/core';
import { CommonService } from '../services/common.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Apiendpoint } from '../api/apiendpoint';
import jsPDF from 'jspdf';
import autoTable, { CellInput } from 'jspdf-autotable';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';

@Component({
  selector: 'app-wcc',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './wcc.component.html',
  styleUrl: './wcc.component.scss'
})
export class WccComponent {
  vendorTypes: any[] = []; // Example types
  selectedVendorType: any = '';
  selectAll = false;
  ipaGeneratedDate: any;
  selectAllFir: boolean = true;
  vendorValue: any;
  headerGroups = [
    { title: 'BOQ Item Details', colspan: 5 },
    { title: 'BOQ - Contract Quantity', colspan: 3 },
    { title: 'Cumulative', colspan: 2 },
    { title: 'Previous', colspan: 2 },
    { title: 'Current', colspan: 3 },
    // { title: 'Eligibile Qty', colspan: 0 },
    // { title: 'Remaining', colspan: 0 }
  ];

  // Dynamic subheaders
  headers = [
    '', 'BOQ Item No', 'Description', 'Unit', 'Rate',
    'Quantity', 'Rate', 'Amount',
    'Quantity', 'Amount',
    'Quantity', 'Amount',
    'Eligibile Qty', 'Quantity', 'Amount'
  ];
  boqIpaCollection: any[] = [];
  isShowDialog: boolean = false;
  boqFirList: any[] = [];
  projectNumber: string | null = null;

  // Sample dynamic data
  boqData: any[] = [];
  isFreezeGenerate: boolean = true;
  currentIPANumber: string = '';
  previousBOQData: any[] = [];
  flowStatus: number | any = 1;
  currentBoqNo: number | string = 0;
  showMirWarning: boolean = false;
  missingMirFirNos: string = '';
  pendingUpdateMethod: string = ''; // to know which update method called
  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50;


  constructor(
    private commonService: CommonService,
    private toaster: ToastrService,
    private router: Router

  ) {
    this.projectNumber = sessionStorage.getItem('projectNumber');
  }
  ngOnInit() {
    // this.getIpaInformation(false);
    this.getVendor();
    // this.getIpaInformation(false)
  }
  // Computed total for current amount
  // getTotalAmount(item: any) {
  //   return item.firCumulativeQty * item.rate;
  // }
  getTotalAmount(item: any): number {
    const qty = item.editableFirQty ?? 0;
    return qty * (item.rate ?? 0);
  }
  onVendorTypeChange(val: any): void {
    debugger;
    this.vendorValue = val.vendorId;
    console.log('eee', val, this.selectedVendorType);
    if (this.selectedVendorType) {
      this.getIpaInformation(false);
    }
  }

  getVendor() {
    const id = sessionStorage.getItem('projectNumber');
    const params = { projectId: id }
    this.commonService.getAllSiteEngineers(params, Apiendpoint.GetSubContractVendorsDropDown).subscribe(res => {
      this.vendorTypes = res.body;
    })
  }

  selectAllFirQty(event: any) {
    this.boqFirList.forEach((val: any, index: any) => {
      this.boqFirList[index].isChecked = event.target.checked;
      // if(!event.target.checked){

      // }
      this.boqFirList[index].isEditableQty = event.target.checked ? val.currentQty : 0
    })
  }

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
  get isAllFirCheck() {
    return !this.boqFirList.some((val: any) => val.isChecked);
  }

  // Total Cumulative Amount
  get cummulativeAmount() {
    return this.boqIpaCollection.reduce((acc: number, curr: any) => {
      return acc + (parseFloat(curr.cumulativeAmount) || 0);
    }, 0);
  }

  // Total Previous Amount (Previous Qty × Rate)
  get previousAmount() {
    return this.boqIpaCollection.reduce((acc: number, curr: any) => {
      return acc + (parseFloat(curr.previousAmount) || 0);
    }, 0);
  }

  // Total Current Amount (Editable FIR Qty × Rate)
  get currentAmount() {
    return this.boqIpaCollection.reduce((acc: number, curr: any) => {
      return acc + (parseFloat(curr.currentAmount) || 0);
    }, 0);
  }


  // Get grand total
  getGrandTotal() {
    return this.boqData.reduce((sum, item) => sum + this.getTotalAmount(item), 0);
  }
  // updateEligibleQty() {
  //   // this.isShowDialog = !this.isShowDialog;
  //   let payload: any[] = [];
  //   this.boqFirList.forEach((val: any) => {
  //     payload.push({
  //       "firId": val.firid,
  //       'boqNo': this.currentBoqNo,
  //       "currentQty": val.isChecked ? val.isEditableQty : val.currentQty,
  //       "projectNo": this.projectNumber,
  //       "firInclude": val.isChecked,
  //       "generationType": 'IPA',
  //       'invoiceNumber': this.currentIPANumber
  //     })
  //   });
  //   this.commonService.updateBoqCurrentQty(Apiendpoint.FIRSubContractPostCurrentQty, payload).subscribe((res: any) => {
  //     console.log(res)
  //     if (!res.isSuccess) {
  //       this.toaster.error(res.statusText);
  //       return;
  //     }
  //     this.toaster.success(res.statusText)
  //     this.isShowDialog = !this.isShowDialog;
  //     this.getIpaInformation(false)
  //   })
  // }
  updateEligibleQty() {
    debugger;

    // Find checked FIRs without MIR
    const noMirItems = this.boqFirList.filter((val: any) =>
      val.isChecked && !val.isMIRAvailable
    );

    if (noMirItems.length > 0) {

      this.missingMirFirNos = noMirItems.map(x => x.issuedFIRNo).join(', ');
      this.showMirWarning = true;
      this.pendingUpdateMethod = 'updateEligibleQty_SubContract';

      return; // wait for user Yes/No
    }

    this.proceedUpdateEligibleQty_SubContract();
  }
  closeMirWarning(userConfirmed: boolean) {
    this.showMirWarning = false;

    if (!userConfirmed) {
      this.pendingUpdateMethod = '';
      return;  // user clicked NO → do nothing
    }

    // User clicked YES → call the appropriate method
    if (this.pendingUpdateMethod === 'updateEligibleQty_SubContract') {
      this.proceedUpdateEligibleQty_SubContract();
    }

    this.pendingUpdateMethod = '';
  }
  proceedUpdateEligibleQty_SubContract() {
    let payload: any[] = [];

    this.boqFirList.forEach((val: any) => {
      payload.push({
        firId: val.firid,
        boqNo: this.currentBoqNo,
        currentQty: val.isChecked ? val.isEditableQty : val.currentQty,
        projectNo: this.projectNumber,
        firInclude: val.isChecked,
        generationType: 'IPA',
        invoiceNumber: this.currentIPANumber,

        // Add withoutMIR value
        withoutMIR: val.isChecked && !val.isMIRAvailable ? true : false
      });
    });

    this.commonService
      .updateBoqCurrentQty(Apiendpoint.FIRSubContractPostCurrentQty, payload)
      .subscribe((res: any) => {

        if (!res.isSuccess) {
          this.toaster.error(res.statusText);
          return;
        }

        this.toaster.success(res.statusText);
        this.isShowDialog = !this.isShowDialog;
        this.getIpaInformation(false);
      });
  }


  getIpaInformation(isGeneratePdf: boolean) {
    debugger;
    console.log('seel', this.selectedVendorType)
    this.ipaGeneratedDate = null
    this.commonService
      .getAllIpaGenerationwithvendor(Apiendpoint.FIRGetBOQQuantifyQtyforIPAGenerationsforSubContract, this.projectNumber, this.vendorValue ? this.vendorValue : '')
      .subscribe((res: any) => {
        if (!res) return;
        this.ipaGeneratedDate = res.body.lastIPADate
        this.currentIPANumber = res.body.lastIPANumber;
        this.flowStatus = res.body.flowSeries;
        this.boqData = res.body.boqDetails;

        this.boqIpaCollection = (res.body.boqDetails || []).map((item: any) => {
          const contractQty = parseFloat(item.contractQty) || 0;
          const ipaPreviousQty = parseFloat(item.ipaPreviousQty) || 0;
          const ipaCurrentQty = parseFloat(item.ipaCurrentQty) || 0;
          const currentQty = parseFloat(item.currentQty) || 0;
          const rate = parseFloat(item.rate) || 0;

          // Editable FIR quantity = current IPA qty + current qty
          const editableFirQty = currentQty || 0;

          return {
            ...item,
            selected: false,
            contractQty,
            editableFirQty,

            // Getters — auto-update when editableFirQty changes
            get cumulativeQty() {
              return this.editableFirQty + ipaPreviousQty;
            },
            get cumulativeAmount() {
              return ((this.editableFirQty || 0) + (ipaPreviousQty || 0)) * rate;
            },
            get boqContractAmount() {
              return (contractQty || 0) * rate;
            },
            get previousAmount() {
              return (ipaPreviousQty || 0) * rate;
            },
            get currentAmount() {
              return parseFloat(this.editableFirQty || 0) * rate;
            },
          };
        });

        if (isGeneratePdf) {
          this.generateIPABill();
        }
      });
  }

  //reset current qty
  resetCurrentQty() {
    let payload: any[] = [];
    this.boqFirList.forEach((val: any) => {
      payload.push({
        "firId": val.firid,
        'boqNo': this.currentBoqNo,
        "currentQty": 0,
        "projectNo": this.projectNumber,
        "firInclude": false,
        "generationType": 'IPA',
        'invoiceNumber': this.currentIPANumber
      })
    });
    this.commonService.resetCurrentQty(Apiendpoint.SubContractResetCurrentQty, payload).subscribe((res: any) => {
      console.log(res);
      this.openFirQtyModel(this.currentBoqNo);
      this.getIpaInformation(false)
      setTimeout(() => {
        this.boqFirList.forEach((val: any, index: any) => {
          this.boqFirList[index].isChecked = true
          this.boqFirList[index].isEditableQty = true ? val.currentQty : 0
        })
      }, 0)
    })
  }
  openFirQtyModel(boqNo: string | number) {

    this.currentBoqNo = boqNo;
    const param: any = { projectNo: this.projectNumber, boqNo: boqNo };
    this.commonService.getAllFirQuantification(Apiendpoint.SubContractBoqQuantificationFir, param).subscribe((res: any) => {
      if (res.body.result.length === 0) {
        this.toaster.error("No FIR records found for this BOQ.")
      }
      if (res.body.result.length) {
        console.log(res);
        this.boqFirList = res.body.result.map((val: any) => {
          val.isChecked = val.ipaDone;
          val.eligibleQty = parseFloat(val.currentQty) + (parseFloat(val.remainingQty) || 0);
          val.isEditableQty = val.ipaDone ? (val.currentQty || val.remainingQty) : 0;
          return val;
        }) || [];
        this.isShowDialog = true
        console.log('boqqqq', this.boqFirList);

      }

    })
    // this.isShowDialog = !this.isShowDialog;
  }

  cancelDialog() {
    this.isShowDialog = !this.isShowDialog;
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
  //IPA generation
  generateIPA() {
    const payload = this.boqIpaCollection.map(item => ({
      boqNo: item.boqno, // Assuming itemNo represents BOQ number
      manualEntry: item.selected,
      ipaCurrentQty: item.editableFirQty.toString(),
      projectNo: sessionStorage.getItem('projectNumber'),
      vendorId: this.selectedVendorType
    }));
    this.commonService.addUpdateFirMaterial(Apiendpoint.FIRSubContractIPAGeneration, payload).subscribe((res) => {
      console.log('response from ipsa', res);
      if (res.status === 400 || !res.isSuccess) {
        this.toaster.error(res.statusText);
        return;
      }
      if (res) {
        this.getIpaInformation(true);
        this.toaster.success('IPA generated successfully.')
      }
    })
  }
  onSubmit() {
    const selectedItems = this.getSelectedItems();
    // if (selectedItems.length === 0) {
    //   console.warn('⚠️ No items selected!');
    //   return;
    // }
    // this.generateIPABill()
    // this.previousBOQData = this.boqData.map((item, index) => [
    //   item.boqno,
    //   item.boqDescription,
    //   item.unit,
    //   item.contractQty,
    //   item.rate,
    //   item.contractQty * item.rate,
    //   parseFloat(item.ipaCummulativeQty) || '',
    //   (parseFloat(item.ipaCummulativeQty) * item.rate) || '',
    //   parseFloat(item.ipaPreviousQty) || '',
    //   (parseFloat(item.ipaPreviousQty) * item.rate) || '',
    //   parseFloat(item.editableFirQty) || '',
    //   this.getTotalAmount(item) || ''
    // ])

    const payload = this.boqData.map(item => ({
      boqNo: item.boqno, // Assuming itemNo represents BOQ number
      ipaCurrentQty: item.editableFirQty.toString(),
      projectNo: sessionStorage.getItem('projectNumber')
    }));
    this.commonService.addUpdateFirMaterial(Apiendpoint.FIRSubContractIPAGeneration, payload).subscribe((res) => {
      console.log('response from ipsa', res);
      if (res.status === 400) {
        this.toaster.error(res.statusText);
        return;
      }
      if (res) {
        this.getIpaInformation(true);
        this.toaster.success('IPA generated successfully.')
        // this.generateIPABill()
      }
    })

    // Add computed fields (optional)
    const formattedData = selectedItems.map(item => ({
      itemNo: item.itemNo,
      description: item.description,
      unit: item.unit,
      rate: item.rate,
      boqQty: item.boqQty,
      cumulativeQty: item.cumulativeQty,
      previousQty: item.previousQty,
      currentQty: item.currentQty,
      currentAmount: this.getTotalAmount(item)
    }));

    console.log('✅ Selected BOQ Items:', formattedData);
  }
  getPreviousTotal() {
    return this.boqData.reduce((sum, item) => sum + (item.ipaPreviousQty * item.rate || 0), 0);
  }

  get boqTotalAmount() {
    return this.boqIpaCollection.reduce((acc: number, curr: any) => {
      return acc + (parseFloat(curr.boqContractAmount) || 0);
    }, 0);
  }

  // 🔹 Get total for Cumulative Amount
  getCumulativeTotal() {
    return this.boqData.reduce((sum, item) => sum + (item.ipaCummulativeQty * item.rate || 0), 0);
  }

  //get total for boq amount
  get boqAmount() {
    return this.boqData.reduce((sum, item) => sum + (item.contractQty * item.rate || 0), 0)
  }

  getFirCummulative(current: any, pervious: any) {
    return parseFloat(current) + parseFloat(pervious)
  }

  //validation to restict current qty cannot exceed the eligible qty
  clearIfZero(item: any) {
    if (parseFloat(item.isEditableQty) === 0) {
      item.isEditableQty = null;
    }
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

  //  downloadPDF() {
  //   const doc = new jsPDF('l', 'pt', 'a4'); // landscape
  //   const pageWidth = doc.internal.pageSize.getWidth();
  //   const pageHeight = doc.internal.pageSize.getHeight();
  //   const generatedDate = new Date().toLocaleDateString();

  //   doc.setFont('helvetica', 'normal');

  //   const leftLogo = 'assets/images/TDC logo.png';
  //   const rightLogo = 'assets/images/ZATCA_Logo.png';
  //   const headerHeight = 60;
  //   const marginHorizontal = 20;

  //   // Logos and IPA title (first page only)
  //   doc.addImage(leftLogo, 'PNG', marginHorizontal, 30, 60, 40);
  //   doc.addImage(rightLogo, 'PNG', pageWidth - marginHorizontal - 60, 30, 60, 40);
  //   doc.setFont('helvetica', 'bold');
  //   doc.setFontSize(16);
  //   doc.text('IPA', pageWidth / 2, 55, { align: 'center' });

  //   // Table headers
  //   const headers: CellInput[][] = [
  //     [
  //       { content: 'S.No', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
  //       { content: 'BOQ Item Details', colSpan: 3, styles: { halign: 'center', valign: 'middle' } },
  //       { content: 'BOQ - Contract Quantity', colSpan: 3, styles: { halign: 'center', valign: 'middle' } },
  //       { content: 'Cumulative', colSpan: 2, styles: { halign: 'center', valign: 'middle' } },
  //       { content: 'Previous upto IPC', colSpan: 2, styles: { halign: 'center', valign: 'middle' } },
  //       { content: 'Current', colSpan: 2, styles: { halign: 'center', valign: 'middle' } },
  //     ],
  //     [
  //       { content: 'BOQ Item No' },
  //       { content: 'Description' },
  //       { content: 'Unit' },
  //       { content: 'Quantity' },
  //       { content: 'Rate' },
  //       { content: 'Amount\n(SAR)' },
  //       { content: 'Quantity' },
  //       { content: 'Amount\n(SAR)' },
  //       { content: 'Quantity' },
  //       { content: 'Amount\n(SAR)' },
  //       { content: 'Quantity' },
  //       { content: 'Amount\n(SAR)' },
  //     ],
  //   ];

  //   let rawData: any = this.boqData.map(item => [
  //     item.boqno,
  //     item.boqDescription,
  //     item.unit,
  //     item.contractQty,
  //     item.rate,
  //     item.contractQty * item.rate,
  //     item.ipaCummulativeQty,
  //     item.ipaCummulativeQty * item.rate,
  //     item.ipaPreviousQty,
  //     item.ipaPreviousQty * item.rate,
  //     item.firCumulativeQty,
  //     this.getTotalAmount(item)
  //   ]);

  //   let highlightIndex: number[] = [];
  //   this.boqData.forEach((val, index) => {
  //     if (val.firCumulativeQty > 0) highlightIndex.push(index);
  //   });

  //   const data = rawData.map((row: any, i: any) => [i + 1, ...row]);

  //   const sum = (index: number) => rawData.reduce((a: any, b: any) => a + (Number(b[index]) || 0), 0);

  //   const footer: CellInput[][] = [
  //     [
  //       { content: 'Total', colSpan: 7, styles: { halign: 'center', fontStyle: 'bold', fillColor: [230, 230, 230] } },
  //       { content: '', styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },
  //       { content: sum(7).toLocaleString(), styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },
  //       { content: '', styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },
  //       { content: sum(9).toLocaleString(), styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },
  //       { content: '', styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },
  //       { content: sum(11).toLocaleString(), styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },
  //     ]
  //   ];

  //   autoTable(doc, {
  //     head: headers,
  //     body: data,
  //     foot: footer,
  //     startY: headerHeight + 30,
  //     theme: 'grid',
  //     showHead: 'firstPage', // header only on first page
  //     showFoot: 'lastPage',  // footer only on last page
  //     styles: {
  //       font: 'helvetica',
  //       fontSize: 9,
  //       cellPadding: 4,
  //       lineWidth: 0.3,
  //       lineColor: 0,
  //       halign: 'center',
  //       valign: 'middle',
  //       textColor: 0,
  //       fillColor: 255
  //     },
  //     headStyles: { fillColor: [220,220,220], fontStyle: 'bold' },
  //     footStyles: { fillColor: [240,240,240], fontStyle: 'bold' },
  //     columnStyles: { 2: { cellWidth: 200 } },
  //     margin: { left: marginHorizontal, right: marginHorizontal, top: 10 },

  //     didParseCell: (dataArg) => {
  //       if (dataArg.section === 'body' && highlightIndex.includes(dataArg.row.index)) {
  //         dataArg.cell.styles.fillColor = [255, 243, 205]; // highlight
  //       }
  //     },

  //     didDrawPage: (dataArg) => {
  //       const currentPage = dataArg.pageNumber;
  //       const totalPages = (doc.internal as any).pages.length;

  //       // Page footer (page number & date)
  //       doc.setFontSize(10);
  //       doc.setFont('helvetica', 'normal');
  //       doc.text(`Page ${currentPage} of ${totalPages}`, pageWidth - marginHorizontal, pageHeight - 10, { align: 'right' });
  //       doc.text(`Generated on: ${generatedDate}`, marginHorizontal, pageHeight - 10);
  //     }
  //   });

  //   const ipaName = 'IPA';
  //   const projectName = sessionStorage.getItem('projectName');
  //   const entireFileName = ipaName + "_" + projectName + "_" + "_" + generatedDate;
  //   doc.save(entireFileName);
  // }

  generateIPABill() {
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
    // const rightLogo = 'assets/images/ZATCA_Logo.png';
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
    this.boqIpaCollection.forEach((val, index) => {
      if (val.editableFirQty > 0) highlightIndex.push(index);
    });

    const rawData = this.boqIpaCollection.map((item, index) => [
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
        ? this.formatSaudiNumber(parseFloat(item.ipaPreviousQty))
        : (parseFloat(item.ipaPreviousQty) ? this.formatSaudiNumber(parseFloat(item.ipaPreviousQty)) : ''),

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


    // Highlight rows where firCumulativeQty > 0


    const data = rawData.map((row, i) => [i + 1, ...row]);

    // Footer totals
    const sum = (index: number) =>
      rawData.reduce((a, b) => a + (parseFloat(String(b[index]).replace(/,/g, '')) || 0), 0);;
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
      showHead: 'everyPage',
      showFoot: 'lastPage',
      styles: {
        font: 'helvetica',
        fontSize: 9,
        cellPadding: 4,
        lineWidth: 0.1,          // uniform line thickness
        lineColor: [0, 0, 0],    // solid black borders
        halign: 'center',
        valign: 'middle',
        textColor: [0, 0, 0],    // black text
        fillColor: [255, 255, 255], // white background (for black/white theme)
      },
      headStyles: {
        fillColor: [230, 230, 230], // light gray header background
        textColor: [0, 0, 0],
        lineColor: [0, 0, 0],
        lineWidth: 0.1,
        fontStyle: 'bold'
      },
      bodyStyles: {
        lineColor: [0, 0, 0],
        lineWidth: 0.1
      },
      footStyles: {
        fillColor: [240, 240, 240],
        textColor: [0, 0, 0],
        lineColor: [0, 0, 0],
        lineWidth: 0.1,
        fontStyle: 'bold'
      },
      columnStyles: {
        2: { cellWidth: 200, halign: 'left' },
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

        if (firstPage) {
          doc.addImage(leftLogo, 'PNG', marginHorizontal, 30, 70, 45);
          // doc.addImage(rightLogo, 'PNG', pageWidth - marginHorizontal - 70, 30, 70, 45);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(16);
          doc.text(this.ipaToWcc, pageWidth / 2, 55, { align: 'center' });
          firstPage = false;
        }

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Page ${currentPage} of ${totalPages}`, pageWidth - marginHorizontal, pageHeight - 10, { align: 'right' });
        doc.text(`Generated on: ${generatedDate}`, marginHorizontal, pageHeight - 10);
      }
    });


    // Save PDF
    const ipaName = this.ipaToWcc;
    const projectName = sessionStorage.getItem('projectName');
    const entireFileName = ipaName + "_" + projectName + "_" + "_" + generatedDate;
    doc.save(entireFileName);
  }


  generateInvoice() {
    console.log('cond', this.currentAmount)
    this.router.navigate(['/wcc-invoice'], {
      state: {
        invoiceType: 'SubContractIPA',
        projectName: sessionStorage.getItem('projectName'),
        projectNumber: sessionStorage.getItem('projectNumber'),
        ipaNo: this.currentIPANumber,
        ipaDate: this.ipaGeneratedDate,
        boqContractTotal: this.boqTotalAmount,
        boqPerviousTotal: this.previousAmount,
        boqCurrentTotal: this.currentAmount,
        vendorId: this.selectedVendorType,
        clientName : this.vendorTypes.find((val : any) => val.vendorId === this.selectedVendorType)?.vendorDescription,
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
  get isFirUpdated() {
    return this.boqFirList.some((item: any) => item.isUpdated === true);
  }
  //get boq fir cummulative qty
  get firCummulativeQty() {
    return this.boqFirList.reduce((acc: any, curr: any) => acc += curr.isEditableQty, 0)
  }

  selectNonQty(event: any, index: number) {
    this.boqIpaCollection[index].selected = event.target.checked;
    console.log(this.boqIpaCollection)
  }

  trackByFn(index: number, item: any): any {
    return item.boqno;  // or any unique value
  }

  get ipaToWcc(): string {
    return this.currentIPANumber?.replace(/^ipa/i, 'WCC');
  }

  get isHideBtn() {
    return this.boqIpaCollection.every((val: any) => val.firCumulativeQty == 0 && val.editableFirQty == 0)
  }
}
