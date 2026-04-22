// ===== PROFESSIONAL PAGE TEMPLATE =====
// Use this template for all list/table pages in the application

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProTableComponent } from '../../../shared/components/pro-table/pro-table.component';
import { PageWrapperComponent } from '../../../shared/components/page-wrapper/page-wrapper.component';
import { ProCardComponent } from '../../../shared/components/pro-card/pro-card.component';

interface DataItem {
  id: number;
  [key: string]: any;
}

@Component({
  selector: 'app-example-page',
  standalone: true,
  imports: [CommonModule, FormsModule, ProTableComponent, PageWrapperComponent, ProCardComponent],
  templateUrl: './example-page.component.html',
  styleUrl: './example-page.component.scss'
})
export class ExamplePageComponent implements OnInit {

  // ===== DATA =====
  data: DataItem[] = [];
  filteredData: DataItem[] = [];
  
  // ===== PAGINATION =====
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  
  // ===== FILTERS & SEARCH =====
  searchText = '';
  selectedFilter = '';
  filterOptions = ['Option 1', 'Option 2', 'Option 3'];
  
  // ===== MODAL =====
  isModalOpen = false;
  editingItem: DataItem | null = null;

  // ===== TABLE COLUMNS =====
  tableColumns = [
    { key: 'id', label: 'ID', width: '60px' },
    { key: 'name', label: 'Name', width: 'auto' },
    { key: 'email', label: 'Email', width: '200px' },
    { key: 'status', label: 'Status', type: 'badge' },
    { key: 'createdDate', label: 'Created', type: 'date' }
  ];

  // ===== TABLE ACTIONS =====
  tableActions = [
    {
      label: 'Edit',
      icon: '✎',
      class: 'btn-edit',
      action: (row: DataItem) => this.editItem(row)
    },
    {
      label: 'Delete',
      icon: '🗑',
      class: 'btn-delete',
      action: (row: DataItem) => this.deleteItem(row)
    }
  ];

  constructor() {}

  ngOnInit() {
    this.loadData();
  }

  // ===== LOAD DATA =====
  loadData() {
    // Replace with actual API call
    this.data = [
      { id: 1, name: 'Item 1', email: 'item1@example.com', status: 'Active', createdDate: new Date() },
      { id: 2, name: 'Item 2', email: 'item2@example.com', status: 'Inactive', createdDate: new Date() }
    ];
    this.totalItems = this.data.length;
    this.applyFilters();
  }

  // ===== SEARCH & FILTER =====
  applyFilters() {
    this.filteredData = this.data.filter(item => {
      const matchesSearch = !this.searchText || 
        Object.values(item).some(val => 
          String(val).toLowerCase().includes(this.searchText.toLowerCase())
        );
      
      const matchesFilter = !this.selectedFilter || 
        item.status === this.selectedFilter;
      
      return matchesSearch && matchesFilter;
    });
    this.currentPage = 1;
    this.totalItems = this.filteredData.length;
  }

  onSearch(searchValue: string) {
    this.searchText = searchValue;
    this.applyFilters();
  }

  onFilterChange(filterValue: string) {
    this.selectedFilter = filterValue;
    this.applyFilters();
  }

  // ===== ADD ITEM =====
  openAddModal() {
    this.editingItem = null;
    this.isModalOpen = true;
  }

  // ===== EDIT ITEM =====
  editItem(item: DataItem) {
    this.editingItem = { ...item };
    this.isModalOpen = true;
  }

  // ===== SAVE ITEM =====
  saveItem(form: any) {
    if (this.editingItem?.id) {
      // Update existing
      const index = this.data.findIndex(i => i.id === this.editingItem?.id);
      if (index > -1) this.data[index] = this.editingItem;
    } else {
      // Create new
      const newItem: DataItem = { id: Date.now(), ...this.editingItem };
      this.data.push(newItem);
    }
    this.applyFilters();
    this.closeModal();
  }

  // ===== DELETE ITEM =====
  deleteItem(item: DataItem) {
    if (confirm('Are you sure you want to delete this item?')) {
      this.data = this.data.filter(i => i.id !== item.id);
      this.applyFilters();
    }
  }

  // ===== PAGINATION =====
  onPageChange(page: number) {
    this.currentPage = page;
  }

  // ===== MODAL =====
  closeModal() {
    this.isModalOpen = false;
    this.editingItem = null;
  }
}
