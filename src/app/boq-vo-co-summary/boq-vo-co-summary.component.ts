import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import * as XLSX from 'xlsx';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';

@Component({
  selector: 'app-boq-vo-co-summary',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './boq-vo-co-summary.component.html',
  styleUrl: './boq-vo-co-summary.component.scss'
})
export class BoqVoCoSummaryComponent implements OnInit {

  tableHeaders: string[] = ["Record No", "Date of Creation", "BOQ No", "Scope/Description", "VO Details", "Contract Qty", "Revised Qty", "Rate", "Amount", 'Status'];
  summaryData: any[] = [];

  constructor(private datePipe: DatePipe, private commonService: CommonService) { }

  ngOnInit(): void {
    this.getBoqSummary();
  }

  //get all boq variation order summary
  getBoqSummary() {
    const projectNo  = sessionStorage.getItem('projectNumber') || ''
    this.commonService.getVariationOrderSummary(Apiendpoint.variationOrderSummary, projectNo).subscribe((res: any) => {
      console.log(res)
      this.summaryData = res.body.details.length ? res.body.details : [];
    })
  }

  //get all cummulative amount
  get cummulativeAmount() {
    const amount = this.summaryData.reduce((acc, item) => {
      return acc + (item.revisedTotalCost || 0);
    }, 0);
    return amount
  }

  //#region Export Excel

  // Export Summary Table data to Excel
  exportSummaryData() {
    if (this.summaryData.length === 0) {
      alert('No Data Avaiable to Export.');
      return;
    }
    const exportData: any[] = [];
    this.summaryData.forEach((summaryData: any) => {
      const rowData: any = {
        'Record No': summaryData.id,
        'Date of Creation': this.datePipe.transform(summaryData?.createdDate, 'dd-MM-yyyy'),
        'BOQ No': summaryData.boqNo,
        'Scope/Description': summaryData.scopeEnglish,
        'VO Details': summaryData.voDetails,
        'Contract Qty': summaryData.contractQty,
        'Revised Qty': summaryData.revisedTotalQty || 0,
        'Rate': summaryData.perUnitPriceAfterDiscount || 0,
        'Amount': summaryData.revisedTotalCost || 0,
        'Status': summaryData.status || '-',
      }
      exportData.push(rowData);
    })
    this.exportXLSheet(exportData, "BOQ Variation Order Summary", "Variation_Order_Summary")
  }

  exportXLSheet(exportData: any, sheetName: string, fileName: string) {
    if (!exportData.length) {
      alert('No data available to export.');
      return;
    }

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);

    // 🔹 Auto-fit column widths
    const colWidths = Object.keys(exportData[0] || {}).map(key => ({
      wch: Math.max(
        key.length, // header length
        ...exportData.map((row: any) => (row[key] ? row[key].toString().length : 0))
      ) + 2
    }));

    worksheet['!cols'] = colWidths;

    // 🔹 Create workbook and export
    const workbook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    XLSX.writeFile(workbook, `${fileName}.xlsx`);
  }

  //#endregion

}
