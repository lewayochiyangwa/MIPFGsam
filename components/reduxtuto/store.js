import { configureStore } from "@reduxjs/toolkit";
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import storage from 'redux-persist/lib/storage'; // defaults to localStorage
import counterReducer from "./counter/CounterSlice";
import booleanReducer from "./counter/ModalControlSlicer";
import accountdetailsReducer from "./counter/AccountDetailsSlice";
import clientparamsReducer from "./params/ClientParamsSlice";
import clienteditReducer from "./clientedit/ClientEditSlice";
import navigationReducer from "./navigation/NavigationSlice";
import workdateparamsReducer from "./params/WorkDateParamsSlice";
import userparamsReducer from "./params/UserParamsSlice";
import permissionsparamsReducer from "./params/PermissionsParamsSlice";
import counterpartyAccReducer from "./clientedit/countepartyAccSlice";
import licenseparamsReducer from "./license/LicenseParamsSlice";
import clientcreationtypeparamsReducer from "./navigation/ClientCreatonTypeSlice";
import maintabsparamsReducer from "./navigation/MainTabsParamsSlice";
import eqreportsparamsReducer from "./navigation/EQReportsSlice";


// Persist configuration for clientparams
const persistConfig = {
  key: 'clientparams',
  storage,
  whitelist: ['data'], 
  version: 1,
};
const eqreportsparamsConfig = {
  key: 'eqreportsparams',
  storage,
  whitelist: ['data'], 
  version: 1,
};



const persistmaintabsparamsConfig = {
  key: 'maintabsparams',
  storage,
  whitelist: ['data'], 
  version: 1,
};
const persistclientcreationtypeConfig = {
  key: 'clientcreationtypeparams',
  storage,
  whitelist: ['data'], 
  version: 1,
};


const persistConfigLicense = {
  key: 'licenseparams',
  storage,
  whitelist: ['data'], 
  version: 1,
};


const persistConfigWorkDate = {
  key: 'workdateparams',
  storage,
  whitelist: ['workdate'], 
  version: 1,
};

const persistUserConfig = {
  key: 'userparams',
  storage,
  whitelist: ['data'], 
  version: 1,
};

const persistPermissionsConfig = {
  key: 'permissionsparams',
  storage,
  whitelist: ['data'],
  version: 1,
};


const persistedClientParamsReducer = persistReducer(persistConfig, clientparamsReducer);
const persistedWorkDateParamsReducer = persistReducer(persistConfigWorkDate, workdateparamsReducer);
const persistedUserParamsReducer = persistReducer(persistUserConfig, userparamsReducer);
const persistedPermissionsParamsReducer = persistReducer(persistPermissionsConfig, permissionsparamsReducer);
const persistedLicenseParamsReducer = persistReducer(persistConfigLicense, licenseparamsReducer);
const persistedClientcreationtypeReducer = persistReducer(persistclientcreationtypeConfig, clientcreationtypeparamsReducer);
const persistedMainTabsParamsReducer = persistReducer(persistmaintabsparamsConfig, maintabsparamsReducer);
const persistedEQReportsParamsReducer = persistReducer(eqreportsparamsConfig, eqreportsparamsReducer);

export const store = configureStore({
  reducer: {
    accountdetails: accountdetailsReducer,
    counter: counterReducer,
    boolean: booleanReducer,
    clientparams: persistedClientParamsReducer, 
    clientcreationtypeparams: persistedClientcreationtypeReducer, 
    navigation: navigationReducer,
    clientedit:clienteditReducer,
    workdateparams: persistedWorkDateParamsReducer, 
    userparams: persistedUserParamsReducer,
    permissionsparams: persistedPermissionsParamsReducer, 
    counterpartyAcc: counterpartyAccReducer, 
    licenseparams: persistedLicenseParamsReducer, 
    maintabsparams: persistedMainTabsParamsReducer,
    eqreportsparams: persistedEQReportsParamsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

// Create persistor
export const persistor = persistStore(store);

export var RootState = store.getState();
export var AppDispatch = store.dispatch;