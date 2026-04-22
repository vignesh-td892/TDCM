import {
  Component,
  ElementRef,
  ViewChild,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrgChart } from 'd3-org-chart';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';

@Component({
  selector: 'app-org-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './org-chart.component.html',
  styleUrl: './org-chart.component.scss'
})
export class OrgChartComponent implements OnInit {

  @ViewChild('chartContainer', { static: true })
  chartContainer!: ElementRef<HTMLDivElement>;

  chart!: OrgChart<any>;
  data: any[] = [];

  constructor(private commonService: CommonService) {}

  ngOnInit(): void {
    const projectNo = sessionStorage.getItem('projectNumber');

    this.commonService
      .getAllDocumentMasterFile(Apiendpoint.EmployeeGetOrganizationChart, projectNo)
      .subscribe((res: any) => {

        const details = res?.body?.details;
        this.data = this.flattenOrgChart(details);

        this.renderChart();
      });
  }

  // 🔹 MAIN FLATTEN LOGIC
  flattenOrgChart(details: any): any[] {
    const result: any[] = [];

    // PD
    result.push({
      id: details.employeeId,
      parentId: null,
      name: details.employeeName,
      role: details.role
    });

    const pm = details.projectManager;
    if (!pm) return result;

    // PM
    result.push({
      id: pm.employeeId,
      parentId: details.employeeId,
      name: pm.employeeName,
      role: pm.role
    });

    pm.constructionManager?.forEach((cm: any) => {

      // CM
      result.push({
        id: cm.employeeId,
        parentId: pm.employeeId,
        name: cm.employeeName,
        role: cm.role
      });

      // Site Engineers
      cm.siteEngineer?.forEach((se: any) => {

        result.push({
          id: se.employeeId,
          parentId: cm.employeeId,
          name: se.employeeName,
          role: se.role
        });

        // WorkForce under Site Engineer
        se.workForce?.forEach((wf: any) => {
          result.push({
            id: wf.employeeId,
            parentId: se.employeeId,
            name: wf.employeeName,
            role: wf.role
          });
        });
      });

      // QAQC Engineers (same level as Site Engineer)
      cm.qaqcEngineer?.forEach((qa: any) => {
        result.push({
          id: qa.employeeId,
          parentId: cm.employeeId,
          name: qa.employeeName,
          role: qa.role
        });
      });
    });

    return result;
  }

  // 🔹 RENDER CHART
  renderChart() {
    if (!this.data.length) return;

    this.chart = new OrgChart()
      .container(this.chartContainer.nativeElement)
      .data(this.data)
      .nodeWidth(() => 260)
      .nodeHeight(() => 145)
      .childrenMargin(() => 60)
      .compact(false)
      .nodeContent((d: any) => {
        const name = this.escapeHtml(d.data.name || 'Unknown');
        const role = this.escapeHtml(d.data.role || 'Role');
        const initials = this.getInitials(d.data.name || '');
        const roleTag = this.getRoleTag(d.data.role || '');
        const id = this.escapeHtml(String(d.data.id ?? ''));

        return `
          <div class="org-node">
            <div class="org-node__header">
              <div class="org-node__avatar">${initials}</div>
              <div class="org-node__meta">
                <div class="org-node__name">${name}</div>
                <div class="org-node__role">${role}</div>
              </div>
            </div>
            <div class="org-node__footer">
              <span class="org-node__id">#${id}</span>
            </div>
          </div>
        `;
      })
      .render();
  }

  private getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'NA';
    const first = parts[0]?.[0] || '';
    const last = parts.length > 1 ? parts[parts.length - 1]?.[0] : '';
    return (first + last).toUpperCase();
  }

  private getRoleTag(role: string): string {
    const value = role.toLowerCase();
    if (value.includes('manager') || value.includes('lead')) return 'Lead';
    if (value.includes('engineer')) return 'Team';
    if (value.includes('qa')) return 'Quality';
    return 'Member';
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
