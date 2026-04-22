import { CommonModule, NgFor, NgIf } from '@angular/common';
import { ChangeDetectorRef, Component, EventEmitter, Input, Output } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { UserService } from '../services/user.service';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { SpinnerService } from '../spinner.service';

interface MenuItem {
  label: string;
  path: string;
  isSubmenuVisible: boolean;
  allowedRoles: any;
  icon: string;
  children?: MenuItem[];  // Ensuring children is an array of MenuItem
}

@Component({
  selector: 'app-sidenav',
  standalone: true,
  imports: [RouterModule, CommonModule, NgIf, NgFor, NgbTooltipModule],
  templateUrl: './sidenav.component.html',
  styleUrls: ['./sidenav.component.scss']
})
export class SidenavComponent {
  @Input() isOpen = true;
  isSubmenuVisible = false;
  showHeader = true;
  showSidebar = true;
  isSidebarVisible = true;
  userName: any;
  isLoginPage = false;
  userRole: any;
  filteredSidebarItems: any;
  sidebarItems: any[] = [];
  selectedSubmenuIndex: number = -1;  // Initialize to -1, meaning no submenu is selected by default
  selectedParentIndex: number = -1;  // Initialize to -1, meaning no parent is selected by default
  activeMenuIndex: number | null = null;  // Tracks the active menu index

role = 'Super Admin';
profileImageUrl = 'assets/images/avathar.jpg';
  users: any;
  usersName: any;
  usersrole: any;
  constructor(private router: Router, private cdr: ChangeDetectorRef, private userService: UserService,
    private spinner: SpinnerService
  ) { }

  ngOnInit() {
    this.spinner.showSpinner();
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.showHeader = !event.url.includes('/login');
        this.setActiveMenu(event.url); // Update active menu on navigation
      }
    });

    this.router.events.subscribe(() => {
      this.isLoginPage = this.router.url === '/login'; // Adjust this if your login route is different
    });
    this.userName = sessionStorage.getItem('user');
    console.log('sessss',this.userName);
    console.log(this.userName.name)

    const sess=JSON.parse(sessionStorage.getItem('user')||'{}')
    this.usersName=sess.name
    this.usersrole=sess.userRole
console.log(this.users)
    // this.userService.user$.subscribe(user => {
    //   //console.log('usersss',user)
    //   this.userName = user.userName;
    //  //console.log('usernamee',this.userName);
    // });
    // this.userService.userRole$.subscribe(role => {
    //   //console.log('userrr',role);
    //   this.userName = role;
    //   this.filterMenuItems();
    // });
    this.userService.user$.subscribe(user => {
      this.userName = user.userName;

      if (this.userName) {
        this.loadSidebarItems().then(() => {
          this.filterMenuItems();
        });
      }
    });
    this.spinner.hideSpinner();

  }

  loadSidebarItems(): Promise<void> {
    return new Promise((resolve) => {
      this.sidebarItems = [
        {
          label: 'Dashboard',
          path: '/qs-dashboard',
          isSubmenuVisible: false,
          children: [

          ],
          icon: 'bi bi-globe2',
          allowedRoles: ['QS Engineer', 'QS Manager'],
        },

        {
          label: 'Task Management',
          path: '/taskpage',
          isSubmenuVisible: false,
          children: [

          ],
          icon: 'bi bi-info-circle',
          allowedRoles: ['QS Engineer'],
        },

        {
          label: 'Dashboard',
          path: '/dashboard',
          isSubmenuVisible: false,
          children: [

          ],
          icon: 'bi bi-globe2',
          allowedRoles: ['Project Manager', 'Super Admin', 'Construction Manager'],
        },
        {
          label: 'Project Details',
          path: '/',
          isSubmenuVisible: false,
          children: [
            {
              label: 'Dashboard',
              path: '/dashboard',
            },
            {
              label: 'Projects Overview',
              path: '/project-summary',
            },
            {
              label: 'Projects Summary',
              path: '/se-details',
            },
          ],
          icon: 'bi bi-globe2',
          allowedRoles: ['Project Director','Operational Director'],
        },
        {
          label: 'Regular Timesheet & overtime approval',
          path: '/timesheetapproval',
          isSubmenuVisible: false,
          children: [

          ],
          icon: 'bi bi-cash-coin',
          allowedRoles: ['Project Director','Resource Planner'],
        },
        {
          label: 'QuickPay',
          path: '/pd-se-timesheet-approval',
          isSubmenuVisible: false,
          children: [],
          icon: 'bi bi-cash-coin',
          allowedRoles: ['Project Director','Resource Planner'],
        },
        {
          label: 'Previously Approved Timesheet',
          path: '/view-details',
          isSubmenuVisible: false,
          children: [

          ],
          icon: 'bi bi-database-up',
          allowedRoles: ['Project Director','Resource Planner'],
        },
        {
          label: 'Time Sheet History',
          path: '/timesheet-history',
          isSubmenuVisible: false,
          children: [],
          icon: 'bi bi-clock-history',
          allowedRoles: ['Project Director','Resource Planner'],
        },
        // {
        //   label: 'Project Details',
        //   path: '/se-details',
        //   isSubmenuVisible: false,
        //   children: [],
        //   icon: 'bi bi-folder2-open',
        //   allowedRoles: ['Project Director','Operational Director'],
        // },
        {
          label: 'QS',
          path: '/pd-qs',
          isSubmenuVisible: false,
          children: [
            // {
            //   label: 'QS Dashboard',
            //   path: '/pd-qs'
            // },
            // {
            //   label: 'IPA/IPC Master Summary',
            //   path: '/ipa-ipc-summary'
            // }
          ],
          icon: 'bi bi-calculator',
          allowedRoles: ['Project Director','Operational Director'],
        },
        // {
        //   label: 'IPC Master/Summary',
        //   path: '/ipa-ipc-summary',
        //   isSubmenuVisible: false,
        //   children: [],
        //   icon: 'bi bi-clipboard2-check-fill',
        //   allowedRoles: ['Project Director','Operational Director'],
        // },
        {
          label: 'QAQC',
          path: '/pd-qaqc',
          isSubmenuVisible: false,
          children: [],
          // children: [
          //   { label: 'MIR', path: '/mirqaqc' },
          //   { label: 'FIR', path: '/qaqcManagerfir' },
          //   { label: 'NCR', path: '/ncr' },
          // ],
          icon: 'bi bi-shield-check',
          allowedRoles: ['Project Director','Operational Director'],
        },


        {
          label: 'Project Directory',
          path: '/qaqc',
          isSubmenuVisible: false,
          children: [

          ],
          icon: 'bi bi-globe2',
          allowedRoles: ['QAQC Manager', 'QAQC Admin'],
        },
        {
          label: 'Project Directory',
          path: '/qs-project',
          isSubmenuVisible: false,
          children: [

          ],
          icon: 'bi bi-database-up',
          allowedRoles: ['QS Engineer', 'QS Manager'],
        },
        {
          label: 'Projects Overview',
          path: '/pd-qs',
          isSubmenuVisible: false,
          children: [

          ],
          icon: 'bi bi-info-circle',
          allowedRoles: ['QS Manager'],
        },
        {
          label: 'Task Management',
          path: '/qaqctaskpage',
          isSubmenuVisible: false,
          children: [

          ],
          icon: 'bi bi-info-circle',
          allowedRoles: ['QAQC Manager', 'QAQC Admin'],
        },
        // {
        //   label: 'Task Management',

        //   isSubmenuVisible: false,
        //   children: [

        //   ],
        //   icon: 'bi bi-bell-fill',
        //   allowedRoles: ['QAQC Manager'],
        // },
        {
          label: 'Project Management',
          path: '',
          isSubmenuVisible: false,
          children: [
            {
              label: 'BOQ',
              path: '/boq',
            },
            {
              label: 'Material Approval Details',
              path: '/materialApproval',
            },

            {
              label: 'Project Drawings',
              path: '/drawing'
            },
          ],
          icon: 'bi bi-arrow-repeat',
          allowedRoles: ['QAQC Manager', 'QAQC Admin','Operational Director'],
        },

        {
          label: 'Material Management',
          path: '',
          isSubmenuVisible: false,
          children: [
            // {
            //   label: 'Material Request',

            // },
            // {
            //   label: 'Purchase Order',

            // },
            {
              label: 'Material List',
              path: '/material'
            },
            {
              label: 'Material Receipt',
              path: '/materialReceipt'
            },
            {
              label: 'MIR',
              path: '/mirqaqc'
            },


          ],
          icon: 'bi bi-bricks',
          allowedRoles: ['QAQC Manager'],
        },
        {
          label: 'Material Management',
          path: '',
          isSubmenuVisible: false,
          children: [

            {
              label: 'Material Receipt',
              path: '/materialReceipt'
            },
            {
              label: 'MIR',
              path: '/mirqaqc'
            },


          ],
          icon: 'bi bi-database-up',
          allowedRoles: ['QAQC Admin'],
        },
        {
          label: 'Site Management',
          path: '',
          isSubmenuVisible: false,
          children: [
            {
              label: 'DPR Q-Review',
              path: '/qaqcdpr',
            },
            {
              label: 'Inspection Request-Site Engineer',
              path: '/inspection',
            },
            {
              label: 'FIR',
              path: '/qaqcManagerfir'
            },
            {
              label: 'NCR',
              path: '/ncr'
            }

          ],
          icon: 'bi bi-house-door',
          allowedRoles: ['QAQC Manager', 'QAQC Admin'],
        },
        {
          label: 'Material list for Inspection',
          path: '/mir/grn',
          isSubmenuVisible: false,
          children: [
          ],
          icon: 'bi bi-bricks',
          allowedRoles: ['QAQC Manager', 'QAQC Admin'],
        },
        // {
        //   label: 'Project Management',
        //   path: '',
        //   isSubmenuVisible: false,
        //   children: [
        //     {
        //       label: 'Material Details',
        //       path: '/material',
        //     },
        //     {
        //       label: 'Project Details',
        //       path: '/projectDetails',
        //     },
        //     {
        //       label: 'Asset management',
        //       path: '/assetmanagement'
        //     },
        //   ],
        //   icon: 'bi bi-house-door',
        //   allowedRoles: ['Super Admin','QS Engineer' ],
        // },
        {
          label: 'Task Management',
          path: '/',
          isSubmenuVisible: false,
          children: [

            {
              label: 'UnAssigned Activity',
              path: '/taskmanagement',
            },
            // {
            //   label: 'Assign Role',
            //   path: '/taskrole'
            // },
            {
              label: 'UnAssigned Workforce',
              path: '/taskworkforce'
            },
            // {
            //   label: 'Equipments List',
            //   path: '/assetmanagement'
            // },
            // {
            //   label: 'List Of Activity',
            //   path: '/activity'
            // },
            // {
            //   label:'Issue Status',
            //   path:'/issuestatus'
            // }

          ],
          icon: 'bi bi-list-task',
          allowedRoles: ['Construction Manager'],
        },

        {
          label: 'Project Management',
          path: '/',
          isSubmenuVisible: false,
          children: [
            {
              label: 'Project Details',
              path: '/projectDetails'
            },
            {
              label: 'BOQ',
              path: '/boq'
            },
            {
              label: 'List Of Activity',
              path: '/activity'
            },
            {
              label: 'Drawings',
              path: '/drawing'
            },
            // {
            //   label: 'Role Assignment',
            //   path: '/admin',
            // },
            {
              label: 'Employee Details',
              path: '/emplist'
            },
            {
              label: 'Material List',
              path: '/material'
            },
            {
              label: 'Equipments List',
              path: '/assetmanagement'
            },
            {
              label: 'Create Menu',
              path: '/menumaster'
            }

            // {
            //   label:'Issue Status',
            //   path:'/issuestatus'
            // }
            // {
            //   label: 'Drawing',
            //   path: '/'
            // },
            // {
            //   label: 'Task Management',
            //   path: '/'
            // },
          ],
          icon: 'bi bi-info-circle',
          allowedRoles: ['Project Manager', 'Construction Manager', 'Super Admin'],
        },
        {
          label: 'Project Management',
          path: '/',
          isSubmenuVisible: false,
          children: [
            {
              label: 'Project Details',
              path: '/projectDetails'
            },
            {
              label: 'BOQ',
              path: '/boq'
            },
            {
              label: 'BOQ-IPC',
              path: '/boq-ipc'
            },
            {
              label: 'List Of Activity',
              path: '/activity'
            },
            {
              label: 'Drawings',
              path: '/drawing'
            },
            // {
            //   label: 'Role Assignment',
            //   path: '/admin',
            // },
            {
              label: 'Employee Details',
              path: '/emplist'
            },
            {
              label: 'Material List',
              path: '/material'
            },
            {
              label: 'Equipments List',
              path: '/assetmanagement'
            },

            // {
            //   label:'Issue Status',
            //   path:'/issuestatus'
            // }
            // {
            //   label: 'Drawing',
            //   path: '/'
            // },
            // {
            //   label: 'Task Management',
            //   path: '/'
            // },
          ],
          icon: 'bi bi-info-circle',
          allowedRoles: ['Project Director','Operational Director'],
        },
        {
          label: 'Project Documents',
          path: '',
          isSubmenuVisible: false,
          children: [

            {
              label: 'Tender BOQ',
              path: '/tender-boq'

            },
            {
              label: 'Tender Drawings',
              path: '/tender-drawings',

            },
            {
              label: 'Specification',
              path: '/project-spec'

            },
            {
              label: 'General Requirements',
              path: '/gen-req'

            },
          ],
          icon: 'bi bi-filetype-doc',
          allowedRoles: ['Construction Manager', 'Project Manager', 'Project Dirrector',],


        },

        {
          label: 'Role Assignment',
          path: '/admin',
          isSubmenuVisible: false,
          children: [
          ],
          icon: 'bi bi-arrow-repeat',
          allowedRoles: ['Project Manager'],
        },
        


        // {
        //   label: 'Man Power',
        //   path: '/emplist',
        //   isSubmenuVisible: false,
        //   children: [

        //   ],
        //   icon: 'bi bi-diagram-3',
        //   allowedRoles: ['Project Manager'],
        // },
        // {
        //   label: 'Materials',
        //   path: '/material',
        //   isSubmenuVisible: false,
        //   children: [

        //   ],
        //   icon: 'bi bi-bricks',
        //   allowedRoles: ['Project Manager'],
        // },
        // {
        //   label: 'Equipments',
        //   path: '/assetmanagement',
        //   isSubmenuVisible: false,
        //   children: [

        //   ],
        //   icon: 'bi bi-disc',
        //   allowedRoles: ['Project Manager'],
        // },
        // {
        //   label: 'Activity',
        //   path: '/fr',
        //   isSubmenuVisible: false,
        //   children: [

        //   ],
        //   icon: 'bi bi-building-check',
        //   allowedRoles: ['Project Manager'],
        // },
        // {
        //   label: 'Drawing',
        //   path: '/de',
        //   isSubmenuVisible: false,
        //   children: [

        //   ],
        //   icon: 'bi bi-brush',
        //   allowedRoles: ['Project Manager'],
        // },
        // {
        //   label: 'Task Management',
        //   path: '/fr',
        //   isSubmenuVisible: false,
        //   children: [

        //   ],
        //   icon: 'bi bi-gear',
        //   allowedRoles: ['Project Manager'],
        // },

        {
          label: 'Access Management',
          path: '/dpr',
          isSubmenuVisible: false,
          children: [
            {
              label: 'Role Assignment',
              path: '/admin',
            },
            {
              label: 'Activity Assignment',
              path: '/siteengineersassignment'
            },
            {
              label: 'Workforce Assignment',
              path: '/emp/mapping',
            },

            // {
            //   label:'List Of Activities',
            //   path:'/activity'
            // },
            {
              label: 'Role Assignment Summary',
              path: '/sedetails'
            },
            // {
            //   label:'Issue Status',
            //   path:'/issuestatus'
            // }

            // {
            //   label: 'Unassigned Activities',
            //   path: '/dprScheduled',
            // },
            // {
            //   label: 'Assigned Activities',
            //   path: '/assigned',
            // },
          ],
          icon: 'bi bi-briefcase',
          allowedRoles: ['Construction Manager'],
        },
        {
          label: 'Construction Management',
          path: '/dpr',
          isSubmenuVisible: false,
          children: [
            {
              label: 'Role Assignment',
              path: '/admin',
            },
            {
              label: 'Activity Assignment',
              path: '/act-assign',
            },
            {
              label: 'Manpower Details',
              path: '/manpower-mapping',
            },
            //  {
            //   label: 'Workforce Assignment',
            //   path: '/cmroleassignment',
            // },
            // {
            //   label: 'Site Engineer Assignment',
            //   path: '/siteengineersassignment'
            // },
            {
              label: 'Issue Categorize',
              path: 'createissue'
            },
            {
              label: 'Overall Site-Engineers',
              path: 'project-qaqc'
            }

            // {
            //   label: 'List Of Activities',
            //   path: '/activity',
            // },
          ],
          icon: 'bi bi-briefcase',
          allowedRoles: ['Super Admin'],
        },

        // {
        //   label: 'DPR',
        //   path: '/dpr',
        //   isSubmenuVisible: false,
        //   children: [
        //     {
        //       label: 'DPR Status',
        //       path: '/dprDashboard',
        //     },
        //     {

        //       label: 'Site Engineer Assignment',
        //       path: '/siteengineersassignment'
        //     },

        //     {
        //       label: 'Un Assigned',
        //       path: '/dprScheduled',
        //     },
        //   ],
        //   icon: 'bi bi-file-earmark-text',
        //   allowedRoles: ['Construction Manager', 'Super Admin', 'Project Manager'],
        // },
        {
          label: 'QAQC',
          path: '/mir',
          isSubmenuVisible: false,
          children: [
            // {
            //   label: 'MIR Status',
            //   path: '/mirDashboard'
            // },
            {
              label: 'MIR GRN',
              path: '/mir/grn'
            },
            {
              label: 'MIR',
              path: '/mir'
            },
            {
              label: 'FIR',
              path: '/fir'
            }
          ],
          icon: 'bi bi-building',
          allowedRoles: ['Project Managea'],
        },
        {
          label: 'QS',
          path: '/qsFir',
          isSubmenuVisible: false,
          children: [
            // {
            //   label: 'MIR Status',
            //   path: '/mirDashboard'
            // },
            {
              label: 'Task Page',
              path: '/taskpage'
            },

          ],
          icon: 'bi bi-grid-3x3-gap',
          allowedRoles: ['Project '],
        },
        {
          label: 'DPR Details',
          path: '',
          isSubmenuVisible: false,
          children: [
            {
              label: 'DPR Status',
              path: 'dprstatus'
            },
            {
              label: 'Activity Overview',
              path: 'activityoverview'
            },
            {
              label: 'Workforce Overview',
              path: 'manpoweroverview'
            },
            {
              label: 'Equipment Overview',
              path: 'equipmentoverview'
            }
            , {
              label: 'Material Overview',
              path: 'matoverview'
            },

            // {
            //   label: 'Performance',
            //   // path: '/boq'
            // },
          ],
          icon: 'bi bi-journal-text',
          allowedRoles: ['Construction Manager', 'Project Manager', 'Project Director','Operational Director'],
        },
        // {
        //   label: 'MIR',
        //   path: '',
        //   isSubmenuVisible: false,
        //   children: [
        //     {
        //       label: 'MIR Management',
        //       path: '/mir'
        //     },
        //     {
        //       label: 'MIR GRN',
        //       path: '/mir/grn'
        //     }
        //   ],
        //   icon: 'bi bi-building',
        //   allowedRoles: ['Super Admin', 'QAQC Manager', 'Construction Manager'],
        // },


        {
          label: 'MIR LOG',
          path: '/qs-mir',
          isSubmenuVisible: false,
          children: [
            // {
            //   label: 'MIR Status',
            //   path: '/mirDashboard'
            // },
            // {
            //   label: 'MIR Management',
            //   path: '/qs-mir'
            // }
          ],
          icon: 'bi bi-building',
          allowedRoles: ['QS Engineer', 'QS Manager'],
        },
        {
          label: 'FIR',
          path: '/fir',
          isSubmenuVisible: false,
          children: [
            {
              label: 'FIR Management',
              path: '/fir'
            },
            // {
            //   label: 'FIR GRN',
            //   path: '/fir/grn'
            // }
          ],
          icon: 'bi bi-journal-text',
          allowedRoles: [''],
        },

        {
          label: 'Mir',
          path: '/mirqaqc',
          isSubmenuVisible: false,
          children: [
            {
              label: 'Mir Status',
              path: '/mirqaqc',
            },
            {
              label: 'Mir Grn',
              path: '/mir/grn',
            },
          ],
          icon: 'bi bi-bricks',
          allowedRoles: ['Construction Manager'],
        },
        {
          label: 'NCR',
          path: '/ncr',
          isSubmenuVisible: false,
          children: [
          ],
          icon: 'bi bi-arrow-repeat',
          allowedRoles: ['Construction Manager'],
        },
        {
          label: 'FIR',
          path: '/qaqcManagerfir',
          isSubmenuVisible: false,
          children: [
          ],
          icon: 'bi bi-grid-3x3-gap',
          allowedRoles: ['Construction Manager'],
        },
        {
          label: 'FIR LOG',
          path: '/qs-fir',
          isSubmenuVisible: false,
          children: [
            // {
            //   label: 'FIR Management',
            //   path: '/qs-fir'
            // },

          ],
          icon: 'bi bi-grid-3x3-gap',
          allowedRoles: ['QS Manager', 'QS Engineer'],
        },

        // {
        //   label: 'Bill Of Quantity FIR',
        //   path: '/qs-boq-fir',
        //   isSubmenuVisible: false,
        //   children: [],
        //   icon: 'bi bi-box2',
        //   allowedRoles: ['QS Engineer', 'QS Manager'],
        // },
        {
          label: 'IPA/IPC-Summary',
          path: '/ipa-ipc-summary',
          isSubmenuVisible: false,
          children: [

          ],
          icon: 'bi bi-clipboard2-check-fill',
          allowedRoles: ['QS Manager'],
        },
        {
          label: 'Document Master',
          path: '/document-master',
          isSubmenuVisible: false,
          children: [
          ],
          icon: 'bi bi-file-earmark-text',
          allowedRoles: ['QS Manager'],
        },
        {
          label: 'Bill Of Quantity',
          path: '/qsFir',
          isSubmenuVisible: false,
          children: [
            {
              label: 'MIR',
              path: '/qs-boq'
            },
            {
              label: 'FIR',
              path: '/qs-boq-fir'
            }
            // {
            //   label: 'Task Page',
            //   path: '/taskpage'
            // },
            // {
            //   label: 'MIR Quantification',
            //   path: '/mirtaskpage'
            // },
            // {
            //   label: 'FIR Quantification',
            //   path: '/firtaskpage'
            // }
          ],
          icon: 'bi bi-info-circle',
          allowedRoles: ['', 'QSS Engineer'],
        },
        {
          label: 'IPA/IPC',
          path: '/qsFir',
          isSubmenuVisible: false,
          children: [
            {
              label: 'IPA',
              path: '/ipa',
            },
            {
              label: 'IPC',
              path: '/ipc',
            },
            {
              label: 'IPA Master/Summary',
              path: '/ipa-ipc-summary',
            },

          ],
          icon: 'bi bi-clipboard2-check-fill',
          allowedRoles: ['', 'QS Engineer'],
        },
        {
          label: 'WCC',
          path: '/qsFir',
          isSubmenuVisible: false,
          children: [
            {
              label: 'WCC-Create',
              path: '/wcc',
            },
            // {
            //   label: 'WCC-IPC',
            //   path: '/wcc-ipc',
            // },
            {
              label: 'WCC-Summary',
              path: '/wcc-summary',
            },


          ],
          icon: 'bi bi-bar-chart-steps',
          allowedRoles: ['', 'QS Engineer'],
        },
        {
          label: 'Document Master',
          path: '/qsFir',
          isSubmenuVisible: false,
          children: [
            {
              label: 'Documents Master',
              path: '/document-master',
            },
            {
              label: 'Add Document',
              path: '/add-document',
            },
          ],
          icon: 'bi bi-file-earmark-text',
          allowedRoles: ['', 'QS Engineer'],
        },

        // {
        //   label: 'Bill Of Quantity MIR',
        //   path: '/qs-boq',
        //   isSubmenuVisible: false,
        //   children:[],
        //   icon: 'bi bi-box-seam',
        //   allowedRoles: ['QS Engineer' ],
        // },

        //  {
        //   label: 'Quantified MIR/FIR',
        //   path: '/bill-generate',
        //   isSubmenuVisible: false,
        //   children:[],
        //   icon: 'bi bi-aspect-ratio',
        //   allowedRoles: ['QS Engineer' ],
        // },
        // {
        //   label: 'Bill Details MIR/FIR',
        //   path: '/bill-details',
        //   isSubmenuVisible: false,
        //   children:[],
        //   icon: 'bi bi-file-earmark-bar-graph',
        //   allowedRoles: ['QS Engineer' ],
        // },
        //  {
        //   label: 'Sub-Contract Bill-Generation',
        //   path: '/sub-contract',
        //   isSubmenuVisible: false,
        //   children:[],
        //   icon: 'bi bi-file-earmark-text',
        //   allowedRoles: ['QS Engineer' ],
        // },
        // {
        //   label: 'Employee',
        //   path: '/emplist',
        //   isSubmenuVisible: false,
        //   children: [],
        //   icon: 'bi bi-person-circle',
        //   allowedRoles: ['Super Admin','QAQC Manager','Construction Manager' ],
        // },
        {
          label: 'Reports',
          path: '/report',
          isSubmenuVisible: false,
          children: [
            {
              label: 'Customized Report',
              path: '/report'
            },
            {
              label: 'DPR Reports',
              path: '/report-dpr'
            }
          ],
          icon: 'bi bi-file-earmark-bar-graph',
          allowedRoles: ['Project Manager', 'Construction Manager'],
        },
        {
          label: 'Calendar',
          path: '/calender',
          isSubmenuVisible: false,
          children: [],
          icon: 'bi bi-calendar',
          allowedRoles: ['Construction Manager'],
        },
        // {
        //   label: 'Audit',
        //   path: '/audit',
        //   isSubmenuVisible: false,
        //   children: [
        // //  {
        // //       label: 'Login Logs',
        // //       path: '/loginLogs'
        // //     },
        // //     {
        // //       label: 'Error Logs',
        // //       path: '/errorLogs'
        // //     },
        //   ],
        //   icon: 'bi bi-lock',
        //   allowedRoles: ['Super Admin' ],
        // },

        {
          label: 'Issues',
          path: '/issueStatus',
          isSubmenuVisible: false,
          children: [
            // {
            //   label: 'DPR Status',
            //   path: '/dprDashboard',
            // },
            // {
            //   label: 'Site Engineer Assignment',
            //   path: '/siteengineersassignment'
            // },

            // {
            //   label: 'Un Assigned',
            //   path: '/dprScheduled',
            // },
          ],
          icon: 'bi bi-file-earmark-text',
          allowedRoles: ['Construction Manager', 'Project Manager'],
        },
        {
          label: 'User Guide',
          path: '/user-guide',
          isSubmenuVisible: false,
          children: [
          ],
          icon: 'bi bi-book',
          allowedRoles: ['Construction Manager'],
        },
        {
          label: 'QAQC Mapping',
          path: '/qaqcmapping',
          isSubmenuVisible: false,
          children: [

          ],
          icon: 'bi bi-file-earmark-text',
          allowedRoles: ['QAQC Manager', 'QAQC Admin'],
        },
        {
          label: 'QAQC Task Transfer',
          path: '/task-transfer',
          isSubmenuVisible: false,
          children: [
          ],
          icon: 'bi bi-arrow-repeat',
          allowedRoles: ['QAQC Admin'],
        },
         {
          label: 'EDMS',
          path: '/edms',
          isSubmenuVisible: false,
          children: [
          ],
          icon: 'bi bi-list-task',
          allowedRoles: ['QAQC Admin'],
        },
        {
          label: 'Project Roadmap',
          path: '/roadmap',
          isSubmenuVisible: false,
          children: [

          ],
          icon: 'bi bi-list-task',
          allowedRoles: ['Construction Manager', 'Project Manager', 'Project Director','Operational Director'],
        },
        {
          label: 'BOQ S-Curve & Gantt Chart',
          path: '/boqschedule',
          isSubmenuVisible: false,
          children: [

          ],
          icon: 'bi bi-bar-chart-steps',
          allowedRoles: ['Construction Manager', 'Project Manager', 'Project Director','Operational Director'],
        },
        // {
        //   label: 'BIM',
        //   path: '/bim-viewer',
        //   isSubmenuVisible: false,
        //   children: [

        //   ],
        //   icon: 'bi bi-building',
        //   allowedRoles: ['Construction Manager', 'Project Manager'],
        // },
        {
          label: 'Variation Order',
          path: '/variation-order',
          isSubmenuVisible: false,
          children: [
            // {
            //   label: 'Variation  Summary ',
            //   path: '/variation-order-summary'
            // },
            {
              label: 'Create VO/CO',
              path: '/variation-order',
            },
             {
              label: 'Variation  Summary ',
              path: '/variation-order-summary'
            },
            
          ],
          icon: 'bi bi-list-check',
          allowedRoles: ['QS Engineer'],
        },
        {
          label: 'Translations',
          path: '/multilingular',
          isSubmenuVisible: false,
          children: [

          ],
          icon: 'bi bi-translate',
          allowedRoles: ['Super Admin'],
        },
        {
          label: 'Site Engineer Task Transfer',
          path: '/site-engineer-transfer',
          isSubmenuVisible: false,
          children: [
          ],
          icon: 'bi bi-arrow-repeat',
          allowedRoles: ['Construction Manager'],
        },
        {
          label: 'Required Fields Configuration',
          path: '/tab-required-fields',
          isSubmenuVisible: false,
          children: [

          ],
          icon: 'bi bi-check2-square',
          allowedRoles: ['Super Admin'],
        },

      ];
      resolve(); // Simulate async loading
    });
  }

  toggleSubmenu(i: number, event: MouseEvent) {
    event.preventDefault(); // Prevent navigation

    const item = this.sidebarItems[i];

    if (item.children && item.children.length > 0) {
      item.isSubmenuVisible = !item.isSubmenuVisible;
      this.sidebarItems.forEach((menuItem, index) => {
        if (index !== i) {
          menuItem.isSubmenuVisible = false;
        }
      });
    }
  }


  onSubmenuClick(parentIndex: number, submenuIndex: number, event: MouseEvent) {
    const submenu = this.sidebarItems[parentIndex].children[submenuIndex];
    event.preventDefault();  // Prevent default navigation for submenu click
    this.router.navigate([submenu.path]);  // Navigate to the selected submenu path

    // Update active menu states
    this.selectedParentIndex = parentIndex;
    this.selectedSubmenuIndex = submenuIndex;
    // this.navigateTo(this.sidebarItems[parentIndex].children[submenuIndex].path);
    // this.router.navigate(['/dpr'], queryParams);
  }
  // filterMenuItems() {
  //   //console.log('sidenabbb',this.sidebarItems)
  //   //console.log('User Role:', this.userName);
  //   this.sidebarItems = this.sidebarItems.filter(item =>
  //     item.allowedRoles.includes(this.userName) // Match the single role
  //   );
  // }
  filterMenuItems() {
    this.sidebarItems = this.sidebarItems.filter(item =>
      item.allowedRoles.includes(this.userName) // Filter based on user role
    );
  }

  setActiveMenu(url: string) {
    // Reset active menu before applying the new one
    this.sidebarItems.forEach((item, index) => {
      if (item.path === url) {
        this.activeMenuIndex = index;
        this.selectedParentIndex = index;  // For parent menu
        this.selectedSubmenuIndex = -1;  // Clear submenu selection
      } else {
        // Check inside submenus
        item.children?.forEach((sub: MenuItem, subIndex: number) => {
          if (sub.path === url) {
            this.activeMenuIndex = index;
            this.selectedParentIndex = index;  // Set the parent as active
            this.selectedSubmenuIndex = subIndex;  // Set the submenu as active
          }
        });
      }
    });
  }


  navigateTo(path: string) {
    if (path) {
      this.router.navigate([path]);
    }
  }
}
