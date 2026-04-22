import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { Router } from '@angular/router';

@Component({
  selector: 'app-pd-se-overview',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pd-se-overview.component.html',
  styleUrl: './pd-se-overview.component.scss'
})
export class PdSeOverviewComponent {
  projectList: any[] = [];

  constructor(private commonService: CommonService, private router: Router) {

  }

  ngOnInit() {
    this.getProjectData();
  }

  getProjectData() {
    this.commonService.getAllDetail({}, Apiendpoint.DPRGetProjectProgressStatus).subscribe((res: any) => {
      this.projectList = res.body || [];
      console.log('project ', this.projectList)
    });
  }
  navigateTo(projectId: string, state: string) {
    console.log('dpd', projectId)
    this.router.navigate(
      ['/pd-se'],
      { queryParams: { state: state, id: projectId } }
    );
  }


}
