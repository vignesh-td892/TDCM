import { Component } from '@angular/core';
import { MirService } from '../services/mir.service';
import { Apiendpoint } from '../api/apiendpoint';
import { FirService } from '../services/fir.service';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CommonService } from '../services/common.service';

@Component({
  selector: 'app-task-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './task-page.component.html',
  styleUrl: './task-page.component.scss'
})
export class TaskPageComponent {
  mirDetails: any[] = [];
  firDetails: any[] = [];
  mirchildDetails: any[] = [];
  role: any;
  projectNumber: any;
  truncatedRow: { [key: number]: boolean } = {};
  truncatedFirBoqRow: { [key: number]: boolean } = {};
  truncateLimit: number = 40;
  currentTab: string = 'mir';
  ipcDataCollection: any[] = [];
  columnWidths = [90, 85, 90, 100, 120, 120, 120, 120, 120, 120, 120];
  columnWrapIndex: number[] = [6, 8, 9, 10];
  constructor(private mirService: MirService,
    private firService: FirService,
    private router: Router,
    private commonservice: CommonService
  ) {

  }
  ngOnInit() {
    this.role = sessionStorage.getItem('roleName');
    this.projectNumber = sessionStorage.getItem('projectNumber')
    // this.fetchAllMir();
    this.getCount();
    this.getIpcData()
    // this.fetchAllFir();
  }
  getCount() {
    const param = { projectId: this.projectNumber };
    this.commonservice.getAllSiteEngineers(param, Apiendpoint.MIRClientStatusCountandFIRClientStatusCount).subscribe((res) => {
      this.mirDetails = res.body.mirunQuantified;
      this.firDetails = res.body.firunQuantified;
      console.log(res, 'fir data')
    })
  }



  fetchAllMir(): void {
    const params = {
      status: 'e', // Use the activeStatusCode directly
      mirNoSearchText: ''
    };

    this.mirService.getAllMir(params, Apiendpoint.getAllMIR).subscribe((res) => {
      if (res.body?.mirDetails && Array.isArray(res.body.mirDetails)) {

        // Filter only items with status 'a' or 'b'
        this.mirDetails = res.body.mirDetails
          .filter((mir: any) => mir.clientApprovalStatus === 'C' || mir.clientApprovalStatus === 'B')
          .map((mir: any) => {
            // Map and include grnLine_Item as mirchilddetails
            if (Array.isArray(mir.mirgrnlinesInputDto)) {
              mir.mirchilddetails = mir.mirgrnlinesInputDto.map((line: any) => line.grnLine_Item).flat();
            } else {
              mir.mirchilddetails = [];
            }
            return mir;
          });

      } else {

        this.mirDetails = [];
      }
    }, (error) => {
      this.mirDetails = []; // Clear the data on error
    });
  }
  toggleExpand(item: any) {
    item.isExpanded = !item.isExpanded;
  }

  viewDetails(item: any) {
  }
  fetchAllFir() {
    const params = {
      status: 'e',
      firNoSearchText: ''
    };

    this.firService.getAllFir(params, Apiendpoint.getAllFIR).subscribe((res) => {

      if (res.body?.firunQuantified && Array.isArray(res.body.firunQuantified)) {
        // Filter items where clientApprovalStatus is 'A' or 'B'
        console.log(res.body.firunQuantified)
        this.firDetails = res.body.firunQuantified
          .filter((mir: any) => mir.clientApprovalStatus === 'C' || mir.clientApprovalStatus === 'B')
          .map((mir: any) => ({
            ...mir,
            expanded: false, // To toggle child rows
            selected: false, // For checkbox selection
            childTables: {
              mirChildDetails: Array.isArray(mir.mirgrnlinesInputDto)
                ? mir.mirgrnlinesInputDto.map((line: any) => line.grnLine_Item).flat() // Handle child rows
                : [],
              mirUpload: mir.mirAttachmentUpload || [], // Handle additional child rows
            }
          }));

      } else {
        this.firDetails = []; // Ensure the variable is defined to avoid UI errors
      }
    }, (error) => {
      this.firDetails = []; // Clear data on error
    });
  }

  Quntified(item: any, type: any) {
    if (type == 'mir') {
      this.router.navigate(['/taskmircalc'], { state: { mirDetails: item } });

    } else {
      this.router.navigate(['/taskfircalc'], { state: { firDetails: item } });

    }

    // this.router.navigateByUrl('/mirtaskpage');
  }

  truncateBoqDes(index: number, event: MouseEvent) {
    this.truncatedFirBoqRow[index] = !this.truncatedFirBoqRow[index];
    event.stopPropagation();
  }

  //switch the task pages
  tabChange(page: string) {
    this.currentTab = page;
  }

  showTruncateValue(i: number, event: any) {
    this.truncatedRow[i] = !this.truncatedRow[i];
    event.stopPropagation();
  }


  //#region IPC Task

  //get task management for ipc data
  getIpcData() {
    const projectNo = sessionStorage.getItem('projectNumber')
    this.commonservice.getIpcForTask(Apiendpoint.getIpcTaskManagement, projectNo).subscribe((res: any) => {

      this.ipcDataCollection = res.body.data.map((invoice: any) => {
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
      console.log(this.ipcDataCollection)
    })
  }

  formatDate(date: Date): string {
    const d = new Date(date);
    const month = ('0' + (d.getMonth() + 1)).slice(-2);
    const day = ('0' + d.getDate()).slice(-2);
    const year = d.getFullYear();
    return `${year}-${month}-${day}`; // 'YYYY-MM-DD'
  }


  //Dynamic headers for  on ipa / ipc invoice
  get headers(): string[] {
    const type = 'IPA';
    return [
      `${type} No.`,
      'Date',
      `${type} Reference`,
      'Period',
      'Contract Amount',
      'Gross Valuation',
      `VAT On Approved ${type} Amount`,
      'Total Amount',
      'Retention / Penalties / Other Deductions',
      'Advance Recovery',
      'Net Payable'
    ];
  }

  navigateToIpc(){
    this.router.navigateByUrl('/ipc')
  }
  //#endregion
}
