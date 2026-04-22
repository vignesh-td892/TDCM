import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './audit.component.html',
  styleUrls: ['./audit.component.scss']
})
export class AuditComponent implements OnInit {
  activeTab: string = 'login'; // Default active tab is 'login'

  // Sample log data for login and error logs
  loginLogs: string[] = [
    'User 1 logged in at 10:00 AM',
    'User 2 logged in at 11:00 AM',
    'User 3 logged in at 12:00 PM',
  ];

  errorLogs: string[] = [
    'Error: Failed to connect to the database at 10:30 AM',
    'Error: Unauthorized access attempt at 11:15 AM',
    'Error: Timeout occurred at 12:45 PM',
  ];

  // Pagination properties
  currentPage: number = 1;
  pageSize: number = 5;
  pageSizes: number[] = [5, 10, 15, 20];
  totalItems: number = this.loginLogs.length; // Default to loginLogs length

  ngOnInit() {
    // Any initialization logic if needed
    //console.log('Component Initialized');
  }

  // Switch the active tab
  setActiveTab(tab: string): void {
    this.activeTab = tab;
    this.currentPage = 1; // Reset page to 1 when switching tabs
    this.updateTotalItems(); // Update totalItems based on active tab
    //console.log('Active Tab:', this.activeTab);
  }

  // Update the total items count based on the active tab
  updateTotalItems(): void {
    this.totalItems = this.activeTab === 'login' ? this.loginLogs.length : this.errorLogs.length;
  }

  // Pagination methods
  setPage(page: number): void {
    this.currentPage = page;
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

  // Update page size
  updatePageSize(): void {
    this.currentPage = 1; // Reset to first page when page size changes
    this.updateTotalItems(); // Ensure totalItems is updated on page size change
    //console.log('Page Size:', this.pageSize);
  }

  // Get the data for the current page (pagination)
  getPaginatedData(): string[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.activeTab === 'login'
      ? this.loginLogs.slice(startIndex, startIndex + this.pageSize)
      : this.errorLogs.slice(startIndex, startIndex + this.pageSize);
  }

  // Total pages based on total items and page size
  totalPages(): number {
    return Math.ceil(this.totalItems / this.pageSize);
  }
}
