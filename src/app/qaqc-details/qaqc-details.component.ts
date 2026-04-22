import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonService } from '../services/common.service';

@Component({
  selector: 'app-qaqc-details',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './qaqc-details.component.html',
  styleUrl: './qaqc-details.component.scss'
})
export class QaqcDetailsComponent {
  headers = [
    { key: 'engFullNameTdc', label: 'QAQC Name' },
    { key: 'projectProjectName', label: 'Project Name' },
    { key: 'projectProjectNumber', label: 'Project Number' }
  ];
  projectNumber: any;
  personNumberTdc: any;

  showFilters: boolean = false;
  searchTerm: string = '';
  columnFilters: { [key: string]: string } = {};
  isFiltering: boolean = false;
  roleName: any;

  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  projects: any[] = [];
  constructor(private commonService: CommonService) { }

  ngOnInit() {
    this.personNumberTdc = sessionStorage.getItem('personNumberTdc');
    this.roleName = sessionStorage.getItem('roleName')
    //  this.getQaqcDashboard();
    if (this.roleName == 'Super Admin') {
      this.headers = [
        { key: 'engFullNameTdc', label: 'Engineer Name' },
        { key: 'projectProjectName', label: 'Project Name' },
        { key: 'projectProjectNumber', label: 'Project Number' }
      ];
      this.getSiteEngineers();
    } else {
      this.headers = [
        { key: 'engFullNameTdc', label: 'QAQC Name' },
        { key: 'projectProjectName', label: 'Project Name' },
        { key: 'projectProjectNumber', label: 'Project Number' }
      ];
      this.getQaqcDashboard();
    }
  }
  getQaqcDashboard() {
    const param = { projetNo: '' }
    this.commonService.getQaqc(param, Apiendpoint.QAQCManagerDashboard).subscribe((res: any) => {
      //console.log('res', res.body.details.projects)
      this.projects = res.body.details;

      this.projects = res.body.details.qaqc_engg;
      // if(this.userRole == 'Super Admin'){
      //   this.selectedProject = this.projects[0].id;
      // }
    })
  }
  getSiteEngineers() {
    const param = { projetNo: '' };
    this.commonService.getQaqc(param, Apiendpoint.QAQCManagerDashboard).subscribe((res: any) => {
      this.projects = res.body.details.site_engg.map((p: any) => ({ ...p, selected: false }));
    });
  }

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
      // 🔹 Global search
      const globalMatch = this.searchTerm
        ? Object.values(project).some((value: any) => {
          const stringValue = value !== null && value !== undefined ? String(value).toLowerCase() : '';
          return stringValue.includes(this.searchTerm.toLowerCase());
        })
        : true;

      // 🔹 Per-column filters
      const columnMatch = Object.keys(this.columnFilters).every(key => {
        const filter = this.columnFilters[key]?.toLowerCase();
        const projectValue = project[key as keyof typeof project];
        const stringValue = projectValue !== null && projectValue !== undefined ? String(projectValue).toLowerCase() : '';
        return !filter || stringValue.includes(filter);
      });

      return globalMatch && columnMatch;
    });
  }

  onCheckboxChange(project: any) {
    console.log('Checkbox changed:', project.projectProjectName, project.selected);
  }

  updateProject(project: any) {
    console.log('pr', project)
    const param = { selectedActId: project.personNumberTdc, projectNo: project.projectProjectNumber, allow: project.allowMultiUser };
    // Example API call
    this.commonService.postMultipleDevice(param, Apiendpoint.EmployeeAllowMultipleUser).subscribe(res => {
      console.log('Updated successfully:', res);
      if (this.roleName == 'Super Admin') {
        this.getSiteEngineers();
      } else {
        this.getQaqcDashboard();
      }
    });
  }

  updateSelectedProjects() {
    const selected = this.projects.filter(p => p.selected);
    const payload = selected.map(p => ({
      projectNo: p.projectProjectNumber,
      engineer: p.engFullNameTdc
    }));

    console.log('Bulk update payload:', payload);

    // this.commonService.updateQaqc(payload, Apiendpoint.UpdateQAQC).subscribe(res => {
    //   console.log('Bulk update successful:', res);
    // });
  }

  hasSelectedProjects() {
    return this.projects.some(p => p.selected);
  }

}
