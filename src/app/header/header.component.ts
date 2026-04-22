
import { Component, ElementRef, EventEmitter, Output, ViewChild } from '@angular/core';
import { NavigationEnd, Router, RouterModule, ActivatedRoute } from '@angular/router';
import { auth } from '../utils';
import { NgIf } from '@angular/common';
import { Subscription } from 'rxjs';
import { UserService } from '../services/user.service';
import { ToastrService } from 'ngx-toastr';
import { NgbModal, NgbTooltip, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { filter } from 'rxjs/operators';
import { NotificationService } from '../notification.service';
import { content } from 'html2canvas/dist/types/css/property-descriptors/content';
import { NotifyComponent } from '../notify/notify.component';


@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterModule, NgIf, NgbTooltipModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
  showHeader = true;
  userName: any; // Default value
  userRole: string = 'Guest'; // Default value
  private subscription: Subscription = new Subscription(); // Manage subscriptions
  isSearchFocused = false;
  isModalOpen: boolean = false;
  profileImage: string = 'assets/profile-image.jpg';
  searchQuery = '';
  projectName: any;
  projectId: any;
  resCount: any;
  // Track the sidebar visibility
  sidebarVisible: boolean = false;
  pageTitle: string = '';

  @ViewChild('searchInput') searchInput!: ElementRef;
  @ViewChild('tooltip', { static: false }) tooltip!: NgbTooltip;
  @Output() toggleSidebar = new EventEmitter<void>();
  id: any;
  role: any;
  profile = {
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1234567890'
  };
  projectNumber: any;
  constructor(private router: Router, private notificationService: NotificationService, private userService: UserService, private toastr: ToastrService, private modalService: NgbModal,
    private commonservice: CommonService, private route: ActivatedRoute
  ) { }

  ngOnInit() {
    this.checkHeaderVisibility();
    this.userService.user$.subscribe(user => {
      this.id = user.personNumber;
      this.userName = user.name;
      this.userRole = user.role;
      this.role = user.userRole;
      this.projectName = user.projectName;
      this.projectId = user.projectId;
      this.projectNumber = user.projectNumber;
      //console.log('user',user, this.projectId , this.projectName);


    });
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.getNotificationCount();  // Re-fetch on each route
      let currentRoute = this.route;

      while (currentRoute.firstChild) {
        currentRoute = currentRoute.firstChild;
      }

      this.pageTitle = currentRoute.snapshot.data['title'] || 'Dashboard';
    });
    // this.projectNumber = sessionStorage.getItem('projectNumber')
    //console.log('pdwdnw',this.projectId,this.projectName);
    this.getQSnotifycount();
    this.subscribeData();

    // this.userName = sessionStorage.getItem('roleName');
    const savedImage = localStorage.getItem('profileImage');
    if (savedImage) {
      this.profileImageUrl = savedImage;
    }
  }
  subscribeData() {
    this.notificationService.notificationCount$.subscribe(count => {
      this.resCount = count;
    });
  }

  openProfileModal(profileModal: any) {
    this.isModalOpen = true;
    this.modalService.open(profileModal, { centered: true, windowClass: 'right-side-modal' });
  }

  ngAfterViewInit() {
    // After view initialization, make sure header visibility is updated
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.checkHeaderVisibility();
      }
    });
  }
  //    openModal(content: any) {
  //   this.modalService.open(content, {
  //     size: 'lg',
  //     backdrop: 'static',
  //     centered: true
  //   });
  // }
  handleNotificationClick() {
    if (this.role === 'QS Engineer') {
      const modalRef = this.modalService.open(NotifyComponent, { size: 'lg' });
      modalRef.componentInstance.fromHeader = true; // optional: pass input to notify
    } else {
      this.router.navigate(['/notification']);
    }
  }
  getNotificationCount() {
    const params = {
      userId: sessionStorage.getItem('loggedInUser') // Convert to number
    };

    this.commonservice.getNotificationCount(params.userId, Apiendpoint.notificationCount).subscribe((res) => {
      //console.log('params', res,res.body.count);
      this.resCount = res.body.count;
      this.notificationService.updateCount(res.body.count);
      //console.log('this.resCount',this.resCount)

    });
  }
  getQSnotifycount() {
    const param = { projectId: this.projectNumber };
    this.commonservice.getAllSiteEngineers(param, Apiendpoint.MIRClientStatusCountandFIRClientStatusCount).subscribe((res) => {
      // this.resCount = res.body.notification;
    })
  }

  private checkHeaderVisibility() {
    const hiddenRoutes = ['/login', '/sidenav'];
    this.showHeader = !hiddenRoutes.some(route => this.router.url.includes(route));
  }

  logout() {
    sessionStorage.clear();
    this.userService.clearUser(); // Clear user data from service
    this.router.navigate(['/login']);
    this.toastr.success('Logged Out Successfully', 'Success', {
      timeOut: 2000,
      extendedTimeOut: 1000,
    });
  }

  toggleSearch() {
    this.isSearchFocused = true;
    setTimeout(() => this.searchInput.nativeElement.focus(), 0);
  }

  onSearchFocus(focused: boolean) {
    this.isSearchFocused = focused;
    if (!focused) this.searchQuery = ''; // Clear search on blur if needed
  }
  resetPassword() {
    this.router.navigate(['/reset-password']);
  }

  toggleSidebarVisibility() {
    this.sidebarVisible = !this.sidebarVisible; // Toggle the sidebar state
    this.toggleSidebar.emit(); // Emit event
    this.tooltip.close();
    //console.log('Sidebar toggle clicked'); // Debugging line
  }
  closeProfileModal() {
    this.isModalOpen = false;
  }
  // logout(){
  //   sessionStorage.removeItem(auth.tdcmToken)
  //   this.router.navigate(['/login']);
  // }
  profileImageUrl = 'assets/images/avathar.jpg'; // default image

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.profileImageUrl = reader.result as string;

        // store in localStorage (temporary)
        localStorage.setItem('profileImage', this.profileImageUrl);
      };
      reader.readAsDataURL(file);
    }
  }


}
