import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonService } from '../services/common.service';

@Component({
  selector: 'app-pd-taskmanagement',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pd-taskmanagement.component.html',
  styleUrl: './pd-taskmanagement.component.scss'
})
export class PdTaskmanagementComponent implements OnInit {
  constructor(private commonService: CommonService) {}

  rawData: any[] = [];
  filteredData: any[] = [];
  paginatedData: any[] = [];
  headers: string[] = [];
  searchQuery = '';

  currentPage: number = 1;
  pageSize: number = 10;
  pageSizes: number[] = [10, 20, 50, 100];

  ngOnInit(): void {
    this.loadQuickPayProjectCount();
  }

  loadQuickPayProjectCount(): void {
    this.commonService.getQuickPayProjectCount(Apiendpoint.GetQuickPayProjectCount).subscribe({
      next: (res: any) => {
        const details = res?.body?.details ?? res?.details ?? res?.body ?? res;
        this.rawData = Array.isArray(details) ? details : [];
        this.filteredData = [...this.rawData];
        this.headers = this.rawData.length ? Object.keys(this.rawData[0]) : [];
        this.currentPage = 1;
        this.updatePaginatedData();
      },
      error: () => {
        this.rawData = [];
        this.filteredData = [];
        this.paginatedData = [];
        this.headers = [];
      }
    });
  }

  filterData(): void {
    const searchTerm = this.searchQuery?.toLowerCase().trim() || '';
    if (!searchTerm) {
      this.filteredData = [...this.rawData];
    } else {
      this.filteredData = this.rawData.filter((row: any) => {
        return this.headers.some((key) => {
          const value = row?.[key];
          return String(value ?? '').toLowerCase().includes(searchTerm);
        });
      });
    }
    this.currentPage = 1;
    this.updatePaginatedData();
  }

  updatePaginatedData(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedData = this.filteredData.slice(start, end);
  }

  updatePageSize(size: any): void {
    this.pageSize = Number(size);
    this.currentPage = 1;
    this.updatePaginatedData();
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePaginatedData();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
      this.updatePaginatedData();
    }
  }

  setPage(page: number): void {
    this.currentPage = page;
    this.updatePaginatedData();
  }

  totalPages(): number {
    if (!this.filteredData.length) return 1;
    return Math.ceil(this.filteredData.length / this.pageSize);
  }

  trackByIndex(index: number): number {
    return index;
  }

  displayValue(value: any): string {
    if (value == null) return '';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  }
}
