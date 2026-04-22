export const Apiendpoint = {
  login: "Account/UserLogin",

  OTPGeneration: 'Account/OTPGeneration',
  OTPValidation: 'Account/OTPValidation',
  ForgotPassword: 'Account/ForgotPassword',
  UpdatePassword: 'Account/UpdatePassword',
  changePassword: 'Account/ChangePassword',
  userDeactivate: "Account/AccountDeactivation",
  getallBOQ: "Employee/GetAllBoqs",
  EmployeeGetAllActivityId: 'Employee/GetAllActivityId',

  // ----------- Get Department List api ----------- //

  getDepartmentList: 'Employee/GetDepartments',

  // ----------- Get Engineer employee ID api ----------- //

  getEngineerEmpId: 'Employee/GetAllEmployees',

  // -------------- Get Division Description API --------------//

  getDivisonDept: 'Employee/GetDivisionByBoqActivityID',

  // -------------- Post All Activities API --------------//

  postAssignBOQActivities: 'Employee/AssignBOQActivities',

  // -------------- Post All Activities API --------------//

  bulkUpload: 'Employee/UploadBOQActivities',

  // -------------- get all dprdashboard API --------------//


  DPRDashBoardDetails: 'DPR/GetDPRDashBoardDetails',  // This should match your actual endpoint



  // -------------- Get All Activities API --------------//

  getAllActivity: 'Employee/GetAssignedActivityList',

  getAllSiteEngineers: 'Employee/GetSiteEngineerDetailsByProject',

  dprPosted: 'DPR/GetDPRDetailsByProject',

  getAssignedActivityList: 'Employee/GetAssignedActivityWebList',

  // -------------- Get View All Activities API --------------//

  getViewAllActivity: 'Employee/GetAssignedActivityById ',

  // -------------- Update Activities API --------------//

  updateAllActivity: 'Employee/GetAssignedActivityUpdateById',

  // -------------- Get Approved & Rejected List API --------------//

  approvedRejectedList: 'DPR/GetPendingApprovalList',

  // -------------- Get Approved & Rejected List API --------------//

  approveList: 'DPR/UpdateMIR',

  //------------ Get All Mir -----------------------//

  getAllMIR: 'MIR/GetAllMIR',

  //------------ Get Mir By Id -----------------------//

  getMirById: 'MIR/GetMIRDetails',

  //------------ Get All Mir -----------------------//

  getAllFIR: 'FIR/GetAllFIR',

  //------------ Get Mir By Id -----------------------//

  getFirById: 'FIR/GetFIRDetails',

  //------------ Get  Assets ----------------------------//

  getAllAssets: 'Employee/GetAssets',

  //---------- GetAllProject -----------------------------//

  getAllProjects: 'Project/GetAllProject',

  //---------- GetAllProject -----------------------------//

  getAllEmployees: 'Role/GetAllEmployees',

  //---------- get assigned employees for cm -----------------------------//


  getAssignedEmployees: 'Employee/GetAssignedEmployees',


  //---------- /Role/RoleUpdateToUsers -------------------//

  RoleUpdateToUsers: 'Role/RoleUpdateToUsers',

  //-------------/FIR/FirDashboard -----------------------//

  getFirDashboard: 'FIR/FirDashboard',

  //-------------/MIR/MIRDashboard ------------------------//

  getMirDashboard: 'MIR/DashBoardTaskManager',

  // Method to get the DPR dashboard details for all and specific engineer

  getDprDashboard: 'DPR/GetDPRDashBoardDetails',

  //------------/api/FIR/UpdateFIR -------------------------//

  updateFir: 'FIR/UpdateFIR',

  //-------------/api/Notification/NotificationCnt---------//

  notificationCount: 'Notification/NotificationCnt',

  //----------api/Notification/NotificationDetails?UserId=600012--------//

  notificationDetails: 'Notification/NotificationDetails',

  //---------Notification/MarkNotificationAsRead---------------//

  notificationMarkNotificationAsRead: 'Notification/MarkNotificationAsRead',

  //-----------/api/MIR/GetAllGRNNo?EmpId=270043------------------//

  GetAllGRNNo: 'MIR/GetAllGRNNo',

  //------------DPR/GetBoqActivitylsList-----------------//

  GetBOQActivityList: 'DPR/GetBoqActivitylsList',

  //------------QS_BOQ/GetAll_QS_BOQ_List-----------------//

  GetAll_QS_BOQ_List: 'QS_BOQ/GetAll_QS_BOQ_List',

  //----------------GetEmployeesBasedonProject------------//

  GetEmployeesBasedonProject: 'Employee/GetEmployeesBasedonProject',

  //-------------MaterialReceipt_Unifier_GetAll----------//

  MaterialReceipt_Unifier_GetAll: 'MIR/MaterialReceipt_Unifier_GetAll',

  //----------------------AssignEmployees---------------//

  AssignEmployees: 'Employee/AssignEmployees',

  //-------------------DPR_REPORT: 'DPR/DPRReport'---------//

  DPR_REPORT: 'DPR/DPRReport',

  //---------------GetAssignedActivityStatusCount---------------//

  GetAssignedActivityStatusCount: 'QS_BOQ/GetAssignedActivityStatusCount',

  //-------------------Issue/GetAllIssueDetails------------------//

  GetAllIssueDetails: 'Issue/GetAllIssueDetails',

  //-----------------Employee/GetAssignedEmployees--------------//

  EmployeeGetAssignedEmployees: 'Employee/GetAssignedEmployees',

  //----------------------Employee/GetEmployeesByRole------------//

  EmployeeGetEmployeesByRole: 'Employee/GetEmployeesByRole',

  //---------------------Employee/GetEmployeesForSA-------------------//

  EmployeeGetEmployeesForSA: 'Employee/GetEmployeesForSA',

  //-------------------------GetBOQActivityDetailsByProject---------------//

  GetBOQActivityDetailsByProject: 'QS_BOQ/GetBOQActivityDetailsByProject',

  //--------------------GetBOQActivityDetailsByProject------------------//

  EmployeeGetOverAllManpowerByProject: 'Employee/GetOverAllManpowerByProject',

  //--------------------manhours chart based on siteengineer------------------//

  GetSiteEngineerWiseManHours: 'Employee/GetSiteEngineerWiseManHours',

  //------------------------Employee/GetJobWiseManpowerByProject--------------//

  EmployeeGetJobWiseManpowerByProject: 'Employee/GetJobWiseManpowerByProject',

  //------------ GetAllFIRDetailsBasedOnStatus  ----------------------------//

  GetAllFIRDetailsBasedOnStatus: 'FIR/GetAllFIRDetailsBasedOnStatus',

  //---------------------Create Issue-------------------//

  createIssue: 'Issue/CreateIssueType',

  //---------------------Getting Created Issue-------------------//

  GetAllIssuesTypes: 'Issue/GetAllIssuesTypes',

  //-----------Employee/GetEmployeesManHoursBySE-----------------//

  EmployeeGetEmployeesManHoursBySE: 'Employee/GetEmployeesManHoursBySE',

  //------------------Employee/GetEmployeeLevelManhours----------------//

  EmployeeGetEmployeeLevelManhours: 'Employee/GetEmployeeLevelManhours',

  //-------------------------Project/GetManpowerdetailsByAssignment-----//

  ProjectGetManpowerdetailsByAssignment: 'Project/GetManpowerdetailsByAssignment',

  //----------------Project/GetWorkforceAssignmentDetails----------------//

  ProjectGetWorkforceAssignmentDetails: 'Project/GetWorkforceAssignmentDetails',

  //---------------------Updating Issue-------------------//

  updateIssuesTypes: 'Issue/UpdateIssueTypeById',

  //---------------------Deleting Issue-------------------//

  deleteIssuesTypes: 'Issue/DeleteIssueTypeById',

  //-------------------Project/CreateManPowerDetailsByAssignment--------//

  ProjectCreateManPowerDetailsByAssignment: 'Project/CreateManPowerDetailsByAssignment',

  //---------------GetWorkforceandRoleAssignedEmployees-------------------//

  GetWorkforceandRoleAssignedEmployees: 'Project/GetWorkforceandRoleAssignedEmployees',



  //---------------------Equipment Overview-------------------//

  GetAssetUsageDetails: 'Equipment/GetAssetUsageDetails',

  //---------------------Equipment Drill Overview-------------------//

  GetAssetUsageDrillDown: 'Equipment/GetAssetUsageDrillDown',

  //---------------------Material Overview-------------------//

  GetMaterialOverView: 'Material/GetMaterialOverView',

  //---------------------Material Drill Overview-------------------//

  GetMaterialDrillDown: 'Material/GetMaterialDrillDown',

  //-----------------Project/GetWorkforceAssignedEmployees------------//

  ProjectGetWorkforceAssignedEmployees: 'Project/GetWorkforceAssignedEmployees',

  //----------Project/GetRoleAssignedEmployees-----------------------//

  ProjectGetRoleAssignedEmployees: 'Project/GetRoleAssignedEmployees',

  //----------DPR/GetDPRDetailsById-----------------------//

  GetDPRDetailsById: 'DPR/GetDPRDetailsById',

  //------------GetDprStatus-----------------------//
  GetDprStatus: 'DPR/GetDprStatus',

  //----------------DPR/GetActivityPosted--------------//

  GetActivityPosted: 'DPR/GetActivityPosted',

  //----------------DPR/CalculateCompletionPercentagesAsync--------------//

  CalculateCompletionPercentagesAsync: 'DPR/CalculateCompletionPercentagesAsync',

  //----------------Issue Status get Api--------------//

  GetIssueStatus: 'Issue/GetIssueStatus',

  //----------------Approve/Reject Issue--------------//

  UpdateIssues: 'Issue/EditIssues',

  //-----------------------DPRQReview------------------//

  DPRQReview: 'DPR/DPRQReview',

  //-----------------------MaterialReceipt------------------//

  MaterialReceipt: 'MIR/MaterialReceipt',

  //-----------------------GetMaterialSubmissionByProject------------------//

  GetMaterialSubmissionByProject: 'MIR/GetMaterialSubmissionByProject',

  //-----------------------Dpr Posted Drill Table------------------//

  GetSubmitted_DPR_Details: 'DPR/GetSubmitted_DPR_Details',

  //-----------------------Get Drawing Table------------------//

  GetAllDrawing: 'DPR/GetDrawingByProject',

  GetBOQActivityDetailsByStatuscode: 'QS_BOQ/GetBOQActivityDetailsByStatus',

  //------------ QAQCDashBoard  ----------------------------//

  QAQCDashBoard: 'MIR/QAQCDashBoard',

  //------------ AvgMonthlyMancountDistribution  ----------------------------//

  AvgMonthlyMancountDistribution: 'DPR/AvgMonthlyMancountDistribution',

  //-------DrawingStatusDropDown---------------------------//

  DrawingStatusDropDown: 'DPR/DrawingStatusDropDown',


  //------------ po material  ----------------------------//

  GetAllPurchaseOrder: 'MIR/GetAllPurchaseOrder',

  //------------ mr Material  ----------------------------//

  getMrMaterial: 'MIR/GetAllMR_Approval',

  //---------------/MIR/GetAllMaterialReceipt----------------------//

  GetAllMaterialReceipt: 'MIR/GetAllMaterialReceipt',

  //------------------MIR/GetAllMIR-------------------------------//

  GetAllMIR: 'MIR/GetAllMIR',

  //------------DPR/GetSubmitted_DPR_Details_Web------------------//

  GetSubmitted_DPR_Details_Web: 'DPR/GetSubmitted_DPR_Details_Web',

  //-------------------QS_BOQ/MIRBOQCalculation-----------------//

  MIRBOQCalculation: 'QS_BOQ/MIRBOQCalculation',

  //--------------QS_BOQ/UpdateQtyFromMIRBoqCalculation--------------//

  UpdateQtyFromMIRBoqCalculation: 'QS_BOQ/UpdateQtyFromMIRBoqCalculation',

  //--------------------FIR/FIRMIRBOQCalculation-----------------------//

  FIRFIRMIRBOQCalculation: 'FIR/FIRMIRBOQCalculation',

  //------------------FIR/UpdateQtyFromFIRBoqCalculation---------------//

  FIRUpdateQtyFromFIRBoqCalculation: 'FIR/UpdateQtyFromFIRBoqCalculation',

  //-------------------MIR/MIRClientStatusCountandFIRClientStatusCount-------//

  MIRClientStatusCountandFIRClientStatusCount: 'MIR/MIRClientStatusCountandFIRClientStatusCount',

  //------------------------/MIR/MIRQSEligibility----------------------//

  MIRQSEligibility: 'MIR/MIRQSEligibility',

  //-------------------------MIR/FIRQSEligibility--------------------//

  MIRFIRQSEligibility: 'MIR/FIRQSEligibility',

  //-------------------MIR/QAQCManagerDashboard-------//

  QAQCManagerDashboard: 'MIR/QAQCManagerDashboard',


  materialReceipt: 'MIR/MIRStatus',

  QAQCOverallNcrStatus: 'MIR/ncrStatusByMonthandYear',

  QAQCOverallMrAndIrStatus: 'MIR/QAQCADMINDASHBOARD',

  //---------------------MIR/QAQCTaskManagementMir------------//

  MIRQAQCTaskManagementMir: 'MIR/QAQCTaskManagementMir',

  //----------------------FIR/QAQCTaskManagementFir------------//

  FIRQAQCTaskManagementFir: 'FIR/QAQCTaskManagementFir',

  //--------------------MIR/GetAllGRN_NOForWeb?projectNo=5706--------------------//

  MIRGetAllGRN_NOForWeb: 'MIR/GetAllGRN_NOForWeb',

  //---------------------Issue/GetNcrTaskManagement-----------------------//

  IssueGetNcrTaskManagement: 'Issue/GetNcrTaskManagement',

  //-------------------MIR/IsBoqReadyForMIRUpdate----------------//

  MIRIsBoqReadyForMIRUpdate: 'MIR/IsBoqReadyForMIRUpdate',

  //---------------api/Issue/GetNCR------------------------//

  apiIssueGetNCR: 'Issue/GetNCR',

  //---------------Issue/UpdateNCRStatus----------/

  IssueUpdateNCRStatus: 'Issue/UpdateNCRStatus',

  //------------Issue/RespectiveSiteEngineerDropDown----/

  IssueRespectiveSiteEngineerDropDown: 'Issue/RespectiveSiteEngineerDropDown',

  //-------------------/Issue/RespectivePersonDropDown-------------/

  IssueRespectivePersonDropDown: 'Issue/RespectivePersonDropDown',

  //----------------------------DPR/CalenderforConstructionManage----------/

  DPRCalenderforConstructionManage: 'DPR/CalenderforConstructionManager',

  //--------------------/Reports/ConstructionManagerDropdown-------------//

  ReportsConstructionManagerDropdown: 'Reports/ConstructionManagerDropdown',

  //------------------------Project/CreateCMActivityAssignment------------//

  ProjectCreateCMActivityAssignment: 'Project/CreateCMActivityAssignment',

  //-----------------------DPR/GetDprStatusByDateAsync-------------------//

  DPRGetDprStatusByDateAsync: 'DPR/GetDprStatusByDateAsync',

  //------------ProjectGetCMActivityAssignment------------------ProjectGetCMActivityAssignment

  ProjectGetCMActivityAssignment: 'Project/GetCMActivityAssignment',

  //-----------------Reports/SiteEngineerDropdown--------------//

  ReportsSiteEngineerDropdown: 'Reports/SiteEngineerDropdown',

  //-----------------Employee/GetTenderDocuments-----------//

  EmployeeGetTenderDocuments: 'Employee/GetTenderDocuments',

  //----------------/DPR/GetDPRDashBoardDetails_ForWeb-----------//

  DPRGetDPRDashBoardDetails_ForWeb: 'DPR/GetDPRDashBoardDetails_ForWeb',

  //----------Employee/GetUserManual-----------------//

  EmployeeGetUserManual: 'Employee/GetUserManual',

  //------------DPR/GetWorkmanshipMaterialWastage--------------//

  DPRGetWorkmanshipMaterialWastage: 'DPR/GetWorkmanshipMaterialWastage',

  //-------------------Issue/RespectiveDepartmentDropDown------------------//

  IssueRespectiveDepartmentDropDown: 'Issue/RespectiveDepartmentDropDown',

  //------------------FIR/FIRBOQCalculationNextLevelInfo-------------------//

  FIRFIRBOQCalculationNextLevelInfo: 'FIR/FIRBOQCalculationNextLevelInfo',

  //-----------MIR/MIRBOQCalculationNextLevelInfo---------------------------//

  MIRBOQCalculationNextLevelInfo: 'MIR/MIRBOQCalculationNextLevelInfo',

  //-------------MIR/GetMaterialSubmissionById-------------------//

  MIRGetMaterialSubmissionById: 'MIR/GetMaterialSubmissionById',

  //reports api
  Reports: 'Reports/filter',
  DisciplineDropdown: 'Reports/DisciplineDropdown',
  WBSSystemDropdown: 'Reports/WBSSystemDropdown',
  ActivityIdDropdown: 'Reports/ActivityIdDropdown',
  BOQNoDropdown: 'Reports/BOQNoDropdown',
  ConstructionManagerDropdown: 'Reports/ConstructionManagerDropdown',
  SiteEngineerDropdown: 'Reports/SiteEngineerDropdown',

  //-------FIR/UpdateBOQQuantitiesForFIR-----------------//

  FIRUpdateBOQQuantitiesForFIR: 'FIR/UpdateBOQQuantitiesForFIR',

  //----------------UpdateBOQQuantitiesForMIR---------------//

  UpdateBOQQuantitiesForMIR: 'MIR/UpdateBOQQuantitiesForMIR',

  // -----------------MIR/GetMaterialReceiptForQs-----------//

  MIRGetMaterialReceiptForQs: 'MIR/GetMaterialReceiptForQs',

  //--------------Employee/AllowMultipleUser----------//

  EmployeeAllowMultipleUser: 'Employee/AllowMultipleUser',

  //------------------Employee/AllowMultipleUser----------//

  DPRGetActivityBoqs: 'DPR/GetActivityBoqs',

  //---------------------FIR/FIRMaterialDetails------------//

  FIRMaterialDetails: 'FIR/FIRMaterialDetails',

  //-----------------FIR/AllocateFIRMaterials-------------//

  FIRAllocateFIRMaterials: 'FIR/AllocateFIRMaterials',

  //-----------------FIR/MaterialUtilizedBreakdown---------//

  FIRMaterialUtilizedBreakdown: 'FIR/MaterialUtilizedBreakdown',

  //-----------------Td_Hrms/GetOTApprovalDetails---------//
  EmployeeTimeSheet: 'Td_Hrms/GetOTApprovalDetails',

  //-----------------Td_Hrms/UpdateOTApprovalDetails---------//
  UpdateOtDetails: 'Td_Hrms/UpdateOTApprovalDetails',

  //-----------------Td_Hrms/UpdateOTApprovalDetails---------//
  UpdateOtDetailsForHrmsDb: 'Td_Hrms/PostOTApprovalToHRMS',

  //----------------- ---------//
  resetOtDeails: 'Td_Hrms/ResetDetails',

  //------------------GetEmployeesDiscipline---------------//

  GetEmployeesDiscipline: 'Employee/GetEmployeesDiscipline',

  //----------Employee/UpdateQAQC_MirDiscipline----------------//

  EmployeeUpdateQAQC_MirDiscipline: 'Employee/UpdateQAQC_MirDiscipline',

  //----------Employee/GetUpdatedDisciplineEmployees----------------//

  UpdatedDisciplineEmployees: 'Employee/GetUpdatedDisciplineEmployees',

  //----------------FIRNODETAILS-----------------------------//

  FIRNODETAILS: 'MIR/GetFirNoDetail',

  //----------------/MIR/GetMIRBillGenerationBreakDown-----------------------------//

  ChildMirBillDetils: 'MIR/GetMIRBillGenerationBreakDown',

  //----------------/FIR/GetFIRBillGenerationBreakDown-----------------------------//

  ChildFirBillDetils: 'FIR/GetFIRBillGenerationBreakDown',

  //----------------FIR/ResetFIRMaterialsAsync-----------------------------//

  resetMaterialLink: 'FIR/ResetFIRMaterialsAsync',

  //----------------FIR/ResetFIRMaterialsAsync-----------------------------//

  getAllMaterialList: 'FIR/GetUnusedMaterials',

  //----------------FIR/ResetFIRMaterialsAsync-----------------------------//
  postFirMaterial: 'FIR/LinkMaterialToMIRAsync',

  //----------------FIR/Store_Non_BOQMaterials-----------------------------//

  updateNonBoqMat: 'FIR/Store_Non_BOQMaterials',

  //----------------FIR/Store_Non_BOQMaterials-----------------------------//

  activityByBoqNo: 'DPR/GetActivitiesUnderBoq',

  //----------------FIR/Store_Non_BOQMaterials-----------------------------//

  getAllActivitySubmission: 'DPR/GetActivityProgress',

  getAllProjectOverview: 'QS_BOQ/GetAllProjectBoqDetails',

  //------------------GetSubContractVendorsDropDown-----------------//

  GetSubContractVendorsDropDown: 'DPR/GetSubContractVendorsDropDown',

  //--------------------GetSubContractQuantifications------------------//

  GetSubContractQuantifications: 'FIR/GetSubContractQuantifications',

  //--------------------DPR/GetPDDashBoardDeatails------------------//

  pdDashboardCount: 'DPR/GetPDDashBoardDeatails',

  //--------------------DPR/GetPDDashBoardDeatails------------------//

  finalizeRegularHrs: 'Td_Hrms/PostREApprovalToHRMS',

  //-------------GetBOQQuantifyQtyforIPAGenerations------------------//

  GetBOQQuantifyQtyforIPAGenerations: 'FIR/GetBOQQuantifyQtyforIPAGenerations',

  //--------------FIR/IPAGeneration-----------//

  FIRIPAGeneration: 'FIR/IPAGeneration',

  //--------------FIR/GetBOQQuantifyQtyforIPC-----------//

  GetBoqForIPC: 'FIR/GetBOQQuantifyQtyforIPC',

  //--------------FIR/IPCGeneration-----------//

  FIRIPCGeneration: 'FIR/IPCGeneration',


  //--------------FIR/InvoiceGenerationPost-----------//

  ipaInvoicePost: 'FIR/InvoiceGenerationPost',

  //--------------FIR/InvoiceGenerationPost-----------//

  getInvoiceGeneration: 'FIR/GetInvoiceGeneration',

  //--------------FIR/GetIPAandIPCgenerations-----------//

  getIPAandIPCGeneration: 'FIR/GetIPAandIPCgenerations',

  updateInvoiceDetails: 'FIR/UpdateInvoiceDetails',


  //--------------FIR/SubContractIPAGeneration---------//

  FIRSubContractIPAGeneration: 'FIR/SubContractIPAGeneration',

  //-------------------FIR/GetBOQQuantifyQtyforIPAGenerationsforSubContract-----------//

  FIRGetBOQQuantifyQtyforIPAGenerationsforSubContract: 'FIR/GetBOQQuantifyQtyforIPAGenerationsforSubContract',

  //-----------------FIR/SubContractGetBOQQuantifyQtyforIPC-------------//

  FIRSubContractGetBOQQuantifyQtyforIPC: 'FIR/SubContractGetBOQQuantifyQtyforIPC',

  //---------------FIR/SubContractIPCGeneration--------------//

  FIRSubContractIPCGeneration: 'FIR/SubContractIPCGeneration',

  //-----------------FIR/SubContractInvoiceGenerationPost----------------//

  FIRSubContractInvoiceGenerationPost: 'FIR/SubContractInvoiceGenerationPost',

  //--------------FIR/GetInvoiceGeneration Invoice-----------------------//

  FIRGetInvoiceGeneration: 'FIR/GetInvoiceGeneration',

  //-----------GetSubContractIPAandIPCgenerations Summary Log-----------------//

  GetSubContractIPAandIPCgenerations: 'FIR/GetSubContractIPAandIPCgenerations',

  //-----------------------SubContractGetInvoiceGeneration----------------//

  SubContractGetInvoiceGeneration: 'FIR/SubContractGetInvoiceGeneration',

  //-----------------------FIR/BoqQuantificationFir----------------//

  firQuantificationList: 'FIR/BoqQuantificationFir',

  firQuantificationForIpc: 'FIR/PostCurrentQtyforIPC',

  //-----------------------FIR/BoqQuantificationFir----------------//

  resetFirCurrentQty: 'FIR/ResetCurrentQty',

  //-----------------------FIR/IPCBoqQuantificationFir----------------//

  firQuantificationForIPC: 'FIR/IPCBoqQuantificationFir',

  //-----------------------FIR/IPCBoqQuantificationFir----------------//

  firLogForInvoiceGeneration: 'FIR/GetUsedFIRForIPAandIPC',


  mirLogForInvoiceGeneration: 'FIR/GetUsedMirforIPAandIPC',

  uploadQsFileUpload: 'QS_BOQ/QSDocumentUpload',

  getUploadedFileForQs: 'QS_BOQ/GetQSDocumentUpload',

  getIpcTaskManagement: 'QS_BOQ/GetIPCInvoiceTaskManagement',

  getAllProjectInfo: '',

  //----------SubContractBoqQuantificationFir------------//

  SubContractBoqQuantificationFir: 'FIR/SubContractBoqQuantificationFir',

  //-----FIR/SubContractPostCurrentQty-------//

  FIRSubContractPostCurrentQty: 'FIR/SubContractPostCurrentQty',

  // -----SubContractResetCurrentQty------------//

  SubContractResetCurrentQty: 'fir/SubContractResetCurrentQty',

  //------------SubContractIPCBoqQuantificationFir-----------//

  SubContractIPCBoqQuantificationFir: 'fir/SubContractIPCBoqQuantificationFir',

  //----------GetUsedMirforSubContractIPAandIPC-----------//

  GetUsedMirforSubContractIPAandIPC: 'FIR/GetUsedMirforSubContractIPAandIPC',

  //--------------FIR/SubContractPostCurrentQtyforIPC--------------//

  FIRSubContractPostCurrentQtyforIPC: 'FIR/SubContractPostCurrentQtyforIPC',

  //-------------GetUsedFIRForSubContractIPAandIPC------------------//

  GetUsedFIRForSubContractIPAandIPC: 'Fir/GetUsedFIRForSubContractIPAandIPC',

  qsUpdateProject: 'QS_BOQ/UpdateProjectDetails',

  //------------QS_BOQ/GetPDDashboardDetails-------//

  QS_BOQGetPDDashboardDetails: 'QS_BOQ/GetPDDashboardDetails',

  updateBOQVariation: 'QS_BOQ/PostChangeOrderBoqVariation',

  getAllBoqVariationDropdown: 'QS_BOQ/GetAllChangeOrderDropdowns',

  getOverallOtAmount: 'Td_Hrms/GetTotalApprovedOTAmount',

  getOverallRegularAmount: 'Td_Hrms/GetTotalApprovedRegularAmount',

  //-------Td_Hrms/GetApprovalPayrollPeriod-----------//

  Td_HrmsGetApprovalPayrollPeriod: 'Td_Hrms/GetApprovalPayrollPeriod',

  //---------------Td_Hrms/GetConsolidatedPayrolldetails?------------//

  Td_HrmsGetConsolidatedPayrolldetails: 'Td_Hrms/GetConsolidatedPayrolldetails',

  //--------------Td_Hrms/GetProjectWisePayrolldetails-------------------//

  Td_HrmsGetProjectWisePayrolldetails: 'Td_Hrms/GetProjectWisePayrolldetails',

  //---------------QS_BOQ/GetOverallBOQQSChart-----------------------------//

  QS_BOQGetOverallBOQQSChart: 'QS_BOQ/GetOverallBOQQSChart',

  //--------DPR/GetProjectProgressStatus---------------//

  DPRGetProjectProgressStatus: 'DPR/GetProjectProgressStatus',

  getMirFieldsByProjectId: 'MIR/GetPostFormData',

  getMirNoFormat: 'MIR/GetMIRNumberFormat',

  postMirFormat: 'MIR/PostMIRNumberFormat',

  updateMirFields: 'MIR/PostFormData',

  updateMirFormatByProjectId: 'MIR/PostMIRNumberFormat',

  getAllMultilingual: "Transalation/GetTransalation",

  updateMultilingual: "Transalation/UpdateTransalation",

  addMultilingual: "Transalation/PostNewDataForTransalation",

  boqActivityList: 'QS_BOQ/GetBoqBreakdownActivity',

  //----------GetBoqDetailsData--------------//

  GetBoqDetailsData: 'QS_BOQ/GetBoqDetailsData',

  firIpcValue: 'DPR/GetFIRQuantifiedValueandIPCContractValue',

  sGraph: 'DPR/SGraph',

  employeeExcelUpload: 'ExcelDataUpload/upload-employee-excel',

  boqExcelUpload: 'ExcelDataUpload/upload-boq-activity-excel',

  masterUploadLog: 'ExcelDataUpload/excel-upload-history',

  //-----------GetSummaryAmountDetails-------------------------//

  GetSummaryAmountDetails: 'QS_BOQ/GetSummaryAmountDetails',

  ipcFiles: 'ExcelDataUpload/GetAllBHIMFiles',

  getIpcFileById: 'ExcelDataUpload/GetBHIMFiles-by-id',

  invoicePerviousValue: 'QS_BOQ/GetInvoicePrevious',

  //------------Employee/GetOrganizationChart-----------------------//

  EmployeeGetOrganizationChart: 'Employee/GetOrganizationChart',


  getQaqcEngineerList: 'Employee/GetQAQCEngineers',

  transferQaQcEngineer: 'Employee/TransferEmployeeTasksAsync',

  transferQaQcHistory: 'Employee/GetTransferEmployeeLog',

  pdIpcQsChart: 'FIR/IPAIPCInvoiceSummaryChartInfo',

  variationOrderSummary: 'QS_BOQ/GetVariationChangeOrderBoq',

  mandatoryField: 'Transalation/GetMandatoryFields',

  updateMandatoryField: 'Transalation/OverrideProjectMandatoryFields',

  addUpdateMandatoryField: 'Transalation/CreateOrUpdateGlobalMandatoryFields',

  getYearsForTimesheet: 'Td_Hrms/GetTDCMProcessPayrollYear',

  getMonthForTimesheet: 'Td_Hrms/GetTDCMProcessPayrollMonth',

  getYearForViewTimesheet: 'Td_Hrms/GetTDCMCompletedPayrollYear',

  getMonthForViewTimesheet: 'Td_Hrms/GetTDCMCompletedPayrollMonth',

  //----------------getDocument------------------------//

  GetDocumentTypes: 'DPR/GetDocumentTypes',

  //-------------DPR/CreateDocumentTypes--------------------//

  DPRCreateDocumentTypes: 'DPR/CreateDocumentTypes',

  //ProjectDetails
  ProjectDetails: 'WhatAppReport/ProjectDetails',
  
  //ActivityOverview
  ActivityOverview: 'WhatAppReport/ActivityOverview',

  //MIRandFIRdetailsOverview
  MIRandFIRdetailsOverview: 'WhatAppReport/MIRandFIRdetailsOverview',

  //EmployeeOverview
  EmployeeOverview: 'WhatAppReport/EmployeeOverview',

  //----------/WhatAppReport/DPROverview-------//
  WhatAppReportDPROverview:'WhatAppReport/DPROverview',
  
  //-------api/Employee/DPRDetails-------//

  EmployeeDPRDetails:'Employee/DPRDetails',

  //----------WhatAppReport/dprPerfomanceScorecard---------//

  WhatAppReportdprPerfomanceScorecard: 'WhatAppReport/dprPerfomanceScorecard',

  UploadDailyReport: 'WhatAppReport/UploadDailyReport',

  ProjectCpiSpiTrend: 'DPR/GetProjectCpiSpiTrend',
  boqschedule:'Project/GetBoqScheduleTillDate',
  GetBoqForecastTillDates:'Project/GetBoqForecastTillDate',
PaymentOutstandings:'QS_BOQ/GetClientAmountReceived',

//----------Account/AccountDeactivationWeb--------//
AccountAccountDeactivationWeb: 'Account/AccountDeactivationWeb',

//------------------GetEligibleTaskTransferEmployees------------------//

GetEligibleTaskTransferEmployees: 'Employee/GetEligibleTaskTransferEmployees',

//---Td_Hrms/GetQuickPayDetails-----//

GetQuickPayDetails: 'Td_Hrms/GetQuickPayDetails',

//-------------Td_Hrms/PostEmployeeQuickPayDetailsToHRMS----------------//

PostEmployeeQuickPayDetailsToHRMS: 'Td_Hrms/PostEmployeeQuickPayDetailsToHRMS',

//------------Td_Hrms/UpdateEmployeeQuickPayDetails-------//

UpdateEmployeeQuickPayDetails: 'Td_Hrms/UpdateEmployeeQuickPayDetails',

//------------Td_Hrms/GetQuickPayProjectCount-------//

GetQuickPayProjectCount: 'Td_Hrms/GetQuickPayProjectCount',

//--------------Td_Hrms/GetTimeSheetHistory----------------//

Td_HrmsGetTimeSheetHistory:'Td_Hrms/GetTimeSheetHistory',
allrecordsshow:'Td_Hrms/GetAllData'
}

