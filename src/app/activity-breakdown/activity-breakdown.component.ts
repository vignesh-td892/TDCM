import { Component, OnInit } from '@angular/core';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonService } from '../services/common.service';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-activity-breakdown',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './activity-breakdown.component.html',
  styleUrls: ['./activity-breakdown.component.scss']
})
export class ActivityBreakdownComponent implements OnInit {

  status: any;
  engineerId: any;
  activityData: any[] = [];
  filteredStatusData: any[] = [];
  activityDataCount: number = 0;
  reporterName: string = '';
  selectedTab: string = 'Pending';
  personNumberTdc: any;

  truncatedRow: { [key: number]: boolean } = {};
  truncateLimit: number = 50

  statusCodeMapping: { [key: string]: number } = {
    'Pending': 0,
    'In Progress': 1,
    'Completed': 2,
    'Forecast': 3
  };

  tabs = [
    { name: 'Pending', active: false },
    { name: 'In Progress', active: false },
    { name: 'Completed', active: false },
    { name: 'Forecast', active: false }
  ];

  constructor(private commonservice: CommonService, private router: Router, private route: ActivatedRoute, private Location: Location) { }

  ngOnInit() {
    const personNumberTdc = sessionStorage.getItem('personNumberTdc');
    this.personNumberTdc = personNumberTdc;
    this.route.queryParams.subscribe(params => {
      this.status = params['status'];
      this.engineerId = params['engineerId'];


      // Now you can use them to load data or trigger logic
    });
    this.onTabClick(this.status); // Load Pending tab data by default
  }



  onTabClick(tabName: string) {
    this.selectedTab = tabName;
    this.tabs.forEach(tab => tab.active = tab.name === tabName);
    this.loadTabData(tabName);
  }

  loadTabData(tabName: string) {
    const statuscode = this.statusCodeMapping[tabName];
    //console.log(`Loading data for ${tabName} with status code: ${statuscode}`);

    const empIdToPass = this.engineerId === this.personNumberTdc ? '' : this.engineerId;
    let param = {
      // empId: this.engineerId ? this.engineerId : '',
      empId: empIdToPass,
      reporterId: sessionStorage.getItem('loggedInUser'),
      projectNo: sessionStorage.getItem('projectNumber'),
      statuscode: statuscode
    };

    this.commonservice.activityBreakdown(param, Apiendpoint.GetBOQActivityDetailsByStatuscode).subscribe((res) => {
      this.activityData = res.body.details;
      this.activityDataCount = res.body.count;
      this.filteredStatusData = [...this.activityData];
      this.reporterName = res.body.reporterName;
      //console.log(`Data for ${tabName}:`, this.filteredStatusData);
    });
  }

  goBack() {
    this.Location.back();
  }
}
