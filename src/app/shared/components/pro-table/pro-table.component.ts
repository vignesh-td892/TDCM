import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface TableColumn {
  key: string;
  label: string;
  width?: string;
  type?: 'text' | 'number' | 'date' | 'badge' | 'action';
  sortable?: boolean;
  formatter?: (value: any) => string;
}

interface TableAction {
  label: string;
  icon?: string;
  class?: string;
  action: (row: any) => void;
}

@Component({
  selector: 'app-pro-table',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="pro-table-container">
      <!-- Header with Search and Filters -->
      <div class="table-header" *ngIf="showHeader">
        <div class="header-left">
          <button class="btn btn-primary btn-sm" (click)="onAdd.emit()" *ngIf="showAddButton">
            <span>+</span> {{ addButtonLabel }}
          </button>
          <select class="filter-select" [(ngModel)]="filterValue" (change)="onFilterChange.emit(filterValue)" *ngIf="showFilters">
            <option value="">{{ filterPlaceholder }}</option>
            <option *ngFor="let filter of filters" [value]="filter">{{ filter }}</option>
          </select>
        </div>
        <div class="header-right">
          <div class="search-container">
            <input 
              type="text" 
              class="search-input" 
              placeholder="{{ searchPlaceholder }}"
              [(ngModel)]="searchValue"
              (input)="onSearch.emit(searchValue)"
            />
            <span class="search-icon">🔍</span>
          </div>
          <button class="btn btn-outline btn-sm" (click)="clearSearch()" *ngIf="searchValue">
            ✕ Clear
          </button>
        </div>
      </div>

      <!-- Table Wrapper -->
      <div class="table-wrapper">
        <table class="table">
          <thead>
            <tr>
              <th *ngFor="let col of columns" 
                  [style.width]="col.width"
                  [class.sortable]="col.sortable"
                  (click)="col.sortable && onSort.emit(col.key)">
                {{ col.label }}
                <span class="sort-indicator" *ngIf="col.sortable && sortBy === col.key">
                  {{ sortDirection === 'asc' ? '▲' : '▼' }}
                </span>
              </th>
              <th *ngIf="actions.length > 0" style="width: 120px; text-align: center;">Actions</th>
            </tr>
          </thead>
          <tbody>
            <ng-container *ngIf="data && data.length > 0">
              <tr *ngFor="let row of data" class="data-row">
                <td *ngFor="let col of columns" [style.width]="col.width">
                  <!-- Text Column -->
                  <ng-container *ngIf="col.type === 'text' || !col.type">
                    {{ col.formatter ? col.formatter(row[col.key]) : row[col.key] }}
                  </ng-container>

                  <!-- Number Column -->
                  <ng-container *ngIf="col.type === 'number'">
                    {{ row[col.key] | number }}
                  </ng-container>

                  <!-- Date Column -->
                  <ng-container *ngIf="col.type === 'date'">
                    {{ row[col.key] | date: 'MMM d, y' }}
                  </ng-container>

                  <!-- Badge Column -->
                  <ng-container *ngIf="col.type === 'badge'">
                    <span class="badge" [ngClass]="'badge-' + row[col.key]?.toLowerCase()">
                      {{ row[col.key] }}
                    </span>
                  </ng-container>
                </td>

                <!-- Action Buttons -->
                <td *ngIf="actions.length > 0" class="action-cell">
                  <button 
                    *ngFor="let action of actions"
                    class="action-btn"
                    [ngClass]="action.class || 'btn-edit'"
                    [title]="action.label"
                    (click)="action.action(row)">
                    {{ action.icon || action.label }}
                  </button>
                </td>
              </tr>
            </ng-container>
            <tr *ngIf="!data || data.length === 0" class="no-data">
              <td [attr.colspan]="columns.length + (actions.length > 0 ? 1 : 0)" class="text-center">
                {{ emptyMessage }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="table-footer" *ngIf="showPagination && totalItems > pageSize">
        <div class="pagination-info">
          Showing {{ (currentPage - 1) * pageSize + 1 }} to 
          {{ Math.min(currentPage * pageSize, totalItems) }} of {{ totalItems }} items
        </div>
        <div class="pagination-controls">
          <button 
            class="btn btn-outline btn-sm"
            [disabled]="currentPage === 1"
            (click)="onPageChange.emit(currentPage - 1)">
            ← Previous
          </button>
          <span class="page-number">Page {{ currentPage }}</span>
          <button 
            class="btn btn-outline btn-sm"
            [disabled]="currentPage * pageSize >= totalItems"
            (click)="onPageChange.emit(currentPage + 1)">
            Next →
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .pro-table-container {
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
      border: 1px solid #E5E7EB;
      overflow: hidden;
    }

    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      padding: 16px 20px;
      border-bottom: 1px solid #E5E7EB;
      flex-wrap: wrap;

      .header-left, .header-right {
        display: flex;
        gap: 12px;
        align-items: center;
        flex-wrap: wrap;
      }

      .header-right {
        margin-left: auto;
      }
    }

    .search-container {
      position: relative;
      display: flex;
      align-items: center;

      .search-input {
        padding: 10px 14px 10px 36px;
        border: 1px solid #E5E7EB;
        border-radius: 8px;
        font-size: 14px;
        min-width: 200px;

        &:focus {
          outline: none;
          border-color: #0066CC;
          box-shadow: 0 0 0 3px rgba(0, 102, 204, 0.1);
        }
      }

      .search-icon {
        position: absolute;
        left: 10px;
        color: #6B7280;
        pointer-events: none;
      }
    }

    .filter-select {
      padding: 10px 14px;
      border: 1px solid #E5E7EB;
      border-radius: 8px;
      font-size: 14px;

      &:focus {
        outline: none;
        border-color: #0066CC;
        box-shadow: 0 0 0 3px rgba(0, 102, 204, 0.1);
      }
    }

    .table-wrapper {
      overflow-x: auto;
    }

    .table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;

      thead {
        background: linear-gradient(135deg, #0066CC, #0052A3);
        color: white;

        th {
          padding: 16px 14px;
          font-weight: 600;
          text-align: left;
          border-bottom: 2px solid rgba(255, 255, 255, 0.2);
          cursor: default;

          &.sortable {
            cursor: pointer;
            user-select: none;

            &:hover {
              background: rgba(255, 255, 255, 0.1);
            }
          }

          .sort-indicator {
            margin-left: 8px;
            font-size: 12px;
          }
        }
      }

      tbody {
        tr {
          border-bottom: 1px solid #E5E7EB;
          transition: all 0.3s ease;

          &:hover {
            background-color: #F9FAFB;
          }

          &:nth-child(even) {
            background-color: rgba(0, 102, 204, 0.02);
          }

          &.no-data {
            background-color: white;

            &:hover {
              background-color: white;
            }
          }
        }

        td {
          padding: 14px;

          &.action-cell {
            text-align: center;
            display: flex;
            gap: 4px;
            justify-content: center;
          }
        }
      }
    }

    .action-btn {
      background: none;
      border: none;
      cursor: pointer;
      font-size: 16px;
      padding: 6px 8px;
      transition: all 0.3s ease;
      border-radius: 6px;

      &.btn-edit {
        color: #0EA5E9;

        &:hover {
          background: rgba(14, 165, 233, 0.1);
          transform: scale(1.15);
        }
      }

      &.btn-delete {
        color: #EF4444;

        &:hover {
          background: rgba(239, 68, 68, 0.1);
          transform: scale(1.15);
        }
      }

      &.btn-view {
        color: #22c55e;

        &:hover {
          background: rgba(34, 197, 94, 0.1);
          transform: scale(1.15);
        }
      }
    }

    .text-center {
      text-align: center;
      color: #6B7280;
      padding: 40px 14px !important;
    }

    .table-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px;
      border-top: 1px solid #E5E7EB;
      background-color: #F9FAFB;
      flex-wrap: wrap;
      gap: 16px;

      .pagination-info {
        font-size: 14px;
        color: #6B7280;
      }

      .pagination-controls {
        display: flex;
        gap: 8px;
        align-items: center;

        .page-number {
          padding: 0 12px;
          font-weight: 500;
        }
      }
    }

    @media (max-width: 768px) {
      .table-header {
        flex-direction: column;
        align-items: stretch;

        .header-left, .header-right {
          width: 100%;
          flex-direction: column;
        }

        .header-right {
          margin-left: 0;
        }
      }

      .search-container .search-input {
        min-width: 100%;
      }

      .table {
        font-size: 12px;

        th, td {
          padding: 10px 8px;
        }
      }

      .table-footer {
        flex-direction: column;
        align-items: stretch;

        .pagination-controls {
          width: 100%;
          justify-content: space-around;
        }
      }
    }
  `]
})
export class ProTableComponent implements OnInit {
  @Input() columns: TableColumn[] = [];
  @Input() data: any[] = [];
  @Input() actions: TableAction[] = [];
  @Input() showHeader = true;
  @Input() showAddButton = true;
  @Input() showFilters = true;
  @Input() showPagination = true;
  @Input() addButtonLabel = 'Add Item';
  @Input() searchPlaceholder = 'Search...';
  @Input() filterPlaceholder = 'Filter by...';
  @Input() filters: string[] = [];
  @Input() emptyMessage = 'No data found';
  @Input() currentPage = 1;
  @Input() pageSize = 10;
  @Input() totalItems = 0;
  @Input() sortBy = '';
  @Input() sortDirection: 'asc' | 'desc' = 'asc';

  @Output() onAdd = new EventEmitter<void>();
  @Output() onSearch = new EventEmitter<string>();
  @Output() onFilterChange = new EventEmitter<string>();
  @Output() onSort = new EventEmitter<string>();
  @Output() onPageChange = new EventEmitter<number>();

  searchValue = '';
  filterValue = '';
  Math = Math;

  ngOnInit() {
    if (this.totalItems === 0) {
      this.totalItems = this.data.length;
    }
  }

  clearSearch() {
    this.searchValue = '';
    this.onSearch.emit('');
  }
}
