import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import autoTable, { CellInput } from 'jspdf-autotable';
import jsPDF from 'jspdf';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';

@Component({
  selector: 'app-ipc',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ipc.component.html',
  styleUrl: './ipc.component.scss'
})
export class IpcComponent {
  selectAll = false;
  headerGroups = [
    { title: 'BOQ Item Details', colspan: 3 },
    { title: 'BOQ - Contract Quantity', colspan: 3 },
    { title: 'Cumulative', colspan: 2 },
    { title: 'Previous upto IPC', colspan: 2 },
    { title: 'Current', colspan: 2 },
    { title: 'Remaining', colspan: 0 }
  ];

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
  isFreezeGenerate: boolean = true;
  currentIPCNumber: string = '';
  previousBoqData: any[] = [];
  flowStatus: number | any = 1;

  constructor(
    private commonService: CommonService,
    private toaster: ToastrService,
    private router: Router

  ) {
  }
  ngOnInit() {
    this.getIpcGeneration(false);

  }


  //#region IPC Data

  getIpcGeneration(isGenerate: boolean) {
    const projectId = sessionStorage.getItem('projectNumber')?.toString();
    this.commonService.getAllIpcGeneration(Apiendpoint.GetBoqForIPC, projectId).subscribe((res: any) => {
      if (res.body) {
        this.currentIPCNumber = res.body.lastIPCNumber;
        this.isFreezeGenerate = res.body.canGenerateIPC;
        this.flowStatus = res.body.flowSeries
        this.boqData = (res.body.boqDetails || []).map((item: any) => ({
          ...item,
          // editableFirQty: item[this.ipcCurrentQty],
          editableFirQty: item.ipcCurrentQty,
          baseIpaCurrentQty: item.ipcCurrentQty,
          //  parseFloat(item.ipaCurrentQty) || parseFloat(item.ipcCurrentQty),
          selected: false
        }));
        if (isGenerate) {
          // setTimeout(() => {
          //   this.generateIPCBill()
          // }, 500)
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
    // const selectedItems = this.getSelectedItems();
    const payload = this.boqData.map(item => ({
      boqNo: item.boqno,
      ipcCurrentQty: item.editableFirQty.toString(),
      projectNo: sessionStorage.getItem('projectNumber')
    }));
    this.commonService.addUpdateFirMaterial(Apiendpoint.FIRIPCGeneration, payload).subscribe((res) => {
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
    this.boqData.forEach((val, index) => {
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

    const rawData = this.boqData.map((item, index) => [
      item.boqno,
      item.boqDescription,
      item.unit,
      this.formatSaudiNumber(item.contractQty),
      this.formatSaudiNumber(item.rate),
      this.formatSaudiNumber(item.contractQty * item.rate),
      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.ipcCummulativeQty))
        : (parseFloat(item.ipcCummulativeQty) ? this.formatSaudiNumber(parseFloat(item.ipcCummulativeQty)) : ''),
      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.ipcCummulativeQty) * item.rate)
        : (parseFloat(item.ipcCummulativeQty) ? this.formatSaudiNumber(parseFloat(item.ipcCummulativeQty) * item.rate) : ''),
      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.ipcPreviousQty))
        : (parseFloat(item.ipcPreviousQty) ? this.formatSaudiNumber(parseFloat(item.ipcPreviousQty)) : ''),
      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.ipcPreviousQty) * item.rate)
        : (parseFloat(item.ipcPreviousQty) ? this.formatSaudiNumber(parseFloat(item.ipcPreviousQty) * item.rate) : ''),
      highlightIndex.includes(index)
        ? this.formatSaudiNumber(parseFloat(item.editableFirQty))
        : (parseFloat(item.editableFirQty) ? this.formatSaudiNumber(parseFloat(item.editableFirQty)) : ''),
      highlightIndex.includes(index)
        ? this.formatSaudiNumber(this.getTotalAmount(item))
        : (this.getTotalAmount(item) ? this.formatSaudiNumber(this.getTotalAmount(item)) : '')
    ]);


    // Highlight rows where ipaCurrentQty > 0


    const data = rawData.map((row, i) => [i + 1, ...row]);

    // Footer totals
    const sum = (index: number) =>
      rawData.reduce((a, b) => a + (parseFloat(String(b[index]).replace(/,/g, '')) || 0), 0);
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
    this.router.navigate(['/ipa-summary'], {
      state: {
        invoiceType: 'IPC',
        projectName: sessionStorage.getItem('projectName'),
        projectNumber: sessionStorage.getItem('projectNumber'),
        ipaNo: this.currentIPCNumber,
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


}
