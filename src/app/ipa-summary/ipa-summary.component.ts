import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import jsPDF from 'jspdf';
import autoTable, { CellInput } from 'jspdf-autotable';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';

@Component({
  selector: 'app-ipa-summary',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './ipa-summary.component.html',
  styleUrl: './ipa-summary.component.scss'
})
export class IpaSummaryComponent implements OnInit {

  ipaInvoiceInfo: any =
    {
      clientName: '',
      projectName: '',
      billingPeriod: '',
      ipaNo: '',
      ipaDate: this.formatDate(new Date()), projectNo: '',
      originalContractValue: "",
      approvedVariationOrder: '',
      revisedContractValue: ''
    };

  percentage: any = {
    vatPercentage: 0,
    advanceRecoveryPercentage: 0,
    retentionPercentage: 0
  }
  tableData = [
    { sNo: 1, contractValue: 0, description: 'Work Done Value', previous: 0, current: 0 },
    { sNo: 2, contractValue: 0, description: 'Advance Amount', previous: 0, current: 0 },
  ];
  invoiceType: string = ''

  deductions =
    [
      { sNo: 3, contractValue: 0, description: 'Retention', percentage: 0, previous: 0, current: 0 },
      { sNo: 4, contractValue: 0, description: 'Advance Recovery', percentage: 0, previous: 0, current: 0 },
      { sNo: 5, contractValue: 0, description: 'Other Deduction', percentage: 0, previous: 0, current: 0 },
      { sNo: 6, contractValue: 0, description: 'VAT @ 15%', percentage: 0, previous: 0, current: 0 },
    ];

  constructor(private commonService: CommonService, private toaster: ToastrService, private datepipe: DatePipe, private router: Router) {
    // this.generateIPAInvoice()
    const historyValue = history.state;
    this.invoiceType = historyValue.invoiceType
    this.ipaInvoiceInfo.ipaNo = historyValue.ipaNo;
    this.ipaInvoiceInfo.projectName = historyValue.projectName;
    this.ipaInvoiceInfo.ipaDate = historyValue.ipaDate ? this.formatDate(historyValue.ipaDate) : this.formatDate(new Date());
    this.ipaInvoiceInfo.projectNo = historyValue.projectNumber;
    this.tableData[0].contractValue = historyValue.boqContractTotal,
      this.tableData[0].previous = historyValue.boqPerviousTotal,
      this.tableData[0].current = historyValue.boqCurrentTotal
    this.invoiceType = this.invoiceType ? this.invoiceType : 'IPA'
  }
  ngOnInit(): void {
    this.getInvoiceValue()
  }
  // subtotal, deductions, and net payable
  get subTotalPrevious() {
    return this.tableData.reduce((acc, r) => acc + r.previous, 0);
  }

  get subTotalCurrent() {
    return this.tableData.reduce((acc, r) => acc + r.current, 0);
  }

  get deductionPrevious() {
    return this.deductions.reduce((acc, r) => acc + r.previous, 0);
  }

  get deductionCurrent() {
    return this.deductions.reduce((acc, r) => acc + r.current, 0);
  }

  get netPayablePrevious() {
    // return this.subTotalPrevious - this.deductionPrevious;
    const minusValue = this.deductions.slice(0, -1).reduce((acc, r) => acc + r.previous, 0);
    const lastDeductionValue = this.deductions[this.deductions.length - 1].previous;
    return this.subTotalPrevious - minusValue + lastDeductionValue;
  }

  get netPayableCurrent() {
    // return this.subTotalCurrent - this.deductionCurrent;
    const minusValue = this.deductions.slice(0, -1).reduce((acc, r) => acc + r.current, 0);
    const lastDeductionValue = this.deductions[this.deductions.length - 1].current;
    console.log(this.subTotalCurrent - minusValue + lastDeductionValue)
    return this.subTotalCurrent - minusValue + lastDeductionValue;
  }

  get netPayableCummulative() {
    const cummulative = this.subTotalCurrent + this.subTotalPrevious;
    const minuscurrent = this.deductions.slice(0, -1).reduce((acc, r) => acc + r.current, 0);
    const minuspervious = this.deductions.slice(0, -1).reduce((acc, r) => acc + r.previous, 0);
    const sumofMinus = minuscurrent + minuspervious;
    const lastDeductionCurrent = this.deductions[this.deductions.length - 1].current;
    const lastDeductionPrevious = this.deductions[this.deductions.length - 1].previous;
    const sumofPlus = lastDeductionCurrent + lastDeductionPrevious;
    return cummulative - sumofMinus + sumofPlus
  }

  get subTotalAmount() {
    return this.tableData.reduce((acc, r) => acc + r.contractValue, 0);
  }

  get netTotalPayable() {
    const minusValue = this.deductions.slice(0, -1).reduce((acc, r) => acc + r.contractValue, 0);
    const lastDeductionValue = this.deductions[this.deductions.length - 1].contractValue
    return this.subTotalAmount - minusValue + lastDeductionValue;
  }

  generateInvoice() {

    const mainObject = this.tableData.reduce((acc: any, { description, sNo, ...values }) => {
      const key = description.replace(/[^a-zA-Z0-9]/g, '').replace(/\s+/g, '');
      acc[key] = values;
      return acc;
    }, {});

    const deductionObject = this.deductions.reduce((acc: any, { description, sNo, ...values }) => {
      const key = description.replace(/[^a-zA-Z0-9]/g, '').replace(/\s+/g, '');
      acc[key] = values;
      return acc;
    }, {});

    console.log('Main Object:', mainObject);
    console.log('Deduction Object:', deductionObject);

    let payload: any = {
      "clientName": this.ipaInvoiceInfo.clientName,
      "projectName": this.ipaInvoiceInfo.projectName,
      "billingPeriod": this.ipaInvoiceInfo.billingPeriod,
      "invoiceNumber": this.ipaInvoiceInfo.ipaNo,
      "workDoneTillDate_ContractValue": mainObject.WorkDoneValue.contractValue,
      "workDoneTillDate_Cumulative": (mainObject.WorkDoneValue.previous + mainObject.WorkDoneValue.current),
      "workDoneTillDate_Previous": mainObject.WorkDoneValue.previous,
      "workDoneTillDate_Current": mainObject.WorkDoneValue.current,
      "advancePayment_ContractValue": mainObject.AdvanceAmount.contractValue,
      "advancePayment_Cumulative": (mainObject.AdvanceAmount.previous + mainObject.AdvanceAmount.current),
      "advancePayment_Previous": mainObject.AdvanceAmount.previous,
      "advancePayment_Current": mainObject.AdvanceAmount.current,
      "subTotal_ContractValue": this.subTotalAmount,
      "subTotal_Cumulative": (this.subTotalPrevious + this.subTotalCurrent),
      "subTotal_Previous": this.subTotalPrevious,
      "subTotal_Current": this.subTotalCurrent,
      "retention_ContractValue": deductionObject.Retention.contractValue,
      "retention_Cumulative": (deductionObject.Retention.previous + deductionObject.Retention.current),
      "retention_Previous": deductionObject.Retention.previous,
      "retention_Current": deductionObject.Retention.current,
      "advanceRecovery_ContractValue": deductionObject.AdvanceRecovery.contractValue,
      "advanceRecovery_Cumulative": (deductionObject.AdvanceRecovery.previous + deductionObject.AdvanceRecovery.current),
      "advanceRecovery_Previous": deductionObject.AdvanceRecovery.previous,
      "advanceRecovery_Current": deductionObject.AdvanceRecovery.current,
      "otherDeduction_ContractValue": deductionObject.OtherDeduction.contractValue,
      "otherDeduction_Cumulative": (deductionObject.OtherDeduction.previous + deductionObject.OtherDeduction.current),
      "otherDeduction_Previous": deductionObject.OtherDeduction.previous,
      "otherDeduction_Current": deductionObject.OtherDeduction.current,
      "vatRate": 0,
      "vat_ContractValue": deductionObject.VAT15.contractValue,
      "vat_Cumulative": (deductionObject.VAT15.previous + deductionObject.VAT15.current),
      "vat_Previous": deductionObject.VAT15.previous,
      "vat_Current": deductionObject.VAT15.current,
      "netPayable_ContractValue": this.netTotalPayable,
      "netPayable_Cumulative": this.netPayableCummulative,
      "netPayable_Previous": this.netPayablePrevious,
      "netPayable_Current": this.netPayableCurrent,
      "invoiceType": this.invoiceType,
      'dateOfInvoice': this.ipaInvoiceInfo.ipaDate,
      "projectNo": this.ipaInvoiceInfo.projectNo
    }
    console.log(payload)
    this.commonService.postInvoiceForIPA(Apiendpoint.ipaInvoicePost, payload).subscribe((res: any) => {
      if (res) {
        this.generateIPAInvoice(payload);
        this.toaster.success('Invoice generated successfully.');
        this.invoiceType === 'IPA' ? this.router.navigateByUrl('ipa') : this.router.navigateByUrl('ipc')
      }
    })
    // this.generateIPAInvoice(payload)
  }

  // generateIPAInvoice() {
  //   const doc = new jsPDF('l', 'pt', 'a4'); // landscape
  //   const pageWidth = doc.internal.pageSize.getWidth();
  //   const pageHeight = doc.internal.pageSize.getHeight();
  //   const margin = 20;
  //   const infoGap = 15;

  //   // Logos & IPA Header
  //   const leftLogo = 'assets/images/TDC logo.png';
  //   const rightLogo = 'assets/images/ZATCA_Logo.png';
  //   const headerHeight = 60;

  //   doc.addImage(leftLogo, 'PNG', margin, 20, 60, 40);
  //   doc.addImage(rightLogo, 'PNG', pageWidth - margin - 60, 20, 60, 40);

  //   doc.setFont('helvetica', 'bold');
  //   doc.setFontSize(16);
  //   doc.text('IPA 01', pageWidth / 2, 45, { align: 'center' });

  //   // Info section (split into left and right)
  //   doc.setFontSize(10);
  //   const infoStartY = headerHeight + 20;

  //   // Left section
  //   const leftX = margin;
  //   let currentY = infoStartY;

  //   // Labels bold, values normal
  //   doc.setFont('helvetica', 'bold');
  //   doc.text('Name of the Client:', leftX, currentY);
  //   doc.setFont('helvetica', 'normal');
  //   doc.text('Auto Fill', leftX + 120, currentY);

  //   currentY += infoGap;
  //   doc.setFont('helvetica', 'bold');
  //   doc.text('Name of the Project:', leftX, currentY);
  //   doc.setFont('helvetica', 'normal');
  //   doc.text('Auto Fill', leftX + 120, currentY);

  //   currentY += infoGap;
  //   doc.setFont('helvetica', 'bold');
  //   doc.text('Billing Period:', leftX, currentY);
  //   doc.setFont('helvetica', 'normal');
  //   doc.text('Manual Fill by QS', leftX + 120, currentY);

  //   // Right section (labels and values with minimal space)
  //   const rightStartX = pageWidth - margin - 200; // starting point for labels
  //   const valueOffset = 80; // space between label and value
  //   currentY = infoStartY;

  //   doc.setFont('helvetica', 'bold');
  //   doc.text('IPA NO:', rightStartX, currentY);
  //   doc.setFont('helvetica', 'normal');
  //   doc.text('Auto Generate', rightStartX + valueOffset, currentY);

  //   currentY += infoGap;

  //   doc.setFont('helvetica', 'bold');
  //   doc.text('IPA Date:', rightStartX, currentY);
  //   doc.setFont('helvetica', 'normal');
  //   doc.text('Auto Generate', rightStartX + valueOffset, currentY);

  //   // Table headers
  //   const headers: CellInput[][] = [
  //     [
  //       { content: 'S.No', styles: { halign: 'center', fontStyle: 'bold' } },
  //       { content: 'Description', styles: { halign: 'center', fontStyle: 'bold' } },
  //       { content: 'Contract Value', styles: { halign: 'center', fontStyle: 'bold' } },
  //       { content: 'Cumulative', styles: { halign: 'center', fontStyle: 'bold' } },
  //       { content: 'Previous', styles: { halign: 'center', fontStyle: 'bold' } },
  //       { content: 'Current', styles: { halign: 'center', fontStyle: 'bold' } },
  //     ],
  //   ];

  //   // Table data
  //   const tableData: (string | number)[][] = [
  //     [1, 'Work Done Till Date', 50000, 30000, 10000, 9000],
  //     [2, 'Advance Payment', '-', 15000, 5000, 3000],
  //     ['', 'Sub Total', 0, 2000, 1000, 500],
  //     [3, 'Retention', 0, 2000, 1000, 500],
  //     [4, 'Advance Recovery', 0, 1000, 500, 300],
  //     [5, 'Other Deduction', 0, 500, 200, 100],
  //     [6, 'Vat @15%', 0, 6000, 2000, 1500],
  //     ['', 'Net Payable', '', 56000, 18000, 14400]
  //   ];
  //   autoTable(doc, {
  //     startY: infoStartY + 3 * infoGap + 10,
  //     head: headers,
  //     body: tableData,
  //     theme: 'grid',
  //     styles: {
  //       font: 'helvetica',
  //       fontSize: 9,
  //       halign: 'center',
  //       valign: 'middle',
  //       cellPadding: 4,
  //       textColor: 0,
  //       lineColor: [0, 0, 0],
  //       lineWidth: 0.5,
  //       fillColor: 255
  //     },
  //     columnStyles: {
  //       1: { cellWidth: 300, halign: 'center' },
  //       2: { halign: 'center' },
  //       3: { halign: 'center' },
  //       4: { halign: 'center' },
  //       5: { halign: 'center' }
  //     },
  //     headStyles: {
  //       fillColor: 255,
  //       textColor: 0,
  //       fontStyle: 'bold',
  //       lineColor: [0, 0, 0],
  //       lineWidth: 0.5
  //     },
  //     bodyStyles: {
  //       fillColor: 255,
  //       textColor: 0,
  //       lineColor: [0, 0, 0],
  //       lineWidth: 0.5
  //     },
  //     footStyles: {
  //       fillColor: 255,
  //       textColor: 0,
  //       fontStyle: 'bold',
  //       lineColor: [0, 0, 0],
  //       lineWidth: 0.5
  //     },
  //     margin: { left: margin, right: margin },

  //     // <-- Add this to make Sub Total / Net Payable bold
  //     didParseCell: (dataArg) => {
  //       const rowIndex = dataArg.row.index;
  //       const rowData: any = dataArg.row.raw; // full row data
  //       if (rowData[1] === 'Sub Total' || rowData[1] === 'Net Payable') {
  //         dataArg.cell.styles.fontStyle = 'bold';
  //       }
  //     },

  //     didDrawPage: (dataArg) => {
  //       const currentPage = dataArg.pageNumber;
  //       const totalPages = (doc as any).internal.pages.length;

  //       doc.setFontSize(10);
  //       doc.setFont('helvetica', 'normal');
  //       doc.text(`Page ${currentPage} of ${totalPages}`, pageWidth - margin, pageHeight - 10, { align: 'right' });
  //       doc.text(`Generated on: ${new Date().toLocaleDateString()}`, margin, pageHeight - 10);
  //     }
  //   });

  //   doc.save('IPA_Report.pdf');
  // }
  generateIPAInvoice(invoicePayload: any) {
    // const doc: any = new jsPDF('l', 'pt', 'a4');
    const doc : any = new jsPDF({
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
    const rightLogo = 'assets/images/ZATCA_Logo.png';
    const headerHeight = 60;

    doc.addImage(leftLogo, 'PNG', margin, 20, 60, 40);
    doc.addImage(rightLogo, 'PNG', pageWidth - margin - 60, 20, 60, 40);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(invoicePayload.invoiceNumber + ' INVOICE', pageWidth / 2, 45, { align: 'center' });

    // ---------------- INFO TABLE ----------------
    let currentY = headerHeight + 25;
    const infoWidth = pageWidth - 2 * margin;

    const infoData = [
      ['Client Name', invoicePayload.clientName, this.invoiceType + ' No', invoicePayload.invoiceNumber],
      [
        'Project Name',
        invoicePayload.projectName,
        this.invoiceType + ' Date',
        this.datepipe.transform(invoicePayload.dateOfInvoice, 'dd-MM-yyyy') || ''
      ],
      ['Billing Period', invoicePayload.billingPeriod, '', ''],
      [
        'Original Contract Value',
        this.formatSaudiNumber(this.ipaInvoiceInfo.originalContractValue),
        'Revised Contract Value',
        this.formatSaudiNumber(this.ipaInvoiceInfo.revisedContractValue)
      ]
    ];

    const colWidths = [
      infoWidth / 4,
      infoWidth / 4,
      infoWidth / 4,
      infoWidth / 4
    ];

    // helper for wrapping (NO style change)
    const getWrappedText = (text: string, width: number) =>
      doc.splitTextToSize(text || '', width - cellPadding * 2);

    const tableStartY = currentY;

    // draw rows
    infoData.forEach((row, rowIndex) => {
      let maxLines = 1;

      // 🔑 calculate required height for this row
      row.forEach((cell, cellIndex) => {
        const wrapped = getWrappedText(cell, colWidths[cellIndex]);
        maxLines = Math.max(maxLines, wrapped.length);
      });

      const rowHeight = maxLines * lineHeight + cellPadding * 2;
      const rowY = currentY;

      // horizontal line (same as before)
      if (rowIndex > 0) {
        doc.line(margin, rowY, margin + infoWidth, rowY);
      }

      let x = margin;

      row.forEach((cell, cellIndex) => {
        const w = colWidths[cellIndex];

        // vertical line (same as before)
        if (cellIndex > 0) {
          doc.line(x, rowY, x, rowY + rowHeight);
        }

        const isKey = cellIndex % 2 === 0;
        doc.setFont('helvetica', isKey ? 'bold' : 'normal');
        doc.setFontSize(9);
        doc.setTextColor(0);

        const wrappedText = getWrappedText(cell, w);

        // text (wrapped, NO overlap)
        doc.text(
          wrappedText,
          x + cellPadding,
          rowY + cellPadding + lineHeight
        );

        x += w;
      });

      currentY += rowHeight;
    });

    // outer border (same width, dynamic height)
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
        `Work Done Till Date`,
        this.formatSaudiNumber(invoicePayload.workDoneTillDate_ContractValue),
        this.formatSaudiNumber(invoicePayload.workDoneTillDate_Cumulative),
        this.formatSaudiNumber(invoicePayload.workDoneTillDate_Previous),
        this.formatSaudiNumber(invoicePayload.workDoneTillDate_Current)
      ],
      [2,
        'Advance Payment',
        this.formatSaudiNumber(invoicePayload.advancePayment_ContractValue),
        this.formatSaudiNumber(invoicePayload.advancePayment_Cumulative),
        this.formatSaudiNumber(invoicePayload.advancePayment_Previous),
        this.formatSaudiNumber(invoicePayload.advancePayment_Current)
      ],
      ['',
        'Sub Total',
        this.formatSaudiNumber(invoicePayload.subTotal_ContractValue),
        this.formatSaudiNumber(invoicePayload.subTotal_Cumulative),
        this.formatSaudiNumber(invoicePayload.subTotal_Previous),
        this.formatSaudiNumber(invoicePayload.subTotal_Current)
      ],
      [3,
        `Retention (${this.percentage.retentionPercentage}%) `,
        this.formatSaudiNumber(invoicePayload.retention_ContractValue),
        this.formatSaudiNumber(invoicePayload.retention_Cumulative),
        this.formatSaudiNumber(invoicePayload.retention_Previous),
        this.formatSaudiNumber(invoicePayload.retention_Current)
      ],
      [4,
        `Advance Recovery (${this.percentage.advanceRecoveryPercentage}%)`,
        this.formatSaudiNumber(invoicePayload.advanceRecovery_ContractValue),
        this.formatSaudiNumber(invoicePayload.advanceRecovery_Cumulative),
        this.formatSaudiNumber(invoicePayload.advanceRecovery_Previous),
        this.formatSaudiNumber(invoicePayload.advanceRecovery_Current)
      ],
      [5,
        'Other Deduction',
        this.formatSaudiNumber(invoicePayload.otherDeduction_ContractValue),
        this.formatSaudiNumber(invoicePayload.otherDeduction_Cumulative),
        this.formatSaudiNumber(invoicePayload.otherDeduction_Previous),
        this.formatSaudiNumber(invoicePayload.otherDeduction_Current)
      ],
      [6,
        `Vat @15% (${this.percentage.vatPercentage}%)`,
        this.formatSaudiNumber(invoicePayload.vat_ContractValue),
        this.formatSaudiNumber(invoicePayload.vat_Cumulative),
        this.formatSaudiNumber(invoicePayload.vat_Previous),
        this.formatSaudiNumber(invoicePayload.vat_Current)
      ],
      ['',
        'Net Payable',
        this.formatSaudiNumber(invoicePayload.netPayable_ContractValue),
        this.formatSaudiNumber(invoicePayload.netPayable_Cumulative),
        this.formatSaudiNumber(invoicePayload.netPayable_Previous),
        this.formatSaudiNumber(invoicePayload.netPayable_Current)
      ]
    ];

    // const tableData = [
    //   [1,
    //     'Work Done Till Date',
    //     invoicePayload.workDoneTillDate_ContractValue,
    //     invoicePayload.workDoneTillDate_Cumulative,
    //     invoicePayload.workDoneTillDate_Previous,
    //     invoicePayload.workDoneTillDate_Current],
    //   [2,
    //     'Advance Payment',
    //     invoicePayload.advancePayment_ContractValue,
    //     invoicePayload.advancePayment_Cumulative,
    //     invoicePayload.advancePayment_Previous,
    //     invoicePayload.advancePayment_Current],
    //   ['',
    //     'Sub Total',
    //     this.formatSaudiNumber(invoicePayload.subTotal_ContractValue),
    //     this.formatSaudiNumber(invoicePayload.subTotal_Cumulative),
    //     this.formatSaudiNumber(invoicePayload.subTotal_Previous),
    //     this.formatSaudiNumber(invoicePayload.subTotal_Current)],
    //   [3,
    //     'Retention',
    //     invoicePayload.retention_ContractValue,
    //     invoicePayload.retention_Cumulative,
    //     invoicePayload.retention_Previous,
    //     invoicePayload.retention_Current],
    //   [4,
    //     'Advance Recovery',
    //     invoicePayload.advanceRecovery_ContractValue,
    //     invoicePayload.advanceRecovery_Cumulative,
    //     invoicePayload.advanceRecovery_Previous,
    //     invoicePayload.advanceRecovery_Current],
    //   [5,
    //     'Other Deduction',
    //     invoicePayload.otherDeduction_ContractValue,
    //     invoicePayload.otherDeduction_Cumulative,
    //     invoicePayload.otherDeduction_Previous,
    //     invoicePayload.otherDeduction_Current],
    //   [6,
    //     'Vat @15%',
    //     invoicePayload.vat_ContractValue,
    //     invoicePayload.vat_Cumulative,
    //     invoicePayload.vat_Previous,
    //     invoicePayload.vat_Current],
    //   ['',
    //     'Net Payable',
    //     this.formatSaudiNumber(invoicePayload.netPayable_ContractValue),
    //     this.formatSaudiNumber(invoicePayload.netPayable_Cumulative),
    //     this.formatSaudiNumber(invoicePayload.netPayable_Previous),
    //     this.formatSaudiNumber(invoicePayload.netPayable_Current)]

    // ];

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
    const ipaName = invoicePayload.invoiceNumber + ' Invoice';
    const projectName = invoicePayload.projectName;
    const entireFileName = ipaName + "_" + projectName + "_" + "_" + generatedDate;
    doc.save(entireFileName);
    // doc.save('IPA_Report.pdf');

    // const pdfBlob = doc.output('blob');
    // const formData = new FormData();
    // formData.append('file', pdfBlob, entireFileName);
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

  formatDate(date: Date): string {
    const d = new Date(date);
    const month = ('0' + (d.getMonth() + 1)).slice(-2);
    const day = ('0' + d.getDate()).slice(-2);
    const year = d.getFullYear();
    return `${year}-${month}-${day}`; // 'YYYY-MM-DD'
  }


  //validate submit
  get hasAnyValue(): boolean {
    return this.ipaInvoiceInfo.clientName != '' && this.ipaInvoiceInfo.billingPeriod != '';
  }

  //get invoice previous values
  getInvoiceValue() {
    const projectNo: any = sessionStorage.getItem('projectNumber')
    const params = { projectNo: projectNo, invoiceType: this.invoiceType }
    this.commonService.getInvoicePreviousValues(Apiendpoint.invoicePerviousValue, params).subscribe((res: any) => {
      if (res.body) {
        this.ipaInvoiceInfo.clientName = res.body.clientName;
        this.ipaInvoiceInfo.projectName = res.body.projectName;
        this.ipaInvoiceInfo.billingPeriod = res.body.latestbillingperiod;
        this.ipaInvoiceInfo.originalContractValue = res.body.originalContractValue || 0;
        this.ipaInvoiceInfo.approvedVariationOrder = res.body.approvedVariationOrder || 0;
        this.ipaInvoiceInfo.revisedContractValue = res.body.revisedValue || 0;
        this.percentage = {
          vatPercentage: res.body.vatPercentage,
          advanceRecoveryPercentage: res.body.advanceRecoveryPercentage,
          retentionPercentage: res.body.retentionPercentage
        }
        this.updateDeduction('Retention', this.subTotalAmount, this.subTotalCurrent, this.subTotalPrevious, this.percentage.retentionPercentage);
        this.updateDeduction('Advance Recovery', this.subTotalAmount, this.subTotalCurrent, this.subTotalPrevious, this.percentage.advanceRecoveryPercentage);
        this.updateDeduction('VAT @ 15%', this.subTotalAmount, this.subTotalCurrent, this.subTotalPrevious, this.percentage.vatPercentage);
      }
    })
  }


  //calculate percentage
  calculatePercentage(totalValue: number, percentage: number) {
    return parseFloat(((totalValue * percentage) / 100).toFixed(2))
  }

  //helper function to update value
  updateDeduction(description: string, contractValue: any, currentValue: any, perviousValue: any, percentage: any) {
    let percent = parseFloat(percentage);
    const item = this.deductions.find(d => d.description === description);
    if (item) {
      item.contractValue = this.calculatePercentage(parseFloat(contractValue), percent);
      item.current = this.calculatePercentage(parseFloat(currentValue), percent);
      item.previous = this.calculatePercentage(parseFloat(perviousValue), percent);
      item.percentage = percent;
    }
  }

  updateInvoice() {
    this.updateDeduction('Retention', this.subTotalAmount, this.subTotalCurrent, this.subTotalPrevious, this.percentage.retentionPercentage);
    this.updateDeduction('Advance Recovery', this.subTotalAmount, this.subTotalCurrent, this.subTotalPrevious, this.percentage.advanceRecoveryPercentage);
    this.updateDeduction('VAT @ 15%', this.subTotalAmount, this.subTotalCurrent, this.subTotalPrevious, this.percentage.vatPercentage);
  }





}
