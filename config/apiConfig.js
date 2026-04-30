// API Configuration
// This file contains all API endpoints and configuration values
//kkk pakashata
const API_CONFIG = {
  // Base URLs
  BASE_URL: process.env.REACT_APP_API_BASE_URL ||  "https://localhost:44356",//"https://taren-unordinary-dartingly.ngrok-free.dev",//"https://localhost:44356",//"http://localhost:5000",////"https://holly-unosmotic-evelyne.ngrok-free.dev",//"https://localhost:44356",
  BASE_URL2: process.env.REACT_APP_API_BASE_URL || "http://localhost:8300",
  // Authentication
  AUTH: {
    LOGIN: "/api/UserSetUp/Login",
  },

  ANALYTICS: {
    COUNTERDETAILS: "/api/Dashboard/CounterDetails",
    TRANSACTION: "/api/Dashboard/Transaction",
    CLIENTDETAILS: "/api/Dashboard/ClientDetails",

    SHAREMOVEMENT: "/api/Dashboard/ShareMovement",
    MATURITIESCASHMOVEMENT: "/api/Dashboard/MaturitiesCashMovement",
    PLACEMENTSCASHMOVEMENT: "/api/Dashboard/PlacementsCashMovement",

    CashForeCast: "/api/Dashboard/CashForeCast",
    CASHFLOW_FORECAST_DATA: "/api/Dashboard/CashFlowForecast_Data",
    MaturitiesActualCash: "/api/Dashboard/MaturitiesActualCash",
    TOP5_GAINS_LOSSES: "/api/Dashboard/Top5GainsAndLosses",
    FUNDS_UNDER_MANAGEMENT: "/api/Dashboard/FUNDSUNDERMANAGEMENT",
    FUNDS_UNDER_MANAGEMENT_DETAIL: "/api/Dashboard/FUNDSUNDERMANAGEMENT"
  },

  //Equities Portfolio
  EQUITIES_PORTFOLIO: {
    TAKEON_LIST: "/api/Equity/Portfolio/TakeonList",
    PERFOMANCE_LIST: "/api/Equity/Portfolio/PerformanceList",
    OTHER_ASSETS_LIST: "/api/Equity/Portfolio/OtherAssetsList",
    OUTSTANDING_DIVIDENDS_LIST: "/api/Equity/Portfolio/OutstandingDividendsList",
    EQAccountPortfolioWithSummary: "/api/Equity/Portfolio/EQAccountPortfolioWithSummary",
    EQCounterpartyPortfolio: "/api/Equity/Portfolio/EQCounterpartyPortfolio",
    EQModifiedDietzReturn: "/api/Equity/Portfolio/EQModifiedDietzReturn",
    EQUptakeDeals: "/api/Equity/Portfolio/EQUptakeDeals"

  },

  // EQ TRANS
  EQTRANSACTION: {
    CREATE: "/api/EQTransactions/Create",
    TRANS_CONFIRM: "/api/EQTransactions/ConfirmTransaction",
    TRANS_UNCONFIRM: "/api/EQTransactions/UnConfirmTransaction",
    TRANS_REJECT: "/api/EQTransactions/EQRejectTransaction",
    TRANS_UNREJECT: "/api/EQTransactions/EQUnRejectTransaction"

  },

  // TRANS
  TRANSACTION: {
    CREATE: "/api/transaction/Transactions/Create",
    TRANS_CONFIRM: "/api/transaction/Transactions/Confirm",
    TRANS_REJECT: "/api/transaction/Transactions/Reject",
    BALANCING_ACCOUNT: "/api/transaction/Transactions/BalancingAccountDetails",
  },



  // Orders
  ORDERS: {
    CREATE_ACCOUNT: "/api/MoneyMarket/OrderCreateAccount",
    ACCOUNT_SEARCH: "/api/transaction/Transactions/AccountSearch",
    ORDERLIST: "/api/MoneyMarket/OrderList_Old",
    ORDER_CONFIRM: "/api/MoneyMarket/OrderConfirm",
    MMOrderCreate: "/api/MoneyMarket/OrderCreate_Old",

  },

  PARAMS: {
    CLIENT_PARAMS: "/api/client/Params",
    BANK_DETAILS_PARAMS: "/api/client/Params/BankDetailsParams",
    ACCOUNT_PARAMS: "/api/client/Params/AccountParams",
    WORK_DATE: "/api/ApplicationParameters/Workdate",
    PERMISSIONS_PARAMS: "/api/client/Params/FormPermissions",
    PARAMS_COUNTER: "/api/ParamsCounter",


  },
  // Equities
  // Equities
  EQUITIES: {
    EQTRANS_LIST: "/api/Equity/TransactionsList",
    EQACCOUNT_DETAILS: "/api/Equity/Client/EQAccountDetails",
    SHARE_DEAL_CONFIRMATION: "/api/Equity/ShareDealConfirmation",
    SHARE_DEAL_REJECTION: "/api/Equity/ShareDealRejection",
    EQORDERS_LIST: "/api/Equity/EQExternalOrdersListWithSummary",
    EQINTERNAL_ORDERS_LIST: "/api/Equity/EQInternalOrderList",
    EQCUSTODIAL_GROUP: "/api/Equity/EQCustodialGroup",
    STOCK_BROKERS: "/api/Equity/StockBrokers",

    EQORDER_CREATE: "/api/Equity/Orders/EQOrderCreate",
    EQINTERNALORDER_CREATE: "/api/Equity/Orders/EQInternalOrderCreate",
    EQInternalOrderView: "/api/Equity/InternalOrderView",
    EQInternalOrderAllocationView: "/api/Equity/InternalOrderAllocationView"
  },

  EQUITIES_BROKER: {
    BATCH_CREATE: "/api/EquitiesBrokers/BatchCreate",
    BROKERS_LIST: "/api/EquitiesBrokers/EQBatchListWithSummary",
    BROKERS_ITEM_LIST: "/api/EquitiesBrokers/EQBatchDealsList",
    BROKERS_TRANSACTIONS: "/api/EquitiesBrokers/EQBatchTransactions",
    BATCH_DETAILS: "/api/EquitiesBrokers/BatchDetails",
    FILTERED_BANK_ACCOUNTS: "/api/EquitiesBrokers/FilteredBankAccountDetails",
    SETTLE_BATCH: "/api/EquitiesBrokers/SettleBatch",
    SET_BATCH_SETTLED_STATUS: "/api/EquitiesBrokers/SetBatchSettledStatus",
    SETTLE_SHARE_DEAL: "/api/EquitiesBrokers/SettleShareDeal",
  },

  // Money Market
  MONEYMARKET: {
    MMTRANS_LIST: "/api/MoneyMarket/TransactionList",
    ACCOUNT: "/api/transaction/Transactions/Account",
    CLIENT_ACCOUNT: "/api/MoneyMarket/MMClientAccountTransaction",
    ORDER_CREATE_ACCOUNT: "/api/MoneyMarket/OrderCreateAccount",
    PLACEMENT_LIST: "/api/money_market/MMOrderPlacements/placement_list",

    ORDER_ALLOCATION_LIST: "/api/MoneyMarket/MMAllocationOrderList",
    ORDER_ALLOCATION_ITEMLIST: "/api/MoneyMarket/MMAllocationOrderItemList",

    ORDER_ALLOCATIONITEMLIST_REJECT: "/api/MoneyMarket/AllocationOrderItemReject",
    ORDER_ALLOCATIONITEMLIST_CONFIRM: "/api/MoneyMarket/AllocationOrderItemConfirm",

    DEAL_VIEW: "/api/money_market/MMOrderPlacements/DealView",
    DEAL_TERMINATE: "/api/money_market/MMOrderPlacements/DealTerminate",
    Account_Search: "api/MoneyMarket/AccountSearch",
    MATURITIES: "/api/MoneyMarket/Maturities"
  },

  CLIENT: {
    CLIENT_LIST: "/api/Client/ClientList",
    COUNTERPARTY_LIST: "/api/Client/CounterpartyList",
    COUNTERPARTY_VIEW: "/api/Client/CounterpartyView",
    CREATE_COUNTERPARTY: "/api/Client/CreateCounterparty",
    CREATE_UPDATE_ACCOUNT: "/api/client/Account/CreateUpdateAccount",
    CLIENT_RISK_ACCOUNTS: "/api/client/Account/AccountList2",
    CLIENT_SEARCH: "/api/client/Search",
    CLIENT_VIEW: "/api/client/View/ClientView",
    BASIC_ACCOUNT_DETAILS: "/api/transaction/Transactions/Account",
    CONTACT_CREATE_EX2: "/api/client/Contact/ContactCreateEx2",
    COUNTERPARTY_CONTACT_LIST: "/api/client/Contact/CounterpartyContactList",
  },

  DASHBOARDS: {
    DEAL_NOTESLIST: "/api/MMDealNotes/DealNotes/List",
    SECURITIES_LIST: "/api/MMDashboard/Securities/List",
    DEAL_SECURED_LIST: "/api/MMDashboard/Securities/DEALSECUREDLIST",

    DEAL_UNSECURED_LIST: "/api/MMDashboard/Securities/DEALUNSECUREDLIST",
    SECURITIES_LIST: "/api/MMDashboard/Securities/List",

    RUNNING_DEAL_LIST: "/api/RunningDeals/RunningDealList",
  },

  BONDS: {
    DEAL_LIST:            "/api/Bonds/spMMBondDealList",
    DEAL_ALLOCATION_LIST: "/api/Bonds/spMMBondDealAllocationList",
    ISSUED_LIST:          "/api/Bonds/IssuedMMBondList",
    BOND_VIEW:            "/api/Bonds/MMBondView",
    BOND_PRICE_LIST:      "/api/Bonds/spMMBondPriceList",
    BOND_COUPON_LIST:     "/api/Bonds/MMBondCouponList",
    BOND_ALLOCATION_LIST:  "/api/Bonds/MMBondAllocationList",
    BOND_MATURE_UNMATURE:  "/api/Bonds/MMBondMature-UnMature",
    BOND_COUPON_SETTLE:    "/api/Bonds/MMBondCouponSettle",
    BOND_COUPON_VIEW:      "/api/Bonds/spMMBondCouponView",
    BOND_COUPON_REDEEM:    "/api/Bonds/MMBondCouponRedeem",
    BOND_COUPON_CREATE:    "/api/Bonds/MMBondCouponCreate",
    BOND_CREATE:           "/api/Bonds/MMBondCreate",
  },

  REPORTS: {
    DEAL_NOTES: "/v1/api/DealNotes",
  },

  USER_SETUP: {
    USER_LIST: "/api/UserSetUp/UserList",
    USER_ROLE_LIST: "/api/UserSetUp/UserRoleList",
    USER_CREATE: "/api/UserSetUp/UserCreate",
    USER_GROUPS_PARAMS: "/api/UserSetUp/UserGroups",
    USER_ROLES_LIST: "/api/UserSetUp/UserRoleList",
    USER_ROLE_ASSIGN: "/api/UserSetUp/UserRoleAssign",
    LICENSE_STATUS: "/api/License/status"
  }
};
//api/MoneyMarket/AccountSearch
// Helper function to build full URLs
export const getApiUrl = (endpoint) => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

// Helper function to get endpoint by path
export const getEndpoint = (path) => {
  const keys = path.split(".");
  let value = API_CONFIG;

  for (let key of keys) {
    value = value[key];
    if (!value) {
      console.warn(`Endpoint not found: ${path}`);
      return null;
    }
  }

  return value;
};

export default API_CONFIG;
