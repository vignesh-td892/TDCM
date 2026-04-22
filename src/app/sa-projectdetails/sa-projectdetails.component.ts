import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-sa-projectdetails',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './sa-projectdetails.component.html',
  styleUrl: './sa-projectdetails.component.scss'
})
export class SaProjectdetailsComponent {
headers = [
    { key: 'projectname', label: 'Project Name' },
    { key: 'client', label: 'Client' },
    { key: 'location', label: 'Location' }
  ];

  showFilters: boolean = false;
  searchTerm: string = '';
  columnFilters: { [key: string]: string } = {};
  isFiltering: boolean = false;

  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  
  projects = [
    { projectname: 'Website Redesign', client: 'Acme Corp', location: 'New York' },
    { projectname: 'App Development', client: 'Beta Inc', location: 'San Francisco' },
    { projectname: 'Marketing Campaign', client: 'Gamma LLC', location: 'Chicago' }
  ];

  toggleAllFilters() {
    this.showFilters = !this.showFilters;
  }

  sortData(column: string) {
    if (this.isFiltering) return;

    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.projects.sort((a, b) => {
      const valA = a[column as keyof typeof a]?.toLowerCase?.() || '';
      const valB = b[column as keyof typeof b]?.toLowerCase?.() || '';
      return valA.localeCompare(valB) * (this.sortDirection === 'asc' ? 1 : -1);
    });
  }

  get filteredProjects() {
    return this.projects.filter(project => {
      // Global search
      const globalMatch = this.searchTerm
        ? Object.values(project).some(value =>
            value.toLowerCase().includes(this.searchTerm.toLowerCase())
          )
        : true;

      // Per-column filters
      const columnMatch = Object.keys(this.columnFilters).every(key => {
        const filter = this.columnFilters[key]?.toLowerCase();
        return !filter || project[key as keyof typeof project].toLowerCase().includes(filter);
      });

      return globalMatch && columnMatch;
    });
  }
}
