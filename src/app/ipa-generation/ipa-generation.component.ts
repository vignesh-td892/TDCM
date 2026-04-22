import { Component, OnInit } from '@angular/core';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonModule, NgFor, NgIf, NgStyle } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import jsPDF from 'jspdf';
import autoTable, { CellInput } from 'jspdf-autotable';
import { Router } from '@angular/router';

@Component({
  selector: 'app-ipa-generation',
  standalone: true,
  imports: [NgIf, NgFor, NgStyle, FormsModule, CommonModule],
  templateUrl: './ipa-generation.component.html',
  styleUrl: './ipa-generation.component.scss'
})
export class IpaGenerationComponent implements OnInit {

  currentIPANumber: string = '';
  flowStatus: number | any = 1;
  projectNumber: string | null = null;
  boqIpaCollection: any[] = [];
  headerGroups = [
    { title: 'BOQ Item Details', colspan: 5 },
    { title: 'BOQ - Contract Quantity', colspan: 3 },
    { title: 'Cumulative', colspan: 3 },
    { title: 'Previous upto IPC', colspan: 3 },
    { title: 'Current', colspan: 4 },
    // { title: 'Remaining', colspan: 0 }
  ];

  // Dynamic subheaders
  subHeaders = [
    '', 'BOQ Item No', 'Description', 'Unit', 'Rate',
    'Quantity', 'Rate', 'Amount',
    'Quantity', 'Amount', '%',
    'Quantity', 'Amount', '%',
    'Eligibile Qty', 'Quantity', 'Amount', '%'
  ];
  isShowDialog: boolean = false;
  boqFirList: any[] = [];
  selectAllFir: boolean = true;
  currentBoqNo: number | string = 0;
  ipaGeneratedDate: any;
  showMirWarning: boolean = false;
  missingMirFirNos: string = '';
  pendingUpdate: boolean = false;
  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 30;


  constructor(private commonService: CommonService, private toaster: ToastrService, private router: Router) {
    this.projectNumber = sessionStorage.getItem('projectNumber')
  }

  ngOnInit(): void {
    this.getIpaInformation(false)
  }


  //#region IPA & IPA Invoice Generation

  //get all ipa generation data
  getIpaInformation(isGeneratePdf: boolean) {
    this.ipaGeneratedDate = null
    this.commonService
      .getAllIpaGeneration(Apiendpoint.GetBOQQuantifyQtyforIPAGenerations, this.projectNumber)
      .subscribe((res: any) => {
        if (!res) return;
        this.ipaGeneratedDate = res.body.lastIPADate
        this.currentIPANumber = res.body.lastIPANumber;
        this.flowStatus = res.body.flowSeries;

        this.boqIpaCollection = (res.body.boqDetails || []).map((item: any) => {
          const contractQty = parseFloat(item.contractQty) || 0;
          const ipaPreviousQty = parseFloat(item.ipaPreviousQty) || 0;
          const ipaCurrentQty = parseFloat(item.ipaCurrentQty) || 0;
          const currentQty = parseFloat(item.currentQty) || 0;
          const rate = parseFloat(item.rate) || 0;

          // Editable FIR quantity = current IPA qty + current qty
          const editableFirQty = currentQty || 0;

          const truncatePercent = (value: number): string => {
            if (!value) return '0';

            const truncated = Math.trunc(value * 100) / 100;

            return truncated % 1 === 0
              ? truncated.toString()
              : truncated.toFixed(2);
          };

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
            get cumulativePercent() {
              if (!contractQty) return '0';
              const value = (this.cumulativeQty / contractQty) * 100;
              return truncatePercent(value);
            },
            get boqContractAmount() {
              return (contractQty || 0) * rate;
            },
            get previousAmount() {
              return (ipaPreviousQty || 0) * rate;
            },
            get previousPercentage() {
              if (!contractQty || !ipaPreviousQty) return '0';
              const value = (ipaPreviousQty / contractQty) * 100;
              return truncatePercent(value);
            },
            get currentAmount() {
              return parseFloat(this.editableFirQty || 0) * rate;
            },
            get currentPercentage() {
              if (!contractQty || !this.editableFirQty) return '0';
              const value = (this.editableFirQty / contractQty) * 100;
              return truncatePercent(value);
            }

          };
        });

        if (isGeneratePdf) {
          this.generateIPABill();
        }
      });
  }


  //IPA generation
  generateIPA() {
    const payload = this.boqIpaCollection.map(item => ({
      boqNo: item.boqno, // Assuming itemNo represents BOQ number
      manualEntry: item.selected,
      ipaCurrentQty: item.editableFirQty.toString(),
      projectNo: sessionStorage.getItem('projectNumber')
    }));
    this.commonService.addUpdateFirMaterial(Apiendpoint.FIRIPAGeneration, payload).subscribe((res) => {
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

  //invoice generation
  generateInvoice() {
    this.router.navigate(['/ipa-summary'], {
      state: {
        invoiceType: 'IPA',
        projectName: sessionStorage.getItem('projectName'),
        projectNumber: sessionStorage.getItem('projectNumber'),
        ipaNo: this.currentIPANumber,
        ipaDate: this.ipaGeneratedDate,
        boqContractTotal: this.boqTotalAmount,
        boqPerviousTotal: this.previousAmount,
        boqCurrentTotal: this.currentAmount
      }
    });
  }

  //#endregion

  //#region Cummulative counts

  // Total BOQ Cumulative Amount (Contract Qty × Rate)
  get boqTotalAmount() {
    return this.boqIpaCollection.reduce((acc: number, curr: any) => {
      return acc + (parseFloat(curr.boqContractAmount) || 0);
    }, 0);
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

  //#endregion

  //#region Download IPA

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
        { content: 'Cumulative', colSpan: 3, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Previous upto IPC', colSpan: 3, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Current', colSpan: 3, styles: { halign: 'center', valign: 'middle' } },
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
        { content: '%' },
        { content: 'Quantity' },
        { content: 'Amount\n(SAR)' },
        { content: '%' },
        { content: 'Quantity' },
        { content: 'Amount\n(SAR)' },
        { content: '%' }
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

      highlightIndex.includes(index) ? item.cumulativePercent : '',

      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.ipaPreviousQty))
        : (parseFloat(item.ipaPreviousQty) ? this.formatSaudiNumber(parseFloat(item.ipaPreviousQty)) : ''),

      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.previousAmount))
        : (parseFloat(item.previousAmount) ? this.formatSaudiNumber(parseFloat(item.previousAmount)) : ''),

      highlightIndex.includes(index) ? item.previousPercentage : '',

      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.editableFirQty))
        : (parseFloat(item.editableFirQty) ? this.formatSaudiNumber(parseFloat(item.editableFirQty)) : ''),

      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.currentAmount))
        : (parseFloat(item.currentAmount) ? this.formatSaudiNumber(parseFloat(item.currentAmount)) : ''),

      highlightIndex.includes(index) ? item.currentPercentage : '',
    ]);


    // Highlight rows where firCumulativeQty > 0


    const data = rawData.map((row, i) => [i + 1, ...row]);

    // Footer totals
    const sum = (index: number): number =>
  rawData.reduce(
    (total, row) =>
      total + (parseFloat(String(row[index]).replace(/,/g, '')) || 0),
    0
  );

const footer: CellInput[][] = [
  [
    {
      content: 'Total',
      colSpan: 6,
      styles: { halign: 'center', fontStyle: 'bold', fillColor: [230, 230, 230] }
    },

    // Contract Amount
    {
      content: sum(5).toLocaleString(),
      styles: { halign: 'right', fontStyle: 'bold', fillColor: [230, 230, 230] }
    },

    // Cumulative Qty
    { content: '', styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },

    // Cumulative Amount
    {
      content: sum(7).toLocaleString(),
      styles: { halign: 'right', fontStyle: 'bold', fillColor: [230, 230, 230] }
    },

    // Cumulative %
    { content: '', styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },

    // Previous Qty
    { content: '', styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },

    // Previous Amount
    {
      content: sum(10).toLocaleString(),
      styles: { halign: 'right', fontStyle: 'bold', fillColor: [230, 230, 230] }
    },

    // Previous %
    { content: '', styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },

    // Current Qty
    { content: '', styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },

    // ✅ Current Amount
    {
      content: sum(13).toLocaleString(),
      styles: { halign: 'right', fontStyle: 'bold', fillColor: [230, 230, 230] }
    },

    // Current %
    { content: '', styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } }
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
          doc.addImage(rightLogo, 'PNG', pageWidth - marginHorizontal - 70, 30, 70, 45);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(16);
          doc.text(this.currentIPANumber, pageWidth / 2, 55, { align: 'center' });
          firstPage = false;
        }

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Page ${currentPage} of ${totalPages}`, pageWidth - marginHorizontal, pageHeight - 10, { align: 'right' });
        doc.text(`Generated on: ${generatedDate}`, marginHorizontal, pageHeight - 10);
      }
    });


    // Save PDF
    const ipaName = this.currentIPANumber;
    const projectName = sessionStorage.getItem('projectName');
    const entireFileName = ipaName + "_" + projectName + "_" + "_" + generatedDate;
    doc.save(entireFileName);
  }


  //#endregion


  //#region Validation and formatter


  // formatSaudiNumber(value: number): string {
  //   if (value == null) return '';
  //   // Check if value has decimal part
  //   const hasDecimal = value % 1 !== 0;

  //   return value.toLocaleString('en-SA', {
  //     minimumFractionDigits: hasDecimal ? 2 : 0,
  //     maximumFractionDigits: 2
  //   });
  // }
  formatSaudiNumber(value: number): string {
    if (value == null) return '';

    // Convert the number to a string to keep all digits
    let valueString = value.toString();

    // If the number has a decimal point, ensure it has at least 2 digits after the decimal point
    if (valueString.includes('.')) {
      let [integerPart, decimalPart] = valueString.split('.');
      if (decimalPart.length < 2) {
        decimalPart = decimalPart.padEnd(2, '0'); // Pad to ensure at least 2 decimal places
      }
      valueString = `${integerPart}.${decimalPart}`;
    }

    // Format with Saudi locale
    return valueString.replace(/\B(?=(\d{3})+(?!\d))/g, ','); // Add commas for thousand separators
  }


  //#endregion


  //#region Add Fir qty region

  openFirQtyModel(boqNo: string | number) {

    this.currentBoqNo = boqNo;
    const param: any = { projectNo: this.projectNumber, boqNo: boqNo };
    this.commonService.getAllFirQuantification(Apiendpoint.firQuantificationList, param).subscribe((res: any) => {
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
      }

    })
    // this.isShowDialog = !this.isShowDialog;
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
  //       'boqNo': this.currentBoqNo,
  //       "currentQty": val.isChecked ? val.isEditableQty : val.currentQty,
  //       "projectNo": this.projectNumber,
  //       "firInclude": val.isChecked,
  //       "generationType": 'IPA',
  //       'invoiceNumber': this.currentIPANumber
  //     })
  //   });
  //   console.log('payloadd',payload)
  //   this.commonService.updateBoqCurrentQty(Apiendpoint.firQuantificationList, payload).subscribe((res: any) => {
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

    const noMirItems = this.boqFirList.filter((val: any) =>
      val.isChecked && !val.isMIRAvailable
    );

    if (noMirItems.length > 0) {

      this.missingMirFirNos = noMirItems.map(x => x.issuedFIRNo).join(', ');
      this.showMirWarning = true;     // open popup
      this.pendingUpdate = true;      // mark request

      return; // stop execution until user clicks Yes
    }

    this.proceedUpdate(); // normal update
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
    this.commonService.resetCurrentQty(Apiendpoint.resetFirCurrentQty, payload).subscribe((res: any) => {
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

  cancelDialog() {
    this.isShowDialog = !this.isShowDialog;
  }


  //get boq fir cummulative qty
  get firCummulativeQty() {
    return this.boqFirList.reduce((acc: number, curr: any) =>
      acc + (parseFloat(curr.isEditableQty) || 0), 0
    );
  }


  get isAllFirCheck() {
    return !this.boqFirList.some((val: any) => val.isChecked);
  }

  //validation to restict current qty cannot exceed the eligible qty
  clearIfZero(item: any) {
    if (parseFloat(item.isEditableQty) === 0) {
      item.isEditableQty = null;
    }
  }

  restrictQty(event: any, item: any) {
    const inputValue = event.target.value;
    const max = parseFloat(item.eligibleQty);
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

  restrictCurrentQty(event: any, item: any) {
    const value = event.target.value;

    // allow typing 0.  OR empty string without blocking
    if (value === '' || value === '0.') return;

    const inputValue = parseFloat(value);
    const max = parseFloat(item.currentQty) || 0;

    if (isNaN(inputValue) || inputValue < 0) {
      item.isEditableQty = 0;
    }
    else if (inputValue > max) {
      item.isEditableQty = max;
      event.target.value = max; // update only when exceeding
    }
    else {
      item.isEditableQty = inputValue;
    }
  }


  get isFirUpdated() {
    return this.boqFirList.some((item: any) => item.isUpdated === true);
  }

  //#endregion

  selectNonQty(event: any, index: number) {
    this.boqIpaCollection[index].selected = event.target.checked;
    console.log(this.boqIpaCollection)
  }

  trackByFn(index: number, item: any): any {
    return item.boqno;  // or any unique value
  }

  closeMirWarning(userConfirmed: boolean) {
    this.showMirWarning = false;

    if (userConfirmed && this.pendingUpdate) {
      this.pendingUpdate = false;
      this.proceedUpdate(); // call the API
    } else {
      this.pendingUpdate = false; // clear
      return; // do nothing
    }
  }
  proceedUpdate() {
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
        withoutMIR: val.isChecked && !val.isMIRAvailable ? true : false
      });
    });

    this.commonService
      .updateBoqCurrentQty(Apiendpoint.firQuantificationList, payload)
      .subscribe((res: any) => {
        if (!res.isSuccess) {
          this.toaster.error(res.statusText);
          return;
        }

        this.toaster.success(res.statusText);
        this.isShowDialog = false;
        this.getIpaInformation(false);
      });
  }

  convertPercentage(totalQty: any, firQty: any): string {
    const firQtyValue = parseFloat(firQty) || 0;
    const totalQtyValue = parseFloat(totalQty) || 0;

    if (totalQtyValue === 0) return '0.00';

    const value = (firQtyValue / totalQtyValue) * 100;

    // Truncate to 2 decimal places (no rounding)
    const truncated = Math.trunc(value * 100) / 100;

    return truncated.toFixed(2);
  }

  get isHideBtn() {
    return this.boqIpaCollection.every((val: any) => val.firCumulativeQty == 0 && val.editableFirQty == 0)
  }



}
