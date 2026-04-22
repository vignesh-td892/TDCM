import { Component, TemplateRef, ViewChild } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';
import { FirService } from '../services/fir.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UserService } from '../services/user.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-qs-report',
  standalone: true,
  imports: [CommonModule,FormsModule,ReactiveFormsModule],
  templateUrl: './qs-report.component.html',
  styleUrl: './qs-report.component.scss'
})
export class QsReportComponent {
  assignedTasks: any[] = [];
  completedTasks: any[] = [];
  mirDetails: any[] = [];
  currentPage: number = 1; // Current page
  itemsPerPage: number = 5; // Number of items per page
  pageSizes: number[] = [5, 10, 15, 20]; 
  selectedFIR: any = null;
  isModalOpen = false;
  approvedQty = 0;
  expandedIndex: number | null = null;
  loggedInUserId:any;
  statusA:any;
  statusB:any;
  statusC:any;
  statusD:any;
  selectedRows: any[] = [];
  selectedRowIds: Set<any> = new Set();
  selectAllChecked: boolean = false;
  
  @ViewChild('modalTemplate') modalTemplate!: TemplateRef<any>;
  constructor(private firService:FirService,private userService:UserService){

  }
  ngOnInit(){
   this.fetchAllFir();
   this.fetchFirbasedonStatus();
   this.userService.user$.subscribe(user => {
     this.loggedInUserId= user.id;
  });
  
  }
fetchAllFir() {
  const params = {
    status: 'A', //f//
    firNoSearchText: '',
    QSStatus:''
  };
  this.firService.getAllFir(params,Apiendpoint.getAllFIR).subscribe((res)=>{
    this.assignedTasks = res.body.mirDetails || [];
  })



}

totalPages(): number {
  return Math.ceil(this.completedTasks.length / this.itemsPerPage);
}

setPage(page: number): void {
  if (page >= 1 && page <= this.totalPages()) {
    this.currentPage = page;
  }
}
onRowSelect(parent: any,event:any) {
  // this.selectedName = activityData.createdBy.split(' - ')[1]?.trim();
  const isChecked = (event.target as HTMLInputElement).checked;

    if (isChecked) {
      this.selectedRows.push(parent);
      this.selectedRowIds.add(parent.id);
    } else {
      this.selectedRows = this.selectedRows.filter(row => row !== parent);
      this.selectedRowIds.delete(parent.id);
      this.selectAllChecked = false; // Uncheck "Select All" if any row is unselected
    }

    // Check if all rows on the current page are selected
    const currentPageData = this.getPaginatedData();
    this.selectAllChecked = currentPageData.every(row => this.selectedRowIds.has(row.id));
}
isRowSelected(parent: any): boolean {
  return this.selectedRowIds.has(parent.id);
}

prevPage(): void {
  if (this.currentPage > 1) {
    this.currentPage--;
  }
}

nextPage(): void {
  if (this.currentPage < this.totalPages()) {
    this.currentPage++;
  }
}

updatePageSize(): void {
  this.currentPage = 1; // Reset to the first page on page size change
}
closeModal() {
  this.isModalOpen = false; // Close the modal
  this.selectedFIR = null; // Clear the selected FIR details
}
onStatusChange(val:string){
  
  const params = {
    status: 'A', //f//
    firNoSearchText: '',
    QSStatus:''
  };
 if(val){
  const params = {
    status: val, //f//
    firNoSearchText: '',
    QSStatus:''
  };
  this.firService.getAllFir(params,Apiendpoint.getAllFIR).subscribe((res)=>{
    this.completedTasks = res.body.mirDetails || [];
  })

 }else{
  this.firService.getAllFir(params,Apiendpoint.getAllFIR).subscribe((res)=>{
    this.completedTasks = res.body.mirDetails || [];
  })
 }
}
openViewModal(firDetails: any) {
  
    this.selectedFIR = firDetails; // Assign the FIR details to the selectedFIR object
    this.isModalOpen = true; // Open the modal
  }
 getPaginatedData(val?:any): any[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    if(val == 'assigned'){
      return this.assignedTasks.slice(startIndex, endIndex);

    }else{
    return this.completedTasks.slice(startIndex, endIndex);
      
    }
  }
  onConfirm(): void {
    this.closeModal();
  }
  changePage(page: number) {
    this.currentPage = page;
    this.expandedIndex = null; // Close any expanded rows when changing pages
  }
toggleChildRows(index: number): void {
  this.expandedIndex = this.expandedIndex === index ? null : index;
}
fetchFirbasedonStatus(){
  const params = {
    status: 'A',
    firNoSearchText: '',
    QSStatus:''
  };
  this.firService.getAllFir(params,Apiendpoint.getAllFIR).subscribe((res)=>{
    this.completedTasks= res.body.mirDetails || [];
  })
}
updateFirApprovalQty(){
  
  const reqestbody = {
    firId: this.selectedFIR.id,
    roleId: '7',
    qsApprovalQty:this.approvedQty,
    updatedBy:String(this.loggedInUserId),
  }
  
  this.firService.updateFIR(reqestbody,Apiendpoint.updateFir).subscribe((res)=>{
  })
}
onTabChange(tab: string): void {
  if (tab === 'assigned') {
    this.fetchAllFir();
    this.getPaginatedData('assinged')
  } else if (tab === 'completed') {
    this.fetchFirbasedonStatus();
    this.getPaginatedData('unassigned')
  }
}

selectAll(event:any): void {
  const currentPageData = this.getPaginatedData();

    if (this.selectAllChecked) {
      currentPageData.forEach(parent => this.selectedRowIds.delete(parent.id));
      this.selectedRows = this.selectedRows.filter(row => !currentPageData.includes(row));
    } else {
      currentPageData.forEach(parent => {
        if (!this.selectedRowIds.has(parent.id)) {
          this.selectedRowIds.add(parent.id);
          this.selectedRows.push(parent);
        }
      });
    }

    this.selectAllChecked = !this.selectAllChecked;
}
// exportSelectedData(): void {
//     if (!this.selectedRows || this.selectedRows.length === 0) {
//       alert('No rows selected for export.');
//       return;
//     }
  
//     const exportData: any[] = [];
    
//     this.selectedRows.forEach(row => {
//       // Extract fiR_Line data
//       if (row.fiR_Line && row.fiR_Line.length > 0) {
//         row.fiR_Line.forEach((child: { firId: any; mirNo: any; approvedQty: any; itemCode: any; itemDescription: any; uom: any; }) => {
//           exportData.push({
//             'BOQ No': row.boqNo,
//             'Created By': row.createdBy,
//             'Description': row.shortDescription,
//             'Division': row.divisions,
//             'FIR ID': child.firId,
//             'MIR No': child.mirNo,
//             'Approved Qty': child.approvedQty,
//             'Item Code': child.itemCode,
//             'Item Description': child.itemDescription || 'N/A',
//             'Unit of Measure': child.uom || 'N/A',
//           });
//         });
//       } else {
//         exportData.push({
//           'BOQ No': row.boqNo,
//           'Created By': row.createdBy,
//           'Description': row.shortDescription,
//           'Division': row.divisions,
//           'FIR ID': 'N/A',
//           'MIR No': 'N/A',
//           'Approved Qty': 'N/A',
//           'Item Code': 'N/A',
//           'Item Description': 'N/A',
//           'Unit of Measure': 'N/A',
//           'Attachment File Name': 'N/A',
//           'Attachment File Location': 'N/A',
//         });
//       }
  
//       // Extract firAttachmentUpload data
//       if (row.firAttachmentUpload && row.firAttachmentUpload.length > 0) {
//         row.firAttachmentUpload.forEach((attachment: { firId: any; fileName: any; fileLocation: any; }) => {
//           exportData.push({
//             'Attachment File Name': attachment.fileName || 'N/A',
//             'Attachment File Location': attachment.fileLocation || 'N/A',
//           });
//         });
//       }
//       if (row.firDrawingUpload && row.firDrawingUpload.length > 0) {
//         row.firDrawingUpload.forEach((drawing: { mtoReferenceCode: any; shortDescription: any; system: any;qsApprovalDate:any }) => {
//           exportData.push({
//             'QS Approval Date':drawing.qsApprovalDate,
//             'Mto Reference Code': drawing.mtoReferenceCode || 'N/A',
//             'Short Description': drawing.shortDescription || 'N/A',
//           });
//         });
//       }
//     });
//   //console.log('exper',exportData)
//     // Create a worksheet
//     const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
  
//     // Create a workbook and add the worksheet
//     const workbook: XLSX.WorkBook = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(workbook, worksheet, 'Selected Data');
  
//     // Generate file name dynamically using the first selected row's BOQ number
//     const firstBoqNo = this.selectedRows[0]?.boqNo || 'export';
//     const fileName = `${firstBoqNo}_data.xlsx`;
  
//     // Export to Excel file
//     XLSX.writeFile(workbook, fileName);
//   }
exportSelectedData(): void {
  if (!this.selectedRows || this.selectedRows.length === 0) {
    alert('No rows selected for export.');
    return;
  }

  const exportData: any[] = [];

  this.selectedRows.forEach(row => {
    // Process fiR_Line data
    if (row.fiR_Line && row.fiR_Line.length > 0) {
      row.fiR_Line.forEach((child: { firId: any; mirNo: any; approvedQty: any; itemCode: any; itemDescription: any; uom: any; }) => {
        const rowData: any = {
          'BOQ No': row.boqNo,
          'Created By': row.createdBy,
          'Description': row.shortDescription,
          'Division': row.divisions,
          'FIR ID': child.firId,
          'MIR No': child.mirNo,
          'Approved Qty': child.approvedQty,
          'Item Code': child.itemCode,
          'Item Description': child.itemDescription || 'N/A',
          'Unit of Measure': child.uom || 'N/A',
        };

        // Add firAttachmentUpload data to the same row
        if (row.firAttachmentUpload && row.firAttachmentUpload.length > 0) {
          const attachment = row.firAttachmentUpload[0]; // Take the first attachment
          rowData['Attachment File Name'] = attachment.fileName || 'N/A';
          rowData['Attachment File Location'] = attachment.fileLocation || 'N/A';
        } else {
          rowData['Attachment File Name'] = 'N/A';
          rowData['Attachment File Location'] = 'N/A';
        }

        // Add firDrawingUpload data to the same row
        if (row.firDrawingUpload && row.firDrawingUpload.length > 0) {
          const drawing = row.firDrawingUpload[0]; // Take the first drawing
          rowData['QS Approval Date'] = drawing.qsApprovalDate || 'N/A';
          rowData['Mto Reference Code'] = drawing.mtoReferenceCode || 'N/A';
          rowData['Short Description'] = drawing.shortDescription || 'N/A';
        } else {
          rowData['QS Approval Date'] = 'N/A';
          rowData['Mto Reference Code'] = 'N/A';
          rowData['Short Description'] = 'N/A';
        }

        exportData.push(rowData);
      });
    } else {
      // No fiR_Line data, add only row-level data
      const rowData: any = {
        'BOQ No': row.boqNo,
        'Created By': row.createdBy,
        'Description': row.shortDescription,
        'Division': row.divisions,
        'FIR ID': 'N/A',
        'MIR No': 'N/A',
        'Approved Qty': 'N/A',
        'Item Code': 'N/A',
        'Item Description': 'N/A',
        'Unit of Measure': 'N/A',
        'Attachment File Name': 'N/A',
        'Attachment File Location': 'N/A',
        'QS Approval Date': 'N/A',
        'Mto Reference Code': 'N/A',
        'Short Description': 'N/A',
      };

      exportData.push(rowData);
    }
  });


  // Create a worksheet
  const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);

  // Create a workbook and add the worksheet
  const workbook: XLSX.WorkBook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Selected Data');

  // Generate file name dynamically using the first selected row's BOQ number
  const firstBoqNo = this.selectedRows[0]?.boqNo || 'export';
  const fileName = `${firstBoqNo}_data.xlsx`;

  // Export to Excel file
  XLSX.writeFile(workbook, fileName);
}

}

