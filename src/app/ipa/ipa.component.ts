import { CommonModule } from '@angular/common';
import { Component, } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import autoTable, { CellInput } from 'jspdf-autotable';
import jsPDF from 'jspdf';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';


@Component({
  selector: 'app-ipa',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ipa.component.html',
  styleUrl: './ipa.component.scss'
})

export class IpaComponent {
  selectAll = false;
  headerGroups = [
    { title: 'BOQ Item Details', colspan: 4 },
    { title: 'BOQ - Contract Quantity', colspan: 3 },
    { title: 'Cumulative', colspan: 2 },
    { title: 'Previous upto IPC', colspan: 2 },
    { title: 'Current', colspan: 3 },
    // { title: 'Eligibile Qty', colspan: 0 },
    { title: 'Remaining', colspan: 0 }
  ];

  // Dynamic subheaders
  headers = [
    'BOQ Item No', 'Description', 'Unit', 'Rate',
    'Quantity', 'Rate', 'Amount',
    'Quantity', 'Amount',
    'Quantity', 'Amount',
    'Eligibile Qty', 'Quantity', 'Amount'
  ];

  // Sample dynamic data
  boqData: any[] = [];
  isFreezeGenerate: boolean = true;
  currentIPANumber: string = '';
  previousBOQData: any[] = [];
  flowStatus: number | any = 1;

  constructor(
    private commonService: CommonService,
    private toaster: ToastrService,
    private router: Router

  ) {
  }
  ngOnInit() {
    this.getIpa(false);
  }
  // Computed total for current amount
  // getTotalAmount(item: any) {
  //   return item.firCumulativeQty * item.rate;
  // }
  getTotalAmount(item: any): number {
    const qty = item.editableFirQty ?? 0;
    return qty * (item.rate ?? 0);
  }
  getIpa(isGeneratePdf: boolean) {
    const param = { projectId: sessionStorage.getItem('projectNumber') };
    this.commonService.getAllSiteEngineers(param, Apiendpoint.GetBOQQuantifyQtyforIPAGenerations)
      .subscribe((res: any) => {
        if (res) {
          this.isFreezeGenerate = res.body.canGenerateIPA;
          this.currentIPANumber = res.body.lastIPANumber;
          this.flowStatus = res.body.flowSeries
          this.boqData = (res.body.boqDetails || []).map((item: any) => ({
            ...item,
            cumulativeQty: parseFloat(item.editableFirQty) + parseFloat(item.ipaPreviousQty),
            cumulativeAmount: (parseFloat(item.editableFirQty) + parseFloat(item.ipaPreviousQty) * parseFloat(item.rate)),
            editableFirQty: parseFloat(item.ipaCurrentQty) + parseFloat(item.currentQty),
            selected: false // initialize checkbox state
          }));
          if (isGeneratePdf) {
            // setTimeout(() => {
            //   this.generateIPABill()
            // }, 1000);
            this.generateIPABill()
          }
        }
      });


  }


  // Get grand total
  getGrandTotal() {
    return this.boqData.reduce((sum, item) => sum + this.getTotalAmount(item), 0);
  }

  toggleSelectAll() {
    this.boqData.forEach(item => (item.selected = this.selectAll));
  }

  // 🔹 Handle individual checkbox toggle
  selectNonQty(event: any, i: number) {
    this.boqAmount[i].selected = event.target.checked;
  }

  // 🔹 Get only selected rows
  getSelectedItems() {
    return this.boqData.filter(item => item.selected);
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
    this.commonService.addUpdateFirMaterial(Apiendpoint.FIRIPAGeneration, payload).subscribe((res) => {
      console.log('response from ipsa', res);
      if (res.status === 400) {
        this.toaster.error(res.statusText);
        return;
      }
      if (res) {
        this.getIpa(true);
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

  // 🔹 Get total for Cumulative Amount
  getCumulativeTotal() {
    return this.boqData.reduce((sum, item) => sum + (item.ipaCummulativeQty * item.rate || 0), 0);
  }

  get cumulativeTotal(): number {
    if (!this.boqAmount || !Array.isArray(this.boqAmount)) return 0;

    return this.boqAmount.reduce((sum: number, item: any) => {
      const value = parseFloat(item.cumulativeAmount) || 0;
      return sum + value;
    }, 0);
  }

  //get total for boq amount
  get boqAmount() {
    return this.boqData.reduce((sum, item) => sum + (item.contractQty * item.rate || 0), 0)
  }

  getFirCummulative(current: any, pervious: any) {
    return (parseFloat(current) || 0) + (parseFloat(pervious) || 0)
  }

  //validation to restict current qty cannot exceed the eligible qty
  clearIfZero(item: any) {
    // When user focuses the field and value is 0, clear it
    if (parseFloat(item.editableFirQty) === 0) {
      item.editableFirQty = null;
    }
  }

  restrictQty(event: any, item: any) {
    // if (!item.selected) {
    const inputValue = parseFloat(event.target.value);
    const max = parseFloat(item.firCumulativeQty) || 0;

    // If input invalid or less than 0, set to 0
    if (isNaN(inputValue) || inputValue < 0) {
      item.editableFirQty = 0;
    }
    // If exceeds FIR cumulative, clamp it
    else if (inputValue > max) {
      item.editableFirQty = max;
    }
    else {
      item.editableFirQty = inputValue;
    }

    // Keep UI synced with model
    event.target.value = item.editableFirQty;
    // }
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
    this.boqData.forEach((val, index) => {
      if (val.editableFirQty > 0) highlightIndex.push(index);
    });

    // Prepare table data
    // const rawData = this.boqData.map(item => [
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
    //   parseFloat(item.firCumulativeQty) || '',
    //   this.getTotalAmount(item) || ''
    // ]);
    // const rawData = this.boqData.map((item, index) => [
    //   item.boqno,
    //   item.boqDescription,
    //   item.unit,
    //   item.contractQty,
    //   item.rate,
    //   item.contractQty * item.rate,
    //   highlightIndex.includes(index) ? parseFloat(item.ipaCummulativeQty) : (parseFloat(item.ipaCummulativeQty) || ''),
    //   highlightIndex.includes(index) ? (parseFloat(item.ipaCummulativeQty) * item.rate) : ((parseFloat(item.ipaCummulativeQty) * item.rate) || ''),
    //   highlightIndex.includes(index) ? parseFloat(item.ipaPreviousQty) : (parseFloat(item.ipaPreviousQty) || ''),
    //   highlightIndex.includes(index) ? (parseFloat(item.ipaPreviousQty) * item.rate) : ((parseFloat(item.ipaPreviousQty) * item.rate) || ''),
    //   highlightIndex.includes(index) ? parseFloat(item.editableFirQty) : (parseFloat(item.editableFirQty) || ''),
    //   highlightIndex.includes(index) ? this.getTotalAmount(item) : (this.getTotalAmount(item) || '')
    // ]);

    const rawData = this.boqData.map((item, index) => [
      item.boqno,
      item.boqDescription,
      item.unit,
      this.formatSaudiNumber(item.contractQty),
      this.formatSaudiNumber(item.rate),
      this.formatSaudiNumber(item.contractQty * item.rate),

      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.ipaCummulativeQty))
        : (parseFloat(item.ipaCummulativeQty) ? this.formatSaudiNumber(parseFloat(item.ipaCummulativeQty)) : ''),

      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.ipaCummulativeQty) * item.rate)
        : (parseFloat(item.ipaCummulativeQty) ? this.formatSaudiNumber(parseFloat(item.ipaCummulativeQty) * item.rate) : ''),

      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.ipaPreviousQty))
        : (parseFloat(item.ipaPreviousQty) ? this.formatSaudiNumber(parseFloat(item.ipaPreviousQty)) : ''),

      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.ipaPreviousQty) * item.rate)
        : (parseFloat(item.ipaPreviousQty) ? this.formatSaudiNumber(parseFloat(item.ipaPreviousQty) * item.rate) : ''),

      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.editableFirQty))
        : (parseFloat(item.editableFirQty) ? this.formatSaudiNumber(parseFloat(item.editableFirQty)) : ''),

      highlightIndex.includes(index)
        ? this.formatSaudiNumber(this.getTotalAmount(item))
        : (this.getTotalAmount(item) ? this.formatSaudiNumber(this.getTotalAmount(item)) : '')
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

    // autoTable(doc, {
    //   head: headers,
    //   body: data,
    //   foot: footer,
    //   startY: firstPageHeaderHeight,
    //   theme: 'grid',
    //   showHead: 'everyPage', // repeat header on every page
    //   showFoot: 'lastPage',  // footer only on last pages
    //   styles: {
    //     font: 'helvetica',
    //     fontSize: 9,
    //     cellPadding: 4,
    //     lineWidth: 0.3,
    //     lineColor: 0,
    //     halign: 'center',
    //     valign: 'middle',
    //     textColor: 0,
    //     fillColor: 255
    //   },
    //   headStyles: { fillColor: [220, 220, 220], fontStyle: 'bold' },
    //   footStyles: { fillColor: [240, 240, 240], fontStyle: 'bold' },
    //   columnStyles: {
    //     2: { cellWidth: 200, halign: 'left' }
    //   },
    //   margin: { left: marginHorizontal, right: marginHorizontal, top: 10 },

    //   didParseCell: (dataArg) => {
    //     if (dataArg.section === 'body' && highlightIndex.includes(dataArg.row.index)) {
    //       // dataArg.cell.styles.fillColor = [255, 243, 205]; // highlight rows
    //       dataArg.cell.styles.fontStyle = 'bold'
    //     }
    //   },

    //   didDrawPage: (dataArg) => {
    //     const currentPage = dataArg.pageNumber;
    //     const totalPages = doc.getNumberOfPages();

    //     // Draw logos & title on first page only
    //     if (firstPage) {
    //       doc.addImage(leftLogo, 'PNG', marginHorizontal, 30, 70, 45);
    //       doc.addImage(rightLogo, 'PNG', pageWidth - marginHorizontal - 70, 30, 70, 45);
    //       doc.setFont('helvetica', 'bold');
    //       doc.setFontSize(16);
    //       doc.text(this.currentIPANumber, pageWidth / 2, 55, { align: 'center' });
    //       firstPage = false;
    //     }

    //     // Footer: page number + generated date
    //     doc.setFontSize(10);
    //     doc.setFont('helvetica', 'normal');
    //     doc.text(`Page ${currentPage} of ${totalPages}`, pageWidth - marginHorizontal, pageHeight - 10, { align: 'right' });
    //     doc.text(`Generated on: ${generatedDate}`, marginHorizontal, pageHeight - 10);
    //   }
    // });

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


  generateInvoice() {
    this.router.navigate(['/ipa-summary'], {
      state: {
        invoiceType: 'IPA',
        projectName: sessionStorage.getItem('projectName'),
        projectNumber: sessionStorage.getItem('projectNumber'),
        ipaNo: this.currentIPANumber,
        ipaDate: new Date(),
        boqContractTotal: this.boqAmount,
        boqPerviousTotal: this.getPreviousTotal(),
        boqCurrentTotal: this.getGrandTotal()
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



  //#region New Implements

  isShowDialog: boolean = false;
  boqFirList: any[] = [
    { firNo: 'FIR 01', firQty: 500 },
    { firNo: 'FIR 02', firQty: 100 },
    { firNo: 'FIR 03', firQty: 250 },
    { firNo: 'FIR 04', firQty: 100 },
  ];


  //open boq fir dialog box
  openDialogBox() {
    this.isShowDialog = !this.isShowDialog
  }

  //cancel dialog box
  cancelDialog() {
    this.isShowDialog = !this.isShowDialog
  }


  //update boq eligible quantity
  updateEligibleQty() {

  }



  //#endregion


















}
