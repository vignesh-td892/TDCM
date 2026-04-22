import { CommonModule, NgFor } from '@angular/common';
import { Component, ElementRef, ViewChild } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';
import { ApiService } from '../services/api.service';
import { auth } from '../utils';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, Router } from '@angular/router';
import { trigger, style, animate, transition } from '@angular/animations';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MirService } from '../services/mir.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { FirService } from '../services/fir.service';

@Component({
  selector: 'app-fir',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgFor],
  templateUrl: './fir.component.html',
  styleUrl: './fir.component.scss',
  animations: [
    trigger('modalAnimation', [
      transition(':enter', [ // Enter Animation
        style({ opacity: 0, transform: 'scale(0.9)' }), // Start state
        animate('300ms ease-out', style({ opacity: 1, transform: 'scale(1)' })) // End state
      ]),
      transition(':leave', [ // Leave Animation
        animate('200ms ease-in', style({ opacity: 0, transform: 'scale(0.9)' })) // End state
      ])
    ])
  ]
})
export class FirComponent {
  boqList: any;
  activityList: any;
  selectedAttachments: number[] = [];

  // ------------------- Booleans ------------------- //
  showModal: boolean = false;
  dropdownOpen = false;
  isDropdownVisible: boolean = false;
  activeStatusCode: number = 2; // Example value
  tableHeaders: string[] = [
    'MIR ID',
    'Issued FIR No',
    'Revision No',
    'Created User',
    'Created Date',
    'Description',
    'boqNo',//unit, submission date, response date removed columns
    'Mto ReferenceCode',
    'Action'
  ];

  childHeaders: string[] = ['Id','FIR Id', 'File Name', 'File Location', 'Created Date','Created By'];
  grandChild:string[] = ['Id','FIR Id', 'Attachment Type Id', 'Attachment Type Name', 'File Name', 'Updated Date','Updated By']
  pageSize: number = 5; // Default entries per page
  pageSizes: number[] = [5, 10, 20, 50]; // Options for entries per page
  currentPage: number = 1; // Default current page
  sortColumn: number | null = null; // For sorting
  sortDirection: 'asc' | 'desc' = 'asc'; // Sorting direction

  mirDetails: any[] = [];
  boqListDropdown:any;
  siteEngineerList:any;
  filteredmirDetails:any[]=[];
  selectedItems:any[]=[];
  modalData:any;
  showFilters:boolean = false;
  filterForm!: FormGroup;

  @ViewChild('dropdownMenuButton') dropdownButton!: ElementRef;
  @ViewChild('dropdownMenu') dropdownMenu!: ElementRef;


  constructor(private apiSer: ApiService, private router: Router,
    private mirService:MirService,private fb:FormBuilder,private firService:FirService
  ) {
    this.filterForm = this.fb.group({
      boqNo: [''],// Control for filter form
    });
  }


  ngOnInit(): void {
    // this.onBoqChange();
    this.setActiveTab(2);
    this.fetchAllFir();
  }



  // Method to toggle the dropdown visibility
  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  resetFilterForm() {
    this.filterForm.reset({
      boqNo: '',

    });
    this.filterMirDetails();

  }
  getStatusClass(status: string): string {
    switch (status) {
      case 'A':
      case 'B':
      case 'C':
        return 'approved';
      case 'D':
        return 'rejected';
      case '':
        return 'progress';
      default:
        return 'Unknown Status';
    }
  }

  getClientApprovalStatus(status: string): string {
    switch (status) {
      case 'A':
      case 'B':
      case 'C':
        return 'Approved';
      case 'D':
        return 'Rejected';
      case '':
        return 'In Progress';
      default:
        return 'Unknown Status';
    }
  }
  openModal() {
    this.showModal = true;
  }

  // Method to close the modal
  closeModal() {
    this.showModal = false;
  }
  selectAll(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    //console.log('checken',checked);
    this.mirDetails.forEach((mir) => {(mir.selected = checked);
      if(mir.selected){
        this.selectedItems.push(mir);
      }
    });
    //console.log('mir checked',this.mirDetails);
  }
  isAnySelected(): boolean {
    const selected = this.mirDetails.some(activityData => activityData.selected);
    //console.log('selec',selected);
    return selected;
  }

  viewEmployeeData(id: number, mode: string): void {
    //console.log('is data',id);
    this.firService.getViewActivity(id,Apiendpoint.getFirById).subscribe({next:(res)=>{
      //console.log('response',res);
      this.modalData = res.body.mirDetails[0];
      //console.log('modal dtae',this.modalData)
    },error(err) {

    },
  })
    this.openModal();
    //console.log(`View/Edit Employee with ID: ${id}, Mode: ${mode}`);
  }
  toggleFilters() {
    this.showFilters = !this.showFilters;
  }

  logout() {
    sessionStorage.removeItem(auth.tdcmToken);
    this.router.navigate(['/login']);
  }
  getPaginatedData(): any[] {
    // Implement pagination logic
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    const data = this.filteredmirDetails.slice(startIndex, endIndex);
    //console.log('paginsted',data);
    return data;
  }

  sortTable(columnIndex: number,header:any) {
    
    if(header == 'Action'){
      return;
    }
    if (this.sortColumn === columnIndex) {
      // If the same column is clicked, toggle the sort direction
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      // Otherwise, set the new column to sort and default to ascending
      this.sortColumn = columnIndex;
      this.sortDirection = 'asc';
    }

    // Sorting logic based on column type (string, number, or date)
    this.filteredmirDetails.sort((a, b) => {
      const valueA = Object.values(a)[columnIndex];
      const valueB = Object.values(b)[columnIndex];

      // Handle null or undefined values
      if (valueA == null) return this.sortDirection === 'asc' ? -1 : 1;
      if (valueB == null) return this.sortDirection === 'asc' ? 1 : -1;

      let comparison = 0;
      if (typeof valueA === 'string' && typeof valueB === 'string') {
        comparison = valueA.localeCompare(valueB);
      } else if (typeof valueA === 'number' && typeof valueB === 'number') {
        comparison = valueA - valueB;
      } else if (valueA instanceof Date && valueB instanceof Date) {
        comparison = valueA.getTime() - valueB.getTime(); // For date comparison
      }

      return this.sortDirection === 'asc' ? comparison : -comparison;
    });

  }
  setActiveTab(statusCode: number) {
    
    //console.log('sratat',statusCode);
    this.activeStatusCode = statusCode;
    //console.log('sratat',this.activeStatusCode);
    this.filterMirDetails();  // Update filtered data when switching tabs
  }
  // filterMirDetails() {
  //   if (this.activeStatusCode === 2) {
  //     // Approved tab: Show all items (or based on approval logic)
  //     this.filteredmirDetails = this.mirDetails;
  //   } else if (this.activeStatusCode === 1) {
  //     // Rejected tab: Show only items with clientApprovalStatus === 'd'
  //     this.filteredmirDetails = this.mirDetails.filter(item => item.clientApprovalStatus !== 'd');
  //   }else if (this.activeStatusCode === 3) {
  //     // Rejected tab: Show only items with clientApprovalStatus === 'd'
  //     this.filteredmirDetails = this.mirDetails.filter(item => item.clientApprovalStatus === 'd');
  //   }
  //   this.currentPage = 1;
  // }
  filterMirDetails() {
    let filteredData = [...this.mirDetails];

    if (this.activeStatusCode === 2) {
      // Approved tab: Show all items (or based on approval logic)
      filteredData = filteredData.filter(item => item.clientApprovalStatus !== 'd');
    } else if (this.activeStatusCode === 1) {
      // Rejected tab: Show only items with clientApprovalStatus !== 'd'
      filteredData = filteredData.filter(item => item.clientApprovalStatus !== 'd');
    } else if (this.activeStatusCode === 3) {
      // Show only items with clientApprovalStatus === 'd'
      filteredData = filteredData.filter(item => item.clientApprovalStatus === 'd');
    }
    //console.log('itemm',filteredData);
    // Filter based on GRN No if it's selected
    if (this.filterForm.get('boqNo')?.value) {
      const Search: any[] = [];
      const selectedboqNo = this.filterForm.get('boqNo')?.value;
      filteredData.forEach(item => {
        //console.log('itemm',item);
        // Check if mirgrnlinesInputDto exists and is an array
        if (item) {
          if(item.boqNo === selectedboqNo){
            Search.push(item);
          }
          // Iterate over mirgrnlinesInputDto array
        }
      });

    //console.log('search dtaa',Search);
      filteredData = Search;
    }

    // Update filtered data and reset pagination
    this.filteredmirDetails = filteredData;
    this.currentPage = 1; // Reset to the first page after filtering
  }

  toggleExpand(index: number): void {
    this.getPaginatedData()[index].expanded = !this.getPaginatedData()[index].expanded;
    // this.mirDetails[index].expanded = !this.mirDetails[index].expanded;
}

fetchAllFir() {
  const params = {
    status: 'e',
    firNoSearchText: ''
  };

  this.firService.getAllFir(params, Apiendpoint.getAllFIR).subscribe((res) => {
    //console.log('Full response:', res.body);

    if (res.body?.mirDetails && Array.isArray(res.body.mirDetails)) {
      this.mirDetails = res.body.mirDetails.map((mir: any) => ({
        ...mir,
        expanded: false, // To toggle child rows
        selected: false, // For checkbox selection
        childTables: {
          firUpload: mir.firAttachmentUpload || [], // Handle child rows
          firDrawing: mir.firDrawingUpload || [],
                // Handle grandchild rows
        }
      }));
      //console.log('thiss',this.mirDetails);
  this.populateDropdown(this.mirDetails);


      // this.siteEngineerList = this.mirDetails.map()
      this.filterMirDetails();
    } else {
      //console.error('mirDetails is missing or not an array:', res.body?.mirDetails);
      this.mirDetails = []; // Ensure the variable is defined to avoid UI errors
    }

    //console.log('Transformed mirDetails:', this.mirDetails);
  });
}

populateDropdown(mir:any): void {
  
  const createdBySet = new Set<string>();
  const grnNoSet = new Set<string>();
//console.log('fir',mir);
  // Extract createdBy and grnNo values
  mir.forEach((item: { boqNo: any}) => {
    createdBySet.add(item.boqNo);

      grnNoSet.add(item.boqNo);
  });

  this.boqListDropdown = Array.from(grnNoSet).sort();
}
  updatePageSize(): void {
    this.currentPage = 1; // Reset to first page
  }

  prevPage(): void {
    if (this.currentPage > 1) this.currentPage--;
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) this.currentPage++;
  }

  setPage(page: number): void {
    this.currentPage = page;
  }

  totalPages(): number {
    return Math.ceil(this.mirDetails.length / this.pageSize);
  }
  exportSelectedData(): void {
    
    //console.log('Selected Items:', this.selectedItems);

    // Ensure there is selected data
    if (this.selectedItems.length === 0) {
      alert('No data selected for export');
      return;
    }

    const flattenedData = this.selectedItems.reduce((acc: any[], detail: any) => {
      // Process firAttachmentUpload
      detail.firAttachmentUpload.forEach((upload: any) => {
        acc.push({
          id: upload.id,
          firId: upload.firId,
          fileName: upload.fileName,
          fileLocation: upload.fileLocation,
          revisionNo: detail.revisionNo,
          description: detail.description,
          createdBy: detail.createdBy,
          createdDate: detail.createdDate,
          boqNo: detail.boqNo,
          scopeEnglish: detail.scopeEnglish,
          divisions: detail.divisions,
          system: detail.system,
        });
      });

      // Process firDrawingUpload
      detail.firDrawingUpload.forEach((drawing: any) => {
        if (drawing.attachmentTypeId === 1) { // Filter by attachmentTypeId if required
          acc.push({
            id: drawing.id,
            firId: drawing.firId,
            attachmentTypeId: drawing.attachmentTypeId,
            attachmentTypeName: drawing.attachmentTypeName,
            fileName: drawing.fileName,
            fileLocation: drawing.fileLocation,
            revisionNo: detail.revisionNo,
            description: detail.description,
            createdBy: detail.createdBy,
            createdDate: detail.createdDate,
            boqNo: detail.boqNo,
            scopeEnglish: detail.scopeEnglish,
            divisions: detail.divisions,
            system: detail.system,
          });
        }
      });

      return acc;
    }, []);

    // Create worksheet from flattened data
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(flattenedData);
    const workbook: XLSX.WorkBook = { Sheets: { 'Selected Data': worksheet }, SheetNames: ['Selected Data'] };

    // Generate Excel file and trigger download
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob: Blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, 'SelectedData.xlsx');
  }
  onRowSelect(activityData: any) {
    
    if (activityData.selected) {
      //console.log('rowselefirst',this.selectedItems);
      this.selectedItems.push(activityData); // Add selected item to the array
    } else {
      const index = this.selectedItems.indexOf(activityData);
      if (index > -1) {
        this.selectedItems.splice(index, 1); // Remove item if deselected
      }
    }
    //console.log('rowsele',this.selectedItems);
  }

}
