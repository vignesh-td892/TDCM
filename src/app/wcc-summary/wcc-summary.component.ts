import { Component } from '@angular/core';
import { CommonService } from '../services/common.service';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Apiendpoint } from '../api/apiendpoint';
import autoTable, { CellInput } from 'jspdf-autotable';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-wcc-summary',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './wcc-summary.component.html',
  styleUrl: './wcc-summary.component.scss'
})
export class WccSummaryComponent {
  headerGroups = [
    { title: 'CERTIFIED BILLS', colspan: 12 }
  ];
  drillHeaderGroups = [
    { title: 'BOQ Item Details', colspan: 4 },
    { title: 'BOQ - Contract Quantity', colspan: 3 },
    { title: 'Cumulative', colspan: 2 },
    { title: 'Previous upto IPC', colspan: 2 },
    { title: 'Current', colspan: 2 },
    // { title: 'Remaining', colspan: 0 }
  ];
  drillHeaders = [
    'BOQ Item No', 'Description', 'Unit', 'Rate',
    'Quantity', 'Rate', 'Amount',
    'Quantity', 'Amount',
    'Quantity', 'Amount',
    'Quantity', 'Amount'
  ];
  invoiceType: string = 'IPA'
  invoiceCollection: any = [];
  boqInformation: any[] = [];
  isShowDrillView: boolean = false;
  viewInvoiceNumber: string = '';
  invoiceData: any;
  selectedVendorType: any = '';
  projectData: any;
  columnWidths = [60, 85, 100, 100, 120, 120, 120, 120, 120, 120, 120, 80];
  columnWrapIndex: number[] = [6, 8, 11];
  currentBoqNo: string | number = '';
  firLogList: any[] = [];
  mirLogList: any[] = [];
  isShowDialog: boolean = false;
  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 25;
  vendorTypes: any[] = [];
  vendorValue: any;
  truncatedRow1: { [key: number]: boolean } = {};
  truncateLimit1: number = 50;

  constructor(private commonService: CommonService, private datepipe: DatePipe, private toaster: ToastrService) { }

  ngOnInit(): void {
    this.getFirInvoiceInfo();
    this.getVendor();
  }

  //#region Invoice Section

  //switch invoice type and it's header 
  switchInvoiceType() {
    this.getFirInvoiceInfo()
  }
  getVendor() {
    const id = sessionStorage.getItem('projectNumber');
    const params = { projectId: id }
    this.commonService.getAllSiteEngineers(params, Apiendpoint.GetSubContractVendorsDropDown).subscribe(res => {
      this.vendorTypes = res.body;
    })
  }

  //get all ipa/ ipc fir invoice generation
  getFirInvoiceInfo() {
    // this.invoiceCollection = [];
    const projectNo: any = sessionStorage.getItem('projectNumber')
    const params = { 'invoiceType': 'IPA', 'projectNo': projectNo, vendorId: this.vendorValue }
    this.commonService.getFirInvoiceGenerationwithwcc(Apiendpoint.SubContractGetInvoiceGeneration, params).subscribe((res: any) => {
      if (res) {
        this.projectData = res.body.projectInfo;
        console.log('this', this.projectData);
        this.invoiceCollection = res.body.invoiceList.map((invoice: any) => {
          invoice.amountReceipt = invoice.amountReceipt || 0;
          invoice.dateOfPaymentReceipt = this.formatDate(invoice.dateOfPaymentReceipt);
          invoice.dateOfPaymentReceipt = invoice.dateOfPaymentReceipt !== '1-01-01' ? invoice.dateOfPaymentReceipt : ''
          return {
            ...invoice,
            invoiceTotalAmount: parseFloat(invoice.workDoneTillDate_Current) + parseFloat(invoice.vat_Current),
            otherDeductions: parseFloat(invoice.retention_Current) + parseFloat(invoice.otherDeduction_Current),
            totalNetPayable: (parseFloat(invoice.workDoneTillDate_Current) + parseFloat(invoice.vat_Current)) - (parseFloat(invoice.otherDeduction_Current) + parseFloat(invoice.retention_Current) + parseFloat(invoice.advanceRecovery_Current))
          }
        }) || [];
        console.log(this.invoiceCollection)
      }
    })
  }
  onVendorTypeChange(val: any): void {
    debugger;
    this.vendorValue = val;
    console.log('eee', val, this.selectedVendorType);
    if (this.selectedVendorType) {
      this.getFirInvoiceInfo();
    }
  }
  // cummulative of all cell amount
  get cumulativeAmount() {
    return this.invoiceCollection.reduce(
      (acc: any, cur: any) => {
        acc.contractAmount += cur.workDoneTillDate_ContractValue || 0;
        acc.grossValue += cur.workDoneTillDate_Current || 0;
        acc.vatApproved += cur.vat_Current || 0;
        acc.totalAmount += cur.invoiceTotalAmount || 0;
        acc.rententionAmt += cur.otherDeductions || 0;
        acc.advanceRecoveryAmount += cur.advanceRecovery_Current || 0;
        acc.netpayableAmount += cur.totalNetPayable || 0;
        acc.amountReceived += parseFloat(cur.amountReceived) || 0;
        return acc;
      }, {
      contractAmount: 0, grossValue: 0, vatApproved: 0, totalAmount: 0, rententionAmt: 0, advanceRecoveryAmount: 0, netpayableAmount: 0, amountReceived: 0
    }
    );
  }

  //Dynamic headers for  on ipa / ipc invoice
  get headers(): string[] {
    const type = this.invoiceType || 'IPA';
    return [
      `WCC No.`,
      'Date',
      `WCC Reference`,
      'Period',
      'Contract Amount',
      'Gross Valuation',
      `VAT On Approved ${type} Amount`,
      'Total Amount',
      'Retention / Penalties / Other Deductions',
      'Advance Recovery',
      'Net Payable',
      'Remarks',
      'Action'
    ];
  }

  //  'Date Of Payment Receipt',
  //     'Amount Received',
  //     'Remarks'


  //#endregion

  getFirLogForInvoice(boqNo: string) {
    const projectNo: any = sessionStorage.getItem('projectNumber');
    this.currentBoqNo = boqNo;
    const params = { projectNo: projectNo, invoiceNumber: this.viewInvoiceNumber, boqNo: boqNo }
    this.commonService.getFirLogForInvoice(Apiendpoint.GetUsedFIRForSubContractIPAandIPC, params).subscribe((res: any) => {
      console.log(res)

      if (!res.isSuccess) {
        this.toaster.error(res.statusText);
        return;
      }
      this.firLogList = res.body.map((val: any) => {
        val.isExpanded = false;
        return val;
      }) || []
      this.isShowDialog = !this.isShowDialog
    })
  }

  //#region IPA / IPC Generation

  //get all ipa / ipc generation information
  getIpaandIpaGeneration(invoiceNumber: string, invoiceData: any) {
    console.log(invoiceData)
    this.invoiceData = invoiceData;
    this.isShowDrillView = !this.isShowDrillView
    this.viewInvoiceNumber = invoiceNumber;
    const projectNo: any = sessionStorage.getItem('projectNumber')
    const params = { 'invoiceType': this.invoiceType, 'projectNo': projectNo, 'invoiceNumber': invoiceNumber, 'vendorId': this.selectedVendorType };
    this.commonService.getIPAandIPCInfo2(Apiendpoint.GetSubContractIPAandIPCgenerations, params).subscribe((res: any) => {
      this.boqInformation = res.body.map((boqInfo: any) => {
        return {
          ...boqInfo,
          boqContractAmount: parseFloat(boqInfo.contractQty) * parseFloat(boqInfo.rate),
          cummulativeAmount: parseFloat(boqInfo.cumulativeQty) * parseFloat(boqInfo.rate),
          previousAmount: parseFloat(boqInfo.previousQty) * parseFloat(boqInfo.rate),
          currentAmount: parseFloat(boqInfo.currentQty) * parseFloat(boqInfo.rate),
          // cummulativeAmount : parseFloat(boqInfo.editableFirQty) * parseFloat(boqInfo.editableFirQty)
        }
      }) || [];
      console.log(res)
    })
  }

  //get cummulative boq amount
  get boqCummulativeAmount() {
    return this.boqInformation.reduce((acc: any, cur: any) => {
      {
        acc.boqContractTotal += cur.boqContractAmount || 0;
        acc.previousTotal += cur.previousAmount || 0;
        acc.cummulativeTotal += cur.cummulativeAmount || 0;
        acc.currentTotal += cur.currentAmount || 0;
        return acc;
      }
    }, { boqContractTotal: 0, previousTotal: 0, cummulativeTotal: 0, currentTotal: 0 })
  }


  //#endregion

  //#region Download Documents

  downloadSummaryBill() {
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
    this.boqInformation.forEach((val, index) => {
      if (val.currentQty > 0) highlightIndex.push(index);
    });

    const rawData = this.boqInformation.map((item, index) => [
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
        ? this.formatSaudiNumber(parseFloat(item.cummulativeAmount))
        : (parseFloat(item.cummulativeAmount) ? this.formatSaudiNumber(parseFloat(item.cummulativeAmount)) : ''),

      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.previousQty))
        : (parseFloat(item.previousQty) ? this.formatSaudiNumber(parseFloat(item.previousQty)) : ''),

      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.previousAmount) * item.rate)
        : (parseFloat(item.previousAmount) ? this.formatSaudiNumber(parseFloat(item.previousAmount)) : ''),

      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.currentQty))
        : (parseFloat(item.currentQty) ? this.formatSaudiNumber(parseFloat(item.currentQty)) : ''),

      highlightIndex.includes(index)
        ? this.formatSaudiNumber((item.currentAmount))
        : (parseFloat(item.currentAmount) ? this.formatSaudiNumber(item.currentAmount) : '')
    ]);


    // Highlight rows where firCumulativeQty > 0


    const data = rawData.map((row, i) => [i + 1, ...row]);

    // Footer totals
    const sum = (index: number) =>
      rawData.reduce((a, b) => a + (parseFloat(String(b[index]).replace(/,/g, '')) || 0), 0);;
    const footer: CellInput[][] = [
      [
        { content: 'Total', colSpan: 6, styles: { halign: 'center', fontStyle: 'bold', fillColor: [230, 230, 230] } },
        { content: sum(5).toLocaleString(), styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },
        { content: '', styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },
        { content: sum(7).toLocaleString(), styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },
        { content: '', styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },
        { content: sum(9).toLocaleString(), styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },
        { content: '', styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },
        { content: sum(11).toLocaleString(), styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },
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
          doc.text(this.IpaToWcc, pageWidth / 2, 55, { align: 'center' });
          firstPage = false;
        }

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Page ${currentPage} of ${totalPages}`, pageWidth - marginHorizontal, pageHeight - 10, { align: 'right' });
        doc.text(`Generated on: ${generatedDate}`, marginHorizontal, pageHeight - 10);
      }
    });


    // Save PDF
    const ipaName = this.IpaToWcc;
    const projectName = sessionStorage.getItem('projectName');
    const entireFileName = ipaName + "_" + projectName + "_" + "_" + generatedDate;
    doc.save(entireFileName);
  }

  downloadInvoice() {
    let invoiceRecord: any = this.invoiceData
    // const doc: any = new jsPDF('l', 'pt', 'a4');
    const doc: any = new jsPDF({
      orientation: 'l',
      unit: 'pt',
      format: 'a4',
      compress: true   // important
    })
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const lineHeight = 14;
    const cellPadding = 4;

    doc.setDrawColor(0);
    doc.setLineWidth(0.3);

    // Logos & Header
    const leftLogo = 'assets/images/TDC logo.png';
    // const rightLogo = 'assets/images/ZATCA_Logo.png';
    const headerHeight = 60;

    doc.addImage(leftLogo, 'PNG', margin, 20, 60, 40);
    // doc.addImage(rightLogo, 'PNG', pageWidth - margin - 60, 20, 60, 40);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(this.IpaToWcc + ' INVOICE', pageWidth / 2, 45, { align: 'center' });

    // ---------------- INFO TABLE ----------------
    // let currentY = headerHeight + 25;
    // const infoWidth = pageWidth - 2 * margin;

    // const infoData = [
    //   ['Client Name', invoiceRecord.clientName, this.invoiceType + ' No', invoiceRecord.invoiceNumber],
    //   ['Project Name', invoiceRecord.projectName, this.invoiceType + ' Date', this.datepipe.transform(invoiceRecord.dateOfPaymentReceipt, 'dd-MM-yyyy')],
    //   ['Billing Period', invoiceRecord.billingPeriod, '', '']
    // ];

    // const colWidths = [infoWidth / 4, infoWidth / 4, infoWidth / 4, infoWidth / 4];
    // const rowHeight = lineHeight + cellPadding * 2;
    // const totalHeight = infoData.length * rowHeight;

    // // Outer border for entire info section
    // doc.rect(margin, currentY, infoWidth, totalHeight);

    // infoData.forEach((row, rowIndex) => {
    //   const rowY = currentY + rowIndex * rowHeight;

    //   // Horizontal line between rows
    //   if (rowIndex > 0) doc.line(margin, rowY, margin + infoWidth, rowY);

    //   let x = margin;
    //   row.forEach((cell, cellIndex) => {
    //     const w = colWidths[cellIndex];
    //     if (cellIndex > 0) doc.line(x, rowY, x, rowY + rowHeight);

    //     const isKey = cellIndex % 2 === 0;
    //     doc.setFont('helvetica', isKey ? 'bold' : 'normal');
    //     doc.setFontSize(9);
    //     doc.setTextColor(0);
    //     doc.text(cell || '', x + cellPadding, rowY + rowHeight / 2 + 3, { baseline: 'middle' });

    //     x += w;
    //   });
    // });

    // // Bottom line of the table
    // doc.line(margin, currentY + totalHeight, margin + infoWidth, currentY + totalHeight);

    // currentY += totalHeight + 15;

    let currentY = headerHeight + 25;
    const infoWidth = pageWidth - 2 * margin;

    // const infoData = [
    //   ['Client Name', invoiceRecord.clientName, this.invoiceType + ' No', invoiceRecord.invoiceNumber],
    //   [
    //     'Project Name',
    //     invoiceRecord.projectName,
    //     this.invoiceType + ' Date',
    //     this.datepipe.transform(invoiceRecord.dateOfPaymentReceipt, 'dd-MM-yyyy') || ''
    //   ],
    //   ['Billing Period', invoiceRecord.billingPeriod, '', '']
    // ];

    const infoData = [
      ['Vendor Name', invoiceRecord.clientName, 'WCC No', this.IpaToWcc],
      [
        'Project Name',
        invoiceRecord.projectName,
        'WCC Date',
        this.datepipe.transform(invoiceRecord.dateOfPaymentReceipt, 'dd-MM-yyyy') || ''
      ],
      ['Billing Period', invoiceRecord.billingPeriod, 'BPA No & Data', '-']
    ];

    const colWidths = [infoWidth / 4, infoWidth / 4, infoWidth / 4, infoWidth / 4];

    // helper for wrapping text
    const getWrappedText = (text: string, width: number) =>
      doc.splitTextToSize(text || '', width - cellPadding * 2);

    const tableStartY = currentY;

    // draw rows dynamically
    infoData.forEach((row, rowIndex) => {
      let maxLines = 1;

      // calculate max lines needed for this row
      row.forEach((cell, cellIndex) => {
        const wrapped = getWrappedText(cell, colWidths[cellIndex]);
        maxLines = Math.max(maxLines, wrapped.length);
      });

      const rowHeight = maxLines * lineHeight + cellPadding * 2;
      const rowY = currentY;

      // horizontal line between rows
      if (rowIndex > 0) {
        doc.line(margin, rowY, margin + infoWidth, rowY);
      }

      let x = margin;
      row.forEach((cell, cellIndex) => {
        const w = colWidths[cellIndex];

        // vertical lines
        if (cellIndex > 0) doc.line(x, rowY, x, rowY + rowHeight);

        const isKey = cellIndex % 2 === 0;
        doc.setFont('helvetica', isKey ? 'bold' : 'normal');
        doc.setFontSize(9);
        doc.setTextColor(0);

        const wrappedText = getWrappedText(cell, w);

        // draw wrapped text
        doc.text(wrappedText, x + cellPadding, rowY + cellPadding + lineHeight);

        x += w;
      });

      currentY += rowHeight;
    });

    // outer border around the table
    doc.rect(margin, tableStartY, infoWidth, currentY - tableStartY);

    // bottom line
    doc.line(margin, currentY, margin + infoWidth, currentY);

    currentY += 15;


    // ---------------- MAIN TABLE ----------------
    const headers: CellInput[][] = [
      [
        { content: 'S.No', styles: { halign: 'center', fontStyle: 'bold' } },
        { content: 'Description', styles: { halign: 'center', fontStyle: 'bold' } },
        { content: 'Contract Value', styles: { halign: 'center', fontStyle: 'bold' } },
        { content: 'Cumulative', styles: { halign: 'center', fontStyle: 'bold' } },
        { content: 'Previous', styles: { halign: 'center', fontStyle: 'bold' } },
        { content: 'Current', styles: { halign: 'center', fontStyle: 'bold' } },
      ],
    ];
    const tableData = [
      [1,
        'Work Done Till Date',
        this.formatSaudiNumber(invoiceRecord.workDoneTillDate_ContractValue),
        this.formatSaudiNumber(invoiceRecord.workDoneTillDate_Cumulative),
        this.formatSaudiNumber(invoiceRecord.workDoneTillDate_Previous),
        this.formatSaudiNumber(invoiceRecord.workDoneTillDate_Current)
      ],
      [2,
        'Advance Payment',
        this.formatSaudiNumber(invoiceRecord.advancePayment_ContractValue),
        this.formatSaudiNumber(invoiceRecord.advancePayment_Cumulative),
        this.formatSaudiNumber(invoiceRecord.advancePayment_Previous),
        this.formatSaudiNumber(invoiceRecord.advancePayment_Current)
      ],
      ['',
        'Sub Total',
        this.formatSaudiNumber(invoiceRecord.subTotal_ContractValue),
        this.formatSaudiNumber(invoiceRecord.subTotal_Cumulative),
        this.formatSaudiNumber(invoiceRecord.subTotal_Previous),
        this.formatSaudiNumber(invoiceRecord.subTotal_Current)
      ],
      [3,
        'Retention',
        this.formatSaudiNumber(invoiceRecord.retention_ContractValue),
        this.formatSaudiNumber(invoiceRecord.retention_Cumulative),
        this.formatSaudiNumber(invoiceRecord.retention_Previous),
        this.formatSaudiNumber(invoiceRecord.retention_Current)
      ],
      [4,
        'Advance Recovery',
        this.formatSaudiNumber(invoiceRecord.advanceRecovery_ContractValue),
        this.formatSaudiNumber(invoiceRecord.advanceRecovery_Cumulative),
        this.formatSaudiNumber(invoiceRecord.advanceRecovery_Previous),
        this.formatSaudiNumber(invoiceRecord.advanceRecovery_Current)
      ],
      [5,
        'Other Deduction',
        this.formatSaudiNumber(invoiceRecord.otherDeduction_ContractValue),
        this.formatSaudiNumber(invoiceRecord.otherDeduction_Cumulative),
        this.formatSaudiNumber(invoiceRecord.otherDeduction_Previous),
        this.formatSaudiNumber(invoiceRecord.otherDeduction_Current)
      ],
      [6,
        'Vat @15%',
        this.formatSaudiNumber(invoiceRecord.vat_ContractValue),
        this.formatSaudiNumber(invoiceRecord.vat_Cumulative),
        this.formatSaudiNumber(invoiceRecord.vat_Previous),
        this.formatSaudiNumber(invoiceRecord.vat_Current)
      ],
      ['',
        'Net Payable',
        this.formatSaudiNumber(invoiceRecord.netPayable_ContractValue),
        this.formatSaudiNumber(invoiceRecord.netPayable_Cumulative),
        this.formatSaudiNumber(invoiceRecord.netPayable_Previous),
        this.formatSaudiNumber(invoiceRecord.netPayable_Current)
      ]
    ];
    autoTable(doc, {
      startY: currentY,
      head: headers,
      body: tableData,
      theme: 'grid',
      styles: {
        lineColor: [0, 0, 0],
        lineWidth: 0.3,
        font: 'helvetica',
        fontSize: 9,
        textColor: [0, 0, 0],
        fillColor: [255, 255, 255],
        halign: 'center',
        valign: 'middle',
        cellPadding: cellPadding,
      },
      headStyles: {
        fillColor: [230, 230, 230],
        textColor: [0, 0, 0],
        lineColor: [0, 0, 0],
        lineWidth: 0.3,
        fontStyle: 'bold',
      },
      columnStyles: {
        1: { cellWidth: 300, halign: 'left' },
        2: { halign: 'right' },
        3: { halign: 'right' },
        4: { halign: 'right' },
        5: { halign: 'right' },
      },
      didParseCell: (dataArg) => {
        const rowData: any = dataArg.row.raw;
        if (rowData[1] === 'Sub Total' || rowData[1] === 'Net Payable') {
          dataArg.cell.styles.fontStyle = 'bold';
          dataArg.cell.styles.fillColor = [240, 240, 240];
        }
      },
      didDrawPage: (dataArg) => {
        const pageCount = doc.internal.getNumberOfPages();
        const currentPage = dataArg.pageNumber;

        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.text(`Page ${currentPage} of ${pageCount}`, pageWidth - margin, pageHeight - 10, { align: 'right' });
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, margin, pageHeight - 10);
      },
      margin: { left: margin, right: margin }
    });
    // Save PDF
    const generatedDate = new Date().toLocaleDateString();
    const ipaName = this.IpaToWcc + ' Invoice';
    const projectName = invoiceRecord.projectName;
    const entireFileName = ipaName + "_" + projectName + "_" + "_" + generatedDate;
    doc.save(entireFileName);
  }

  // downloadOverAllSummary() {
  //   const doc = new jsPDF('l', 'pt', 'a4'); // landscape
  //   const pageWidth = doc.internal.pageSize.getWidth();
  //   const pageHeight = doc.internal.pageSize.getHeight();
  //   const generatedDate = new Date().toLocaleDateString();

  //   const leftLogo = 'assets/images/TDC logo.png';
  //   const rightLogo = 'assets/images/ZATCA_Logo.png';
  //   const marginHorizontal = 20;
  //   const firstPageHeaderHeight = 90; // Space for logos + title

  //   const type = this.invoiceType || 'IPA';

  //   const headers: CellInput[][] = [
  //     [
  //       { content: 'Certified Bills', colSpan: 11, styles: { halign: 'center', fontStyle: 'bold' } },
  //     ],
  //     [
  //       { content: `SN. No.` },
  //       { content: `${type} No.` },
  //       { content: 'Date' },
  //       { content: `${type} Reference` },
  //       { content: 'Period' },
  //       { content: 'Contract Amount' },
  //       { content: 'Gross Valuation' },
  //       { content: `VAT On Approved ${type} Amount` },
  //       { content: 'Total Amount' },
  //       { content: 'Retention / Penalties / Other Deductions' },
  //       { content: 'Advance Recovery' },
  //       { content: 'Net Payable' }
  //     ]
  //   ];

  //   const rawData = this.invoiceCollection.map((item: any) => [
  //     item.invoiceNumber,
  //     this.datepipe.transform(item.createdDate, 'd MMM y'),
  //     item.invoiceNumber,
  //     item.billingPeriod,
  //     this.formatSaudiNumber(item.workDoneTillDate_ContractValue),
  //     this.formatSaudiNumber(item.workDoneTillDate_Current),
  //     this.formatSaudiNumber(item.vat_Current),
  //     this.formatSaudiNumber(item.invoiceTotalAmount),
  //     this.formatSaudiNumber(item.otherDeductions),
  //     this.formatSaudiNumber(item.advanceRecovery_Current),
  //     this.formatSaudiNumber(item.totalNetPayable),
  //   ]);

  //   const data = rawData.map((row: any, i: any) => [i + 1, ...row]);

  //   const COL_CONTRACT = 4;
  //   const COL_GROSS = 5;
  //   const COL_VAT = 6;
  //   const COL_TOTAL = 7;
  //   const COL_RETENTION = 8;
  //   const COL_ADVANCE = 9;
  //   const COL_NETPAY = 10;

  //   const sum = (index: number) =>
  //     rawData.reduce((a: any, b: any) => a + (parseFloat(String(b[index]).replace(/,/g, '')) || 0), 0);

  //   const footer: CellInput[][] = [
  //     [
  //       {
  //         content: `Total ${this.invoiceType || 'IPA'} Submit (SAR)`,
  //         colSpan: 4,
  //         styles: { halign: 'center', fontStyle: 'bold', fillColor: [230, 230, 230] },
  //       },
  //       { content: sum(COL_CONTRACT - 1).toLocaleString(), styles: { halign: 'right', fontStyle: 'bold', fillColor: [230, 230, 230] } },
  //       { content: sum(COL_GROSS - 1).toLocaleString(), styles: { halign: 'right', fontStyle: 'bold', fillColor: [230, 230, 230] } },
  //       { content: sum(COL_VAT - 1).toLocaleString(), styles: { halign: 'right', fontStyle: 'bold', fillColor: [230, 230, 230] } },
  //       { content: sum(COL_TOTAL - 1).toLocaleString(), styles: { halign: 'right', fontStyle: 'bold', fillColor: [230, 230, 230] } },
  //       { content: sum(COL_RETENTION - 1).toLocaleString(), styles: { halign: 'right', fontStyle: 'bold', fillColor: [230, 230, 230] } },
  //       { content: sum(COL_ADVANCE - 1).toLocaleString(), styles: { halign: 'right', fontStyle: 'bold', fillColor: [230, 230, 230] } },
  //       { content: sum(COL_NETPAY - 1).toLocaleString(), styles: { halign: 'right', fontStyle: 'bold', fillColor: [230, 230, 230] } },
  //     ]
  //   ];

  //   let firstPage = true;

  //   autoTable(doc, {
  //     head: headers,
  //     body: data,
  //     foot: footer,
  //     startY: firstPageHeaderHeight,
  //     theme: 'grid',
  //     showHead: 'everyPage',
  //     showFoot: 'lastPage',
  //     styles: {
  //       font: 'helvetica',
  //       fontSize: 9,
  //       cellPadding: 4,
  //       lineWidth: 0.1,
  //       lineColor: [0, 0, 0],
  //       halign: 'center',
  //       valign: 'middle',
  //       textColor: [0, 0, 0],
  //       fillColor: [255, 255, 255],
  //     },
  //     headStyles: {
  //       fillColor: [230, 230, 230],
  //       textColor: [0, 0, 0],
  //       lineColor: [0, 0, 0],
  //       lineWidth: 0.1,
  //       fontStyle: 'bold',
  //     },
  //     bodyStyles: {
  //       lineColor: [0, 0, 0],
  //       lineWidth: 0.1,
  //     },
  //     footStyles: {
  //       fillColor: [240, 240, 240],
  //       textColor: [0, 0, 0],
  //       lineColor: [0, 0, 0],
  //       lineWidth: 0.1,
  //       fontStyle: 'bold',
  //     },
  //     columnStyles: {
  //       // 0: { cellWidth: 40 }, // S.No
  //       // 1: { cellWidth: 70 },
  //       // 2: { cellWidth: 100 },
  //       // 3: { cellWidth: 70 },
  //       // 4: { halign: 'right' },
  //       5: { halign: 'right' },
  //       6: { halign: 'right' },
  //       7: { halign: 'right' },
  //       8: { halign: 'right' },
  //       9: { halign: 'right' },
  //       10: { halign: 'right' },
  //       11: { halign: 'right' },
  //     },
  //     margin: { left: marginHorizontal, right: marginHorizontal, top: 10 },

  //     didDrawPage: (dataArg) => {
  //       const currentPage = dataArg.pageNumber;
  //       const totalPages = doc.getNumberOfPages();

  //       if (firstPage) {
  //         doc.addImage(leftLogo, 'PNG', marginHorizontal, 30, 70, 45);
  //         doc.addImage(rightLogo, 'PNG', pageWidth - marginHorizontal - 70, 30, 70, 45);
  //         doc.setFont('helvetica', 'bold');
  //         doc.setFontSize(16);
  //         doc.text(`${type} Overall Summary`, pageWidth / 2, 55, { align: 'center' });
  //         firstPage = false;
  //       }
  //       doc.setFontSize(10);
  //       doc.setFont('helvetica', 'normal');
  //       doc.text(`Page ${currentPage} of ${totalPages}`, pageWidth - marginHorizontal, pageHeight - 10, { align: 'right' });
  //       doc.text(`Generated on: ${generatedDate}`, marginHorizontal, pageHeight - 10);
  //     }
  //   });

  //   const projectName = sessionStorage.getItem('projectName') || 'Project';
  //   const fileName = `${type}_OverallSummary_${projectName}_${generatedDate}.pdf`;
  //   doc.save(fileName);
  // };

  downloadOverAllSummary() {
    if (!this.invoiceCollection.length) {
      alert('No data found to export');
      return;
    }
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
    const marginHorizontal = 20;
    const firstPageHeaderHeight = 170;

    // const type = this.invoiceType || 'IPA';
    const type = 'WCC';

    // Project Information Table
    const projectInfo = [
      ['Client', this.projectData.client || '-', 'Project Value Including VAT', this.projectData.projectValueIncludingVat || '-'],
      ['Location', this.projectData.location || '-', 'Original Project Completion', this.datepipe.transform(this.projectData.projectEndDate, 'd MMM y') || '-'],
      ['LOA No & Date', this.projectData.locationNoandDate || '-', 'Amended Project Completion', this.projectData.ammendendProjectCompletion || '-'],
      ['Project Start', this.datepipe.transform(this.projectData.projectStart, 'd MMM y') || '-', 'Project Description', this.projectData.projectDescription || '-'],
    ];

    // Header Logos & Title
    doc.addImage(leftLogo, 'PNG', marginHorizontal, 30, 70, 45);
    doc.addImage(rightLogo, 'PNG', pageWidth - marginHorizontal - 70, 30, 70, 45);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text(`${type} Overall Summary`, pageWidth / 2, 55, { align: 'center' });

    // Project Info Table
    autoTable(doc, {
      body: projectInfo,
      startY: 90,
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 9,
        cellPadding: 4,
        lineWidth: 0.1,
        lineColor: [0, 0, 0],
        valign: 'middle',
        halign: 'left'
      },
      columnStyles: {
        0: { fillColor: [230, 230, 230], fontStyle: 'bold', textColor: [0, 0, 0] },
        2: { fillColor: [230, 230, 230], fontStyle: 'bold', textColor: [0, 0, 0] },
      },
      margin: { left: marginHorizontal, right: marginHorizontal },
    });

    // Certified Bills Section
    const headers: CellInput[][] = [
      [{ content: 'Certified Bills', colSpan: 15, styles: { halign: 'center', fontStyle: 'bold' } }], // ✅ FIXED colSpan
      [
        { content: 'S.No' },
        { content: `WCC No.` },
        { content: 'Date' },
        { content: `WCC Reference` },
        { content: 'Period' },
        { content: 'Contract Amount' },
        { content: 'Gross Valuation' },
        { content: `VAT On Approved ${type} Amount` },
        { content: 'Total Amount' },
        { content: 'Retention / Penalties / Other Deductions' },
        { content: 'Advance Recovery' },
        { content: 'Net Payable' },
        { content: 'Date Of Payment Receipt' },
        { content: 'Amount Received' },
        { content: 'Remarks' },
      ]
    ];

    const rawData = this.invoiceCollection.map((item: any) => [
      this.ipaToWcc(item.invoiceNumber),
      this.datepipe.transform(item.createdDate, 'd MMM y'),
      this.ipaToWcc(item.invoiceNumber),
      item.billingPeriod,
      this.formatSaudiNumber(item.workDoneTillDate_ContractValue),
      this.formatSaudiNumber(item.workDoneTillDate_Current),
      this.formatSaudiNumber(item.vat_Current),
      this.formatSaudiNumber(item.invoiceTotalAmount),
      this.formatSaudiNumber(item.otherDeductions),
      this.formatSaudiNumber(item.advanceRecovery_Current),
      this.formatSaudiNumber(item.totalNetPayable),
      this.datepipe.transform(item.dateOfPaymentReceipt, 'd MMM y'),
      this.formatSaudiNumber(item.amountReceived),
      item.remarks,
    ]);

    const data = rawData.map((row: any, i: any) => [i + 1, ...row]);

    // Column indices
    const COL_CONTRACT = 5;
    const COL_GROSS = 6;
    const COL_VAT = 7;
    const COL_TOTAL = 8;
    const COL_RETENTION = 9;
    const COL_ADVANCE = 10;
    const COL_NETPAY = 11;
    const COL_TOTALaMOUNT = 13;

    const sum = (index: number) =>
      rawData.reduce((a: any, b: any) => a + (parseFloat(String(b[index]).replace(/,/g, '')) || 0), 0);

    const footer: CellInput[][] = [
      [
        {
          content: `Total ${type} Submit (SAR)`,
          colSpan: 5,
          styles: { halign: 'center', fontStyle: 'bold', fillColor: [230, 230, 230] },
        },
        { content: sum(COL_CONTRACT - 1).toLocaleString(), styles: { halign: 'right', fontStyle: 'bold' } },
        { content: sum(COL_GROSS - 1).toLocaleString(), styles: { halign: 'right', fontStyle: 'bold' } },
        { content: sum(COL_VAT - 1).toLocaleString(), styles: { halign: 'right', fontStyle: 'bold' } },
        { content: sum(COL_TOTAL - 1).toLocaleString(), styles: { halign: 'right', fontStyle: 'bold' } },
        { content: sum(COL_RETENTION - 1).toLocaleString(), styles: { halign: 'right', fontStyle: 'bold' } },
        { content: sum(COL_ADVANCE - 1).toLocaleString(), styles: { halign: 'right', fontStyle: 'bold' } },
        { content: sum(COL_NETPAY - 1).toLocaleString(), styles: { halign: 'right', fontStyle: 'bold' } },
        { content: '', colSpan: 1 },// ✅ padding for column alignment

        { content: sum(COL_TOTALaMOUNT - 1).toLocaleString(), styles: { halign: 'right', fontStyle: 'bold' } },
      ]
    ];

    autoTable(doc, {
      head: headers,
      body: data,
      foot: footer,
      startY: firstPageHeaderHeight + 10,
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 9,
        cellPadding: 4,
        lineWidth: 0.1,
        lineColor: [0, 0, 0],
        halign: 'center',
        valign: 'middle',
      },
      headStyles: {
        fillColor: [230, 230, 230],
        fontStyle: 'bold',
        textColor: [0, 0, 0],
      },
      footStyles: {
        fillColor: [240, 240, 240],
        fontStyle: 'bold',
        textColor: [0, 0, 0],
      },
      columnStyles: {
        2: { cellWidth: 60 },
        5: { halign: 'right' },
        6: { halign: 'right' },
        7: { halign: 'right' },
        8: { halign: 'right' },
        9: { halign: 'right' },
        10: { halign: 'right' },
        11: { halign: 'right' },
        12: { cellWidth: 60 },
        13: { halign: 'right' },
      },
      margin: { left: marginHorizontal, right: marginHorizontal },
      didDrawPage: (dataArg) => {
        const currentPage = dataArg.pageNumber;
        const totalPages = doc.getNumberOfPages();
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Page ${currentPage} of ${totalPages}`, pageWidth - marginHorizontal, pageHeight - 10, { align: 'right' });
        doc.text(`Generated on: ${generatedDate}`, marginHorizontal, pageHeight - 10);
      },
    });

    const projectName = sessionStorage.getItem('projectName') || 'Project';
    const fileName = `${type}_OverallSummary_${projectName}_${generatedDate}.pdf`;
    doc.save(fileName);
  }

  exportExcelAllSummary() {
    if (!this.invoiceCollection.length) {
      alert('No data found to export');
      return
    }
    const type = 'WCC';
    const generatedDate = new Date().toLocaleDateString();
    const projectName = sessionStorage.getItem('projectName') || 'Project';

    // ---  Project Information Section ---
    const projectInfo = [
      ['Client', this.projectData.client || '-', 'Project Value Including VAT', this.projectData.projectValueIncludingVat || '-'],
      ['Location', this.projectData.location || '-', 'Original Project Completion', this.datepipe.transform(this.projectData.projectEndDate, 'd MMM y') || '-'],
      ['LOA No & Date', this.projectData.locationNoandDate || '-', 'Amended Project Completion', this.projectData.ammendendProjectCompletion || '-'],
      ['Project Start', this.datepipe.transform(this.projectData.projectStart, 'd MMM y') || '-', 'Project Description', this.projectData.projectDescription || '-'],
      [], // blank row
      ['Certified Bills'], // section header
      [
        'S.No',
        `WCC No.`,
        'Date',
        `WCC Reference`,
        'Period',
        'Contract Amount',
        'Gross Valuation',
        `VAT On Approved ${type} Amount`,
        'Total Amount',
        'Retention / Penalties / Other Deductions',
        'Advance Recovery',
        'Net Payable',
        'Date Of Payment Receipt',
        'Amount Received',
        'Remarks',
      ]
    ];

    // ---  Certified Bills Data ---
    const rawData = this.invoiceCollection.map((item: any, i: number) => [
      i + 1,
      this.ipaToWcc(item.invoiceNumber),
      this.datepipe.transform(item.createdDate, 'd MMM y'),
      this.ipaToWcc(item.invoiceNumber),
      item.billingPeriod,
      this.formatSaudiNumber(item.workDoneTillDate_ContractValue),
      this.formatSaudiNumber(item.workDoneTillDate_Current),
      this.formatSaudiNumber(item.vat_Current),
      this.formatSaudiNumber(item.invoiceTotalAmount),
      this.formatSaudiNumber(item.otherDeductions),
      this.formatSaudiNumber(item.advanceRecovery_Current),
      this.formatSaudiNumber(item.totalNetPayable),
      this.datepipe.transform(item.dateOfPaymentReceipt, 'd MMM y'),
      this.formatSaudiNumber(item.amountReceived),
      item.remarks,
    ]);

    // --- Footer Row ---
    const sumColumn = (key: string) =>
      this.invoiceCollection.reduce((acc: number, item: any) => acc + (parseFloat((item[key] || '0').toString().replace(/,/g, '')) || 0), 0);

    const footerRow = [
      `Total ${type} Submit (SAR)`,
      '',
      '',
      '',
      '',
      this.formatSaudiNumber(sumColumn('workDoneTillDate_ContractValue')),
      this.formatSaudiNumber(sumColumn('workDoneTillDate_Current')),
      this.formatSaudiNumber(sumColumn('vat_Current')),
      this.formatSaudiNumber(sumColumn('invoiceTotalAmount')),
      this.formatSaudiNumber(sumColumn('otherDeductions')),
      this.formatSaudiNumber(sumColumn('advanceRecovery_Current')),
      this.formatSaudiNumber(sumColumn('totalNetPayable')),
      '',
      this.formatSaudiNumber(sumColumn('amountReceived')),
      ''
    ];

    // --- Combine All Sections ---
    const worksheetData = [...projectInfo, ...rawData, footerRow];

    // --- Create Worksheet ---
    const ws: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet(worksheetData);

    const certifiedStartRow = projectInfo.length - 2;
    const footerRowIndex = worksheetData.length - 1;

    // --- Merges ---
    ws['!merges'] = [
      { s: { r: certifiedStartRow, c: 0 }, e: { r: certifiedStartRow, c: 11 } }, // Certified Bills title
      { s: { r: footerRowIndex, c: 0 }, e: { r: footerRowIndex, c: 4 } } // Footer label
    ];

    // --- Column Widths ---
    ws['!cols'] = [
      { wch: 6 }, { wch: 12 }, { wch: 12 }, { wch: 15 },
      { wch: 15 }, { wch: 18 }, { wch: 18 }, { wch: 22 },
      { wch: 18 }, { wch: 25 }, { wch: 18 }, { wch: 18 }
    ];

    // --- 🎨 Apply Styles ---
    const range = XLSX.utils.decode_range(ws['!ref']!);
    const lastRow = range.e.r;

    for (let R = 0; R <= lastRow; R++) {
      for (let C = 0; C <= range.e.c; C++) {
        const addr = XLSX.utils.encode_cell({ r: R, c: C });
        if (!ws[addr]) continue;

        const isProjectLabel = (R <= 3 && (C === 0 || C === 2));
        const isProjectValue = (R <= 3 && (C === 1 || C === 3));
        const isCertifiedHeader = R === certifiedStartRow;
        const isCertifiedSubHeader = R === certifiedStartRow + 1;
        const isFooter = R === footerRowIndex;
        const isNumeric = C >= 5 && R > certifiedStartRow + 1;

        const style: any = {
          alignment: { horizontal: isNumeric ? 'right' : 'center', vertical: 'center' },
          border: {
            top: { style: 'thin', color: { rgb: '000000' } },
            bottom: { style: 'thin', color: { rgb: '000000' } },
            left: { style: 'thin', color: { rgb: '000000' } },
            right: { style: 'thin', color: { rgb: '000000' } }
          },
          font: { sz: 10, bold: false, color: { rgb: '000000' } }
        };

        if (isProjectLabel) {
          style.font.bold = true;
          style.fill = { patternType: 'solid', fgColor: { rgb: 'E8E8E8' } }; // light gray
          style.alignment.horizontal = 'left';
        } else if (isProjectValue) {
          style.alignment.horizontal = 'left';
          style.fill = { patternType: 'solid', fgColor: { rgb: 'FFFFFF' } };
        } else if (isCertifiedHeader) {
          style.fill = { patternType: 'solid', fgColor: { rgb: '1F4E78' } }; // deep blue
          style.font = { bold: true, color: { rgb: 'FFFFFF' }, sz: 12 };
          style.alignment.horizontal = 'center';
        } else if (isCertifiedSubHeader) {
          style.fill = { patternType: 'solid', fgColor: { rgb: 'D9E1F2' } }; // light blue
          style.font.bold = true;
        } else if (isFooter) {
          style.fill = { patternType: 'solid', fgColor: { rgb: 'F2F2F2' } };
          style.font.bold = true;
          style.alignment.horizontal = 'right';
        }

        ws[addr].s = style;
      }
    }

    // --- Create Workbook and Save ---
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `${type} Summary`);
    const fileName = `${type}_OverallSummary_${projectName}_${generatedDate}.xlsx`;
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([wbout], { type: 'application/octet-stream' }), fileName);
  }


  //#endregion

  goBackInvoice() {
    this.isShowDrillView = !this.isShowDrillView;
    this.invoiceData = '';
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


  updateReceivedPayment(invoiceData: any) {
    if (
      [invoiceData.amountReceived, invoiceData.dateOfPaymentReceipt].some(
        value => value === null || value === undefined || value === ''
      )
    ) {
      this.toaster.error('Please enter all the required fields');
      return;
    }
    let payload = {
      "invoiceId": invoiceData.id,
      "dateOfPaymentReceipt": invoiceData.dateOfPaymentReceipt,
      "amountReceived": invoiceData.amountReceived.toString(),
      "remarks": invoiceData.remarks
    };
    console.log(payload)
    this.commonService.updateInvoice(Apiendpoint.updateInvoiceDetails, payload).subscribe((res: any) => {
      if (res.isSuccess) {
        this.toaster.error("Invoice Information updated successfully.");
        this.getFirInvoiceInfo()
      }
    })
  }

  formatDate(date: Date): string {
    const d = new Date(date);
    const month = ('0' + (d.getMonth() + 1)).slice(-2);
    const day = ('0' + d.getDate()).slice(-2);
    const year = d.getFullYear();
    return `${year}-${month}-${day}`; // 'YYYY-MM-DD'
  }
  cancelDialog() {
    this.isShowDialog = !this.isShowDialog
  }

  get firCurrentQty() {
    return this.firLogList.reduce((acc, curr) => {
      acc += curr.currentQty;
      return acc;
    }, 0)
  }

  toggleExpand(row: any) {
    this.firLogList.forEach((val: any) => {
      if (val !== row) val.isExpanded = false;
    });
    row.isExpanded = !row.isExpanded;
    if (row.isExpanded) this.getBreakdown(row)
  }

  getBreakdown(row: any) {
    const projectNo: any = sessionStorage.getItem('projectNumber');
    const param = { projectNo: projectNo, invoiceNumber: this.viewInvoiceNumber, boqNo: this.currentBoqNo };
    this.commonService.getMirLogForInvoice(Apiendpoint.GetUsedMirforSubContractIPAandIPC, param).subscribe((res: any) => {
      console.log(res)
      this.mirLogList = res.body.usedMIRs || []
    })
  }

  ipaToWcc(value: any): string {
    return value?.replace(/^ipa/i, 'WCC');
  }

  get IpaToWcc() {
    return this.viewInvoiceNumber?.replace(/^ipa/i, 'WCC');
  }

 


}
