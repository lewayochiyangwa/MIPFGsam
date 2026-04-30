// API Configuration
// This file contains all API endpoints and configuration values
//something new
const API_CONFIG2 = {
  // Base URLs
  BASE_URL: process.env.REACT_APP_API_BASE_URL || "https://taren-unordinary-dartingly.ngrok-free.dev",// "http://localhost:8300",//"https://geesoft.ngrok.dev",// 
  // Authentication
  AUTH: {
    LOGIN: "/v1/api/login",
  },


  REPORTS: {
    DEAL_NOTES: "/v1/api/DealNotes",
    TRANS_TICKET: "/v1/api/TransactionTickets",

  },

  MMREPORTS: {
    TARGET_ANALYSIS: "/v1/api/target_analysis",
    TARGET_ANALYSIS_SECTOR: "/v1/api/target_analysis_sector",


    MONEY_MARKET_MATURITIES: "/v1/api/money_market_maturities",
    MONEY_MARKET_CLIENT_MATURITIES: "/v1/api/money_market_client_maturities",
    MONEY_MARKET_DEPOSIT_MATURITIES: "/v1/api/money_market_deposit_maturities",
    MONEY_MARKET_BOND_MATURITIES: "/v1/api/money_market_bond_maturities",
    MONEY_MARKET_CLIENT_BOND_MATURITIES: "/v1/api/money_market_client_bond_maturities",

    MONEY_MARKET_UNSETTLED_FUNDS: "/v1/api/money_market_unsettled_funds",
    MONEY_MARKET_COUNTERPARTY_LIMITS: "/v1/api/money_market_counterparty_limits",
    MONEY_MARKET_MANAGED_FUNDS: "/v1/api/money_market_managed_funds",

    MONEY_MARKET_CASHFORECAST: "/v1/api/money_market_cash_forecast",
    MONEY_MARKET_OUTSTANDING_ALLOCATIONS: "/v1/api/money_market_outstanding_allocations",
    MONEY_MARKET_EXPOSURE_BOND: "/v1/api/money_market_exposure_bond",
    MONEY_MARKET_EXPOSURE_CLIENT_BOND: "/v1/api/money_market_exposure_client_bond",
    MONEY_MARKET_EXPOSURE_CLIENT: "/v1/api/money_market_exposure_client",
    MONEY_MARKET_EXPOSURE_LIST: "/v1/api/money_market_exposure_List",

    MONEY_MARKET_PURCHASES: "/v1/api/money_market_purchases",
    MONEY_MARKET_BOND_PURCHASES: "/v1/api/money_market_bond_purchases",
    MONEY_MARKET_CLIENT_BOND_PURCHASES: "/v1/api/money_market_client_bond_purchases",
    MONEY_MARKET_PRESCRIBED_BONDS: "/v1/api/money_market_prescribed_bonds",
    MONEY_MARKET_UNPRESCRIBED_BONDS: "/v1/api/money_market_unprescribed_bonds",


    MONEY_MARKET_PRESCRIBED_CLIENT: "/v1/api/money_market_prescribed_client",
    MONEY_MARKET_UNPRESCRIBED_CLIENT: "/v1/api/money_market_unprescribed_client",

  },

};

// Helper function to build full URLs
export const getApiUrl2 = (endpoint) => {
  return `${API_CONFIG2.BASE_URL}${endpoint}`;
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

export default API_CONFIG2;
