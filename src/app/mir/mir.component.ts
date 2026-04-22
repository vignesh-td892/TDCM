import { CommonModule, NgFor } from '@angular/common';
import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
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
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';


@Component({
  selector: 'app-mir',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgFor, NgbTooltipModule],
  templateUrl: './mir.component.html',
  styleUrl: './mir.component.scss',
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
export class MirComponent {

  // ------------------- Others ------------------- //
  boqList: any;
  activityList: any;
  selectedAttachments: number[] = [];
  selectedRowIndex: number | null = null;

  // ------------------- Booleans ------------------- //
  showModal: boolean = false;
  dropdownOpen = false;
  isDropdownVisible: boolean = false;
  // activeStatusCode: number = 1; // Example value
  activeStatusCode: any;
  tableHeaders: string[] = [
    // 'MIR ID',
    'Reference No',
    'Revision No',
    'Created User',
    'Created Date',
    // 'Items',
    'Submission Date',
    // 'Approval Date',
    'Response Date',
    'Status',
    'Action'
  ];
  childHeaders: string[] = ['GRN No', 'Supplier', 'Delivery Date', 'Delivery Location', 'Line Item Count'];
  grandChild: string[] = ['PO NO', 'MR Number', 'BOQ Number', 'Activity Name', 'Qty', 'Inspected Qty', 'Approval Qty']
  pageSize: number = 5; // Default entries per page
  pageSizes: number[] = [5, 10, 20, 50]; // Options for entries per page
  currentPage: number = 1; // Default current page
  sortColumn: number | null = null; // For sorting
  sortDirection: 'asc' | 'desc' = 'asc'; // Sorting direction

  mirDetails: any[] = [];
  grnList: any;
  siteEngineerList: any;
  filteredmirDetails: any[] = [];
  selectedItems: any[] = [];
  modalData: any;
  showFilters: boolean = false;
  filterForm!: FormGroup;

  @ViewChild('dropdownMenuButton') dropdownButton!: ElementRef;
  @ViewChild('dropdownMenu') dropdownMenu!: ElementRef;
  filterLineCount: any;
  filterLineCounts: any;
  filterGrnLineCount: any;
  mirId: any;
  selectedName: any;
  grnLineCount: any[] = [];
  searchTriggered: boolean = false;
  role: any;

  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50


  constructor(private apiSer: ApiService, private router: Router,
    private mirService: MirService, private fb: FormBuilder, private toastr: ToastrService
  ) {
    this.filterForm = this.fb.group({
      grnNo: [''],
      siteEngineer: [''] // Control for filter form
    });
  }

  @HostListener('document:keydown', ['$event'])
  handleKeydown(event: KeyboardEvent) {
    //console.log(event)
    if (event.key === 'Escape' && this.showModal) {
      this.closeModal();
    }
  }

  // formatDate(timestamp: string): string {
  //   const date = new Date(timestamp);
  //   return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  // }

  formatDate(timestamp: string): string {
    const date = new Date(timestamp);

    // Check if the date is the "0001-01-01T00:00:00" date
    if (date.getFullYear() === 1 && date.getMonth() === 0 && date.getDate() === 1) {
      return ''; // Return an empty string if the date matches
    }

    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }


  ngOnInit(): void {
    // this.onBoqChange();
    this.role = sessionStorage.getItem('roleName');
    this.setActiveTab('e');
    this.fetchAllMir();
  }

  // Method to toggle the dropdown visibility
  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  resetFilterForm() {
    this.filterForm.reset({
      grnNo: '',
      siteEngineer: ''
    });
    this.filterMirDetails();
  }

  @HostListener('document:click', ['$event'])
  handleOutsideClick(event: Event) {
    const targetElement = event.target as HTMLElement;

    // Ensure that both dropdownButton and dropdownMenu are initialized
    if (this.dropdownButton && this.dropdownMenu) {
      // If the click is outside both the dropdown button and dropdown menu, close the dropdown
      if (
        !this.dropdownButton.nativeElement.contains(targetElement) &&
        !this.dropdownMenu.nativeElement.contains(targetElement)
      ) {
        this.dropdownOpen = false;
      }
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

    if (checked) {
      // Select all items and add to selectedItems
      this.selectedItems = [...this.mirDetails]; // Clone the array to avoid references
    } else {
      // Clear selectedItems if unchecked
      this.selectedItems = [];
    }

    // Update each item's selected status
    this.mirDetails.forEach((mir) => mir.selected = checked);
  }

  isAnySelected(): boolean {
    const selected = this.mirDetails.some(activityData => activityData.selected);
    return selected;
  }

  viewEmployeeData(id: number, mode: string): void {
    this.mirId = id
    this.mirService.getViewActivity(id, Apiendpoint.getMirById).subscribe({
      next: (res) => {
        this.modalData = res.body.mirDetails[0];
        this.grnLineCount = this.modalData.mirGRNLineItemCount
      }, error(err) {

      },
    })
    this.openModal();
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
    return data;
  }

  sortTable(columnIndex: number) {

    const actionColumnIndex = this.tableHeaders.length - 1;
    if (columnIndex === actionColumnIndex) {
      return;
    }

    if (this.sortColumn === columnIndex) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = columnIndex;
      this.sortDirection = 'asc';
    }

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

  setActiveTab(tab: string) {
    //console.log(tab)
    this.activeStatusCode = tab;
    this.filterMirDetails();
  }

  filterMirDetails() {
    // Skip if it's an initial load or search hasn't been triggered

    let filteredData = [...this.mirDetails];

    switch (this.activeStatusCode) {
      case 'e':
        filteredData = [...this.mirDetails];
        break;
      case 'A':
      case 'B':
      case 'C':
        filteredData = this.mirDetails.filter(item =>
          ['A', 'B', 'C'].includes(item.clientApprovalStatus)
        );
        break;
      case 'D':
        filteredData = this.mirDetails.filter(item => item.clientApprovalStatus === 'D');
        break;
      case '':
        filteredData = this.mirDetails.filter(item => item.clientApprovalStatus === '');
        break;
    }

    // Apply additional filters
    const selectedGrnNo = this.filterForm.get('grnNo')?.value;
    if (selectedGrnNo) {
      filteredData = filteredData.filter(item =>
        item.mirgrnlinesInputDto.some((grn: any) => grn.grnNo === selectedGrnNo)
      );
    }

    const selectedEngineer = this.filterForm.get('siteEngineer')?.value;
    if (selectedEngineer) {
      filteredData = filteredData.filter(item => item.createdBy === selectedEngineer);
    }

    // Update filtered data and reset pagination
    this.filteredmirDetails = filteredData;
    this.filterLineCounts = this.filteredmirDetails.map((data: any) => data.mirGRNLineItemCount);
    this.filterGrnLineCount = this.filteredmirDetails.map((data: any) => data.mirgrnlinesInputDto[0].grnLine_ItemCount);
    this.currentPage = 1;

    if (!this.searchTriggered) {
      return;
    }

    // GRN No Validation
    if (!this.filterForm.get('grnNo')?.value) {
      this.toastr.warning('Please select a GRN No before searching!', 'Validation Error', {
        timeOut: 2000,
        extendedTimeOut: 1000,
      });
      return;
    }
  }

  onSearchClick() {
    this.searchTriggered = true;
    this.filterMirDetails();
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

  toggleExpand(index: number): void {
    this.getPaginatedData()[index].expanded = !this.getPaginatedData()[index].expanded;
    // this.mirDetails[index].expanded = !this.mirDetails[index].expanded;
  }


  fetchAllMir() {
    const params = {
      status: this.activeStatusCode,  // Use the activeStatusCode directly
      mirNoSearchText: ''
    };

    this.mirService.getAllMir(params, Apiendpoint.getAllMIR).subscribe((res) => {
      if (res.body?.mirDetails && Array.isArray(res.body.mirDetails)) {
        //console.log(res.body.mirDetails)
        this.mirDetails = res.body.mirDetails.map((mir: any) => ({
          ...mir,
          expanded: false,
          selected: false,
          childTables: {
            mirLines: mir.mirgrnlinesInputDto || [],
            grnLines: (mir.mirgrnlinesInputDto || []).flatMap((mirLine: any) =>
              mirLine.grnLine_Item || []
            )
          }
        }));
        this.populateDropdown(this.mirDetails);
        this.filterMirDetails();
      } else {
        this.mirDetails = [];
      }
    });
  }


  populateDropdown(mir: any): void {
    const createdBySet = new Set<string>();
    const grnNoSet = new Set<string>();

    // Extract createdBy and grnNo values
    mir.forEach((item: { createdBy: string; mirgrnlinesInputDto: { grnNo: string; }[]; }) => {
      createdBySet.add(item.createdBy);
      item.mirgrnlinesInputDto.forEach((grn: { grnNo: string; }) => {
        grnNoSet.add(grn.grnNo);
      });
    });
    this.siteEngineerList = Array.from(createdBySet).sort();
    this.grnList = Array.from(grnNoSet).sort();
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
    // Ensure there is selected data
    if (this.selectedItems.length === 0) {
      alert('No data selected for export');
      return;
    }

    const name = this.selectedName

    let sheetName = this.selectedItems.length === 1 ? `MIR_${name}` : `MIR_ALL`;
    // Flatten the selected data (process both grnLines and mirLines)
    const flattenedData = this.selectedItems.reduce((acc, item) => {
      // Process `grnLines` if available
      if (item.mirgrnlinesInputDto && item.mirgrnlinesInputDto.length > 0) {
        item.mirgrnlinesInputDto.forEach((mirGrnLine: any) => {
          // Iterating through each grnLine_Item inside the mirgrnlinesInputDto
          mirGrnLine.grnLine_Item.forEach((grnLineItem: any) => {
            acc.push({
              referenceNo: item.referenceNo,
              revisionNo: item.revisionNo,
              mirGRNLineItemCount: item.mirGRNLineItemCount,
              mirId: item.mirId,
              lineType: 'GRN Line', // Identify the type for clarity
              grnNo: mirGrnLine.grnNo,
              supplier: mirGrnLine.supplier,
              deliveryDate: mirGrnLine.deliveryDate,
              deliveryLocation: mirGrnLine.deliveryLocation,
              poNumber: grnLineItem.poNumber,
              mrNumber: grnLineItem.mrNumber,
              boqNumber: grnLineItem.boqNumber,
              boqDescription: grnLineItem.boqDescription,
              activityId: grnLineItem.activityId,
              activityName: grnLineItem.activityName,
              category: grnLineItem.category,
              itemCode: grnLineItem.itemCode,
              itemDescription: grnLineItem.itemDescription,
              uom: grnLineItem.uom,
              qty: grnLineItem.qty,
              receiptQty: grnLineItem.receiptQty,
              inspectedQty: grnLineItem.inspectedQty,
              unInspectedQty: grnLineItem.unInspectedQty,
              qcConfirmQty: grnLineItem.qcConfirmQty,
              approvalQty: grnLineItem.approvalQty,
              rejectedQty: grnLineItem.rejectedQty
            });
          });
        });
      } else {
        acc.push({
          referenceNo: item.referenceNo,
          revisionNo: item.revisionNo,
          mirGRNLineItemCount: item.mirGRNLineItemCount,
          mirId: item.mirId,
          lineType: 'GRN Line', // Identify the type for clarity
          grnNo: '',
          supplier: '',
          deliveryDate: '',
          deliveryLocation: '',
          poNumber: '',
          mrNumber: '',
          boqNumber: '',
          boqDescription: '',
          activityId: '',
          activityName: '',
          category: '',
          itemCode: '',
          itemDescription: '',
          uom: '',
          qty: '',
          receiptQty: '',
          inspectedQty: '',
          unInspectedQty: '',
          qcConfirmQty: '',
          approvalQty: '',
          rejectedQty: ''
        });
      }


      return acc;
    }, []);
    //console.log(flattenedData);
    //console.log(this.selectedItems);

    // Create worksheet from flattened data
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(flattenedData);
    const workbook: XLSX.WorkBook = { Sheets: { [sheetName]: worksheet }, SheetNames: [sheetName] };

    // Generate Excel file and trigger download
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob: Blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `${sheetName}.xlsx`);

    this.selectedItems = [];
    this.filteredmirDetails.forEach(item => item.selected = false);

    const selectAllCheckbox = document.querySelector('input[type="checkbox"][id="selectAll"]') as HTMLInputElement;
    if (selectAllCheckbox) {
      selectAllCheckbox.checked = false;
    }
  }
  onRowSelect(activityData: any) {
    this.selectedName = activityData.createdBy.split(' - ')[1]?.trim();
    if (activityData.selected) {
      this.selectedItems.push(activityData); // Add selected item to the array
    } else {
      const index = this.selectedItems.indexOf(activityData);
      if (index > -1) {
        this.selectedItems.splice(index, 1); // Remove item if deselected
      }
    }
  }

  selectPageSize(size: number): void {
    this.pageSize = size;
    // Call your updatePageSize function if necessary
    this.updatePageSize();
  }
  selectRow(index: number) {
    // If the clicked row is already selected, deselect it
    if (this.selectedRowIndex === index) {
      this.selectedRowIndex = -1;
    } else {
      this.selectedRowIndex = index;  // Set the selected row index
    }
  }
}
