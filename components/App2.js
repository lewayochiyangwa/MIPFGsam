"use client";

import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "./App2.css";
import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import axios from "axios";
import {
  Clipboard,
  Hand,
  Handshake,
  Key,
  Landmark,
  LockKeyhole,
  Menu,
  Search,
  User,
  User2,
  UserRoundCog,
  X,
} from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";

import client_details from "./client_details.png";
import trans from "./trans.png";
import portfolio from "./portfolio.png";
import reports from "./reports.png";
import settings from "./settings.png";
import order from "./order.png";
import placements from "./placements.png";
import dashboard from "./dashboard.png";
import target from "./target.png";
import corporate from "./corporate.png";
import list from "./list.png";

import GridTest from "./grid/Grid";
import Orders from "./orders/Orders";
import Transactions from "./transanctions/Transanctions";
import MMTransanctions from "./mm_transanctions/MMTransanctions";

import EQMainReports from "./eq_reports/EQMainReports";
import EQCounters from "./equities/counters/EQCounters";

import EQPortfolio from "./equities/portfolio/EQPortfolio";
import EQOrders from "./equities/orders/EQOrders";
import EQInternalOrders from "./equities/internal_orders/EQInternalOrders";

import MMPlacement from "./mm_placement/MMPlacement";
import Users from "./sys_setup/Users";
import MMDealNotes from "./mm_dashboards/deal_notes/MMDealNotes";
import MMSecurities from "./mm_dashboards/securities/MMSecurities";
import MMRunningDeals from "./mm_dashboards/running_deal/MMRunningDeals";
import MMViewClientTransanctions from "./mm_transanctions/MMViewClientTransanctions";
import MMViewCounterpartyTransanctions from "./mm_transanctions/MMViewCounterpartyTransanctions";
import MMViewBankTransanctions from "./mm_transanctions/MMViewBankTransanctions";
import MMOrderAllocation from "./mm_order_allocation/MMOrderAllocation";
import ClientList from "./client/ClientList";
import ClientEdit from "./client/ClientEdit"; // Adjust path as needed
import ClientsAdd from "./client/ClientsAdd";
import EquitiesBrokers from "./equities/brokers_notes/EquitiesBrokers";
import MMCounterparties from "./mm_counterparties/MMCounterparties";
import Bonds from "./bonds/bond/Bonds";
import IssuedBonds from "./bonds/issued/IssuedBonds";
import { ca, fa, tr } from "zod/v4/locales";
import { get } from "http";
import { store } from "@/components/reduxtuto/store";
import { fetchWorkDateParams } from "@/components/reduxtuto/params/WorkDateParamsSlice";
import { fetchMainTabsParams } from "@/components/reduxtuto/navigation/MainTabsParamsSlice";
import { fetchPermissionsParams } from "@/components/reduxtuto/params/PermissionsParamsSlice";
import { fetchEQReportsShowParams } from "@/components/reduxtuto/navigation/EQReportsSlice";
import { useSelector } from "react-redux";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import { set } from "zod";
import { on } from "events";
/* -------------------------------------------------
   1. DropdownPortal – renders outside the scrollable area
   ------------------------------------------------- */
function DropdownPortal({ children, triggerRect, onClose }) {
  const portalRef = useRef(null);

  // close when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (portalRef.current && !portalRef.current.contains(e.target) && triggerRect) {
        // Close dropdown if clicking outside the portal, regardless of target
        onClose();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [triggerRect, onClose]);

  if (!triggerRect) return null;

  return createPortal(
    <div
      ref={portalRef}
      className="dropdown-portal"
      style={{
        position: "absolute",
        top: triggerRect.bottom + window.scrollY,
        left: triggerRect.left + window.scrollX,
        zIndex: 9999,
      }}
    >
      {children}
    </div>,
    document.body
  );
}

/* -------------------------------------------------
   2. Modules – now toggles a dropdown for "View Transactions"
   ------------------------------------------------- */
function Modules({
  imagez,
  name,
  category,
  onOrderClick,
  onEQOrderClick,
  onTransClick,

  onEQportolioClick,
  onEQInternalOrdersClick,
  onEQReportsClick,
  onClientListClick,

  onMMTransClick,
  onPlacementClick,
  onClientsMainClick,
  onMMOrderAllocationClick,



  setShowOrder,
  setShowEQOrder,
  setShowEQCounters,

  setMMViewType,
  setShowMMViewClient,
  setShowMMViewCounterParty,
  setShowMMViewBank,

  setShowMMDashDealNotes,
  setShowMMDashSecurities,
  setShowMMDashRunningDeals,

  setShowSysUsers,

  setShowEQPortfolio,
  setShowEQInternalOrders,
  setShowEQReports,
  setShowClientsList,
  setShowTrans,
  setShowMMTrans,
  setShowMMPlacement,
  setShowClientsMain,
  setShowMMOrderAllocation,
  setShowClientEdit,
  isActive = false,
  visible = true,
  width = 40,
  height = 40,
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const [rect, setRect] = useState(null);
  const [isMMDashboardDropDown, setIsMMDashboardDropDown] = useState(null);
  const permissionsParamsState = useSelector(
    (state) => state.permissionsparams
  );
  const permissionsRawData = permissionsParamsState?.data || [];
  // ----- existing click logic (unchanged) -----
  const handleClick = () => {

    if (name === "Reports") {
      if (category === "Equities") {
        onEQReportsClick && onEQReportsClick();
      }
    }

    if (name === "Orders") {

      const hasTfrmEQOrders = permissionsRawData.some(
        (item) => item.form === "TfrmEQOrders"
      );
      if (category === "Equities" && hasTfrmEQOrders) {
        onEQOrderClick && onEQOrderClick();
      } else {
        alert("You do not have permission to access Orders for this category.");
      }
    }


    if (name === "Order") {
      console.log(`${category} Order Clicked`);

      const hasTfrmMMOrders = permissionsRawData.some(
        (item) => item.form === "TfrmMMOrder"
      );

      if (category === "Money Market") {
        onOrderClick && onOrderClick();
      }
      /*if (category === "Money Market" && hasTfrmMMOrders) {
        onOrderClick && onOrderClick();
      } else {
        alert("You do not have permission to access Orders for this category.");
      }*/
    }

    if (name === "Transactions") {
      console.log(`${category} Transactions Clicked`);
      if (category === "Money Market") {
        const hasTfrmMMTransaction = permissionsRawData.some(
          (item) => item.form === "TfrmMMTransaction"
        );
        if (hasTfrmMMTransaction) {
          onMMTransClick && onMMTransClick();
        } else {
          alert(
            "You do not have permission to access Money Market Transactions."
          );
        }
      } else {
        onTransClick && onTransClick();
      }
    }

    if (name === "Placements") {
      const hasTfrmMMDealList = permissionsRawData.some(
        (item) => item.form === "TfrmMMDealList"
      );
      onPlacementClick && onPlacementClick();
      /* if (hasTfrmMMDealList) {
           console.log(`${category} PlacementsMM Clicked`);
      onPlacementClick && onPlacementClick();
    }else {
      alert(
        "You do not have permission to access Money Market Placements."
      );
    }*/

    }

    if (name === "Brokers Notes" || name === "Issued") {
      onPlacementClick && onPlacementClick();
    }

    if (name === "Clients") {
      const hasTfrmClient = permissionsRawData.some(
        (item) => item.form === "TfrmClient"
      );
      if (hasTfrmClient) {
        onClientsMainClick && onClientsMainClick();
      } else {
        alert("You do not have permission to access Clients.");
      }
    }

    if (name === "Counterparties" || name === "Bonds") {
      onClientsMainClick && onClientsMainClick();
    }

    if (name == "Portfolio") {
      if (category === "Money Market") {
        console.log("Money Market Portfolio Clicked");
      } else if (category === "Equities") {
        console.log("Equities Portfolio Clicked");
        onEQportolioClick && onEQportolioClick();

      }
    }

    if (name === "Order Allocation") {
      console.log(`${category} Order Allocation Clicked`);
      onMMOrderAllocationClick && onMMOrderAllocationClick();
    }

    if (name === "List") {
      const hasTfrmClientList = permissionsRawData.some(
        (item) => item.form === "TfrmClientList"
      );
      if (hasTfrmClientList) {
        onClientListClick && onClientListClick();
      } else {
        alert(
          "You do not have permission to access Client List." +
          hasTfrmClientList
        );
      }
    }

    // ----- NEW: toggle dropdown for "View Transactions" -----
    if (name === "View Transactions") {
      setOpen((v) => !v);
      return;
    }

    if (name === "Reports") {
      if (category === "Equities") {

      } else {
        setOpen((v) => !v);
      }

      return;
    }

    // ----- NEW: toggle dropdown for "Dashboard" -----
    if (name === "Dashboard") {
      console.log("Dashboard clicked");
      setOpen((v) => !v);
      return;
    }

    if (name === "Corporate Actions") {
      console.log("Corporate Actions");
      setOpen((v) => !v);
      return;
    }


    if (name === "Setup") {
      console.log("Setup clicked");
      setOpen((v) => !v);
      return;
    }


    if (name === "Internal Orders") {
      onEQInternalOrdersClick && onEQInternalOrdersClick();
    }
  };

  // capture trigger position when opening
  useEffect(() => {
    if (open && triggerRef.current) {
      setRect(triggerRef.current.getBoundingClientRect());
    } else {
      setRect(null);
    }
  }, [open]);

  if (!visible) return null;


  return (
    <>
      <div
        ref={triggerRef}
        className={`column ${isActive ? "module-active" : ""}`}
        style={{ cursor: "pointer" }}
        onClick={handleClick}
        visible={visible}
      >
        <div className="icon-container">
          <Image
            src={imagez}
            className="icon"
            alt={name}
            width={width}
            height={height}
          />
        </div>
        <p>{name}</p>
      </div>

      {/* ----- MM Transactions Dropdown ---- */}
      {open && name === "View Transactions" && (
        <DropdownPortal triggerRect={rect} onClose={() => setOpen(false)}>
          <div className="dropdown-content">
            <ul>
              <li
                onClick={() => {
                  console.log("Client clicked");
                  setMMViewType("Client");
                  setShowMMViewClient(true);
                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);

                  setShowOrder(false);
                  setShowTrans(false);
                  setShowClientsMain(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowClientsList(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrder(false);
                  setOpen(false);
                }}
              >
                <div className="inline-flex ">
                  <User2
                    width="16"
                    style={{ color: "#000" }}
                    className="mr-3"
                  />
                  Client
                </div>
              </li>
              <li
                onClick={() => {
                  console.log("CounterParty clicked");
                  setMMViewType("CounterParty");
                  setShowMMViewCounterParty(true);
                  setShowMMViewClient(false);
                  setShowMMViewBank(false);

                  setShowOrder(false);
                  setShowTrans(false);
                  setShowClientsMain(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowClientsList(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrder(false);
                  setOpen(false);
                }}
              >
                <div className="inline-flex ">
                  <Hand
                    width="16"
                    style={{ color: "#C1C720" }}
                    className="mr-3"
                  />
                  CounterParty
                </div>
              </li>
              <li
                onClick={() => {
                  console.log("Bank clicked");
                  setMMViewType("Bank");
                  setShowMMViewBank(true);
                  setShowMMViewClient(false);
                  setShowMMViewCounterParty(false);

                  setShowOrder(false);
                  setShowClientsList(false);
                  setShowTrans(false);
                  setShowClientsMain(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrder(false);
                  setOpen(false);
                }}
              >
                <div className="inline-flex ">
                  <Landmark
                    width="16"
                    style={{ color: "#27F531" }}
                    className="mr-3"
                  />
                  Bank
                </div>
              </li>
            </ul>
          </div>
        </DropdownPortal>
      )}

      {/* ----- MM Reports Dropdown ---- */}
      {open && name === "Reports" && (
        <DropdownPortal triggerRect={rect} onClose={() => setOpen(false)}>
          <div className="dropdown-content">
            <ul>
              <li
                onClick={() => {
                  console.log("Client clicked");
                  setMMViewType("Client");
                  setShowMMViewClient(true);
                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);

                  setShowOrder(false);
                  setShowTrans(false);
                  setShowClientsMain(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowClientsList(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrder(false);

                  setShowEQCounters(false);
                  setOpen(false);
                }}
              >
                <div className="inline-flex ">
                  <User2
                    width="16"
                    style={{ color: "#000" }}
                    className="mr-3"
                  />
                  Client
                </div>
              </li>
              <li
                onClick={() => {
                  console.log("CounterParty clicked");
                  setMMViewType("CounterParty");
                  setShowMMViewCounterParty(true);
                  setShowMMViewClient(false);
                  setShowMMViewBank(false);

                  setShowOrder(false);
                  setShowTrans(false);
                  setShowClientsMain(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowClientsList(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrder(false);

                  setShowEQCounters(false);
                  setOpen(false);
                }}
              >
                <div className="inline-flex ">
                  <Hand
                    width="16"
                    style={{ color: "#C1C720" }}
                    className="mr-3"
                  />
                  CounterParty
                </div>
              </li>
              <li
                onClick={() => {
                  console.log("Bank clicked");
                  setMMViewType("Bank");
                  setShowMMViewBank(true);
                  setShowMMViewClient(false);
                  setShowMMViewCounterParty(false);

                  setShowOrder(false);
                  setShowClientsList(false);
                  setShowTrans(false);
                  setShowClientsMain(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrder(false);

                  setShowEQCounters(false);
                  setOpen(false);
                }}
              >
                <div className="inline-flex ">
                  <Landmark
                    width="16"
                    style={{ color: "#27F531" }}
                    className="mr-3"
                  />
                  Bank
                </div>
              </li>
            </ul>
          </div>
        </DropdownPortal>
      )}

      {/* -----MM Dashboard Dropdown ----- */}
      {open && name === "Dashboard" && (
        <DropdownPortal triggerRect={rect} onClose={() => setOpen(false)}>
          <div className="dropdown-content">
            <ul>
              <li
                onClick={() => {
                  console.log("DealNotes clicked");
                  setMMViewType("DealNotes");
                  setShowMMDashDealNotes(true);
                  setShowMMDashRunningDeals(false);

                  setShowMMDashSecurities(false);
                  setShowMMViewClient(false);
                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);

                  setShowOrder(false);
                  setShowTrans(false);
                  setShowClientsList(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowClientsList(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrder(false);

                  setShowEQCounters(false);
                  setOpen(false);
                }}
              >
                <div className="inline-flex ">
                  <Search
                    width="16"
                    style={{ color: "#27B0F5" }}
                    className="mr-3"
                  />{" "}
                  Account Balances
                </div>
              </li>
              <li
                onClick={() => {
                  console.log("DealNotes clicked");
                  setMMViewType("DealNotes");
                  setShowMMDashDealNotes(true);
                  setShowMMDashRunningDeals(false);

                  setShowMMDashSecurities(false);
                  setShowMMViewClient(false);
                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);

                  setShowOrder(false);
                  setShowTrans(false);
                  setShowClientsMain(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowClientsList(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrder(false);

                  setShowEQCounters(false);
                  setOpen(false);
                }}
              >
                <div className="inline-flex ">
                  <Clipboard
                    width="16"
                    style={{ color: "#27B0F5" }}
                    className="mr-3"
                  />{" "}
                  Deal Notes
                </div>
              </li>
              <li
                onClick={() => {
                  console.log("CounterParty clicked");
                  setMMViewType("RunningDeals");
                  setShowMMDashRunningDeals(true);
                  setShowMMDashDealNotes(false);
                  setShowMMDashSecurities(false);

                  setShowMMViewCounterParty(false);
                  setShowMMViewClient(false);
                  setShowMMViewBank(false);

                  setShowOrder(false);
                  setShowTrans(false);
                  setShowClientsMain(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowClientsList(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrder(false);

                  setShowEQCounters(false);
                  setOpen(false);
                }}
              >
                <div className="inline-flex ">
                  <Handshake
                    width="16"
                    style={{ color: "#054C70" }}
                    className="mr-3"
                  />
                  Running Deals
                </div>
              </li>
              <li
                onClick={() => {
                  console.log("Securities clicked");
                  setMMViewType("Securities");
                  setShowMMDashSecurities(true);
                  setShowMMDashDealNotes(false);
                  setShowMMDashRunningDeals(false);

                  setShowMMViewBank(false);
                  setShowMMViewClient(false);
                  setShowMMViewCounterParty(false);

                  setShowOrder(false);
                  setShowClientsList(false);
                  setShowTrans(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrder(false);

                  setShowEQCounters(false);
                  setOpen(false);
                }}
              >
                <div className="inline-flex ">
                  <LockKeyhole
                    width="16"
                    style={{ color: "#DDF527" }}
                    className="mr-3"
                  />
                  Securities
                </div>
              </li>
            </ul>
          </div>
        </DropdownPortal>
      )}


      {/* -----EQ Corporates Dropdown ----- */}
      {open && name === "Corporate Actions" && (
        <DropdownPortal triggerRect={rect} onClose={() => setOpen(false)}>
          <div className="dropdown-content">
            <ul>
              <li
                onClick={() => {
                  console.log("Counters clicked");
                  setMMViewType("Counters");

                  setShowEQCounters(true);


                  setShowMMDashDealNotes(false);
                  setShowMMDashRunningDeals(false);

                  setShowMMDashSecurities(false);
                  setShowMMViewClient(false);
                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);

                  setShowOrder(false);
                  setShowTrans(false);
                  setShowClientsList(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowClientsList(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrder(false);
                  setOpen(false);
                }}
              >
                <div className="inline-flex ">

                  Counters
                </div>
              </li>
              <li
                onClick={() => {
                  console.log("Dividens clicked");
                  setMMViewType("Dividens");
                  setShowMMDashDealNotes(true);
                  setShowMMDashRunningDeals(false);

                  setShowMMDashSecurities(false);
                  setShowMMViewClient(false);
                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);

                  setShowOrder(false);
                  setShowTrans(false);
                  setShowClientsMain(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowClientsList(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrder(false);
                  setOpen(false);
                }}
              >
                <div className="inline-flex ">

                  Dividens
                </div>
              </li>
              <li
                onClick={() => {
                  console.log("Swaps clicked");
                  setMMViewType("Swaps");
                  setShowMMDashRunningDeals(true);
                  setShowMMDashDealNotes(false);
                  setShowMMDashSecurities(false);

                  setShowMMViewCounterParty(false);
                  setShowMMViewClient(false);
                  setShowMMViewBank(false);

                  setShowOrder(false);
                  setShowTrans(false);
                  setShowClientsMain(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowClientsList(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrder(false);
                  setOpen(false);
                }}
              >
                <div className="inline-flex ">

                  Swaps / Conversions
                </div>
              </li>
              <li
                onClick={() => {
                  console.log("Splits clicked");
                  setMMViewType("Splits");
                  setShowMMDashSecurities(true);
                  setShowMMDashDealNotes(false);
                  setShowMMDashRunningDeals(false);

                  setShowMMViewBank(false);
                  setShowMMViewClient(false);
                  setShowMMViewCounterParty(false);

                  setShowOrder(false);
                  setShowClientsList(false);
                  setShowTrans(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrder(false);
                  setOpen(false);
                }}
              >
                <div className="inline-flex ">

                  Splits / Consolidations
                </div>
              </li>

              <li
                onClick={() => {
                  console.log("Right clicked");
                  setMMViewType("Right");
                  setShowMMDashRunningDeals(true);
                  setShowMMDashDealNotes(false);
                  setShowMMDashSecurities(false);

                  setShowMMViewCounterParty(false);
                  setShowMMViewClient(false);
                  setShowMMViewBank(false);

                  setShowOrder(false);
                  setShowTrans(false);
                  setShowClientsMain(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowClientsList(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrder(false);
                  setOpen(false);
                }}
              >
                <div className="inline-flex ">

                  Right Issue
                </div>
              </li>
            </ul>
          </div>
        </DropdownPortal>
      )}

      {/* -----SetUp Dropdown ----- */}
      {open && name === "Setup" && (
        <DropdownPortal triggerRect={rect} onClose={() => setOpen(false)}>
          <div className="dropdown-content">
            <ul>
              <li
                onClick={() => {
                  console.log("Users clicked");
                  setMMViewType("Users");
                  setShowSysUsers(true);
                  setShowMMDashDealNotes(false);
                  setShowMMDashRunningDeals(false);

                  setShowMMDashSecurities(false);
                  setShowMMViewClient(false);
                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);

                  setShowOrder(false);
                  setShowTrans(false);
                  setShowClientsMain(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowClientsList(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrder(false);
                  setOpen(false);
                }}
              >
                <div className="inline-flex ">
                  <UserRoundCog
                    width="16"
                    style={{ color: "#27B0F5" }}
                    className="mr-3"
                  />{" "}
                  Users
                </div>
              </li>
              <li
                onClick={() => {
                  console.log("User groups clicked");
                  setMMViewType("UserGroups");
                  setShowMMDashDealNotes(true);
                  setShowMMDashRunningDeals(false);

                  setShowMMDashSecurities(false);
                  setShowMMViewClient(false);
                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);

                  setShowOrder(false);
                  setShowTrans(false);
                  setShowClientsMain(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowClientsList(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrder(false);
                  setOpen(false);
                }}
              >
                <div className="inline-flex ">
                  <Clipboard
                    width="16"
                    style={{ color: "#27B0F5" }}
                    className="mr-3"
                  />{" "}
                  User Groups
                </div>
              </li>
            </ul>
          </div>
        </DropdownPortal>
      )}
    </>
  );
}

/* -------------------------------------------------
   3. Main App component
   ------------------------------------------------- */
function App2() {

  const [showEQPortfolio, setShowEQPortfolio] = useState(false);
  const [showEQInternalOrders, setShowEQInternalOrders] = useState(false);
  const [showEQOrders, setShowEQOrders] = useState(false);
  const [showEQReports, setShowEQReports] = useState(false);

  const [showEQCounters, setShowEQCounters] = useState(false);

  const [clientsList, setShowClientsList] = useState(false);
  const [clientsEdit, setShowClientEdit] = useState(false);
  const [editingClient, setEditingClient] = useState(null);

  const [portDiv, setShowPort] = useState(false);
  const [transDiv, setShowTrans] = useState(false);
  const [clientsMain, setShowClientsMain] = useState(false);
  const [mmtransDiv, setShowMMTrans] = useState(false);
  const [mmplacementDiv, setShowMMPlacement] = useState(false);
  const [mmorderallocationDiv, setShowMMOrderAllocation] = useState(false);
  const [listDiv, setShowList] = useState(false);
  const [orderallDiv, setShowOrderAll] = useState(false);
  const [orderDiv, setShowOrder] = useState(false);
  const [placementDiv, setShowPlacement] = useState(false);
  const [activeTab, setActiveTab] = useState(1);
  const [mmViewType, setMMViewType] = useState(null);

  const [showMMViewClient, setShowMMViewClient] = useState(false);
  const [showMMViewCounterParty, setShowMMViewCounterParty] = useState(false);
  const [showMMViewBank, setShowMMViewBank] = useState(false);

  const [showMMDashDealNotes, setShowMMDashDealNotes] = useState(false);
  const [showMMDashSecurities, setShowMMDashSecurities] = useState(false);
  const [showMMDashRunningDeals, setShowMMDashRunningDeals] = useState(false);
  const [showSysUsers, setShowSysUsers] = useState(false);
  const [showMMCounterparties, setShowMMCounterparties] = useState(false);
  const [showMMBondsIssued, setShowMMBondsIssued] = useState(false);
  const [showMMBondsOrder, setShowMMBondsOrder]   = useState(false);
  const [showMMBonds, setShowMMBonds]             = useState(false);
  // Get sidebar toggle function
  const { toggleSidebar, state } = useSidebar();

  const showReportsState = useSelector(
    (state) => state.eqreportsparams.data
  );

  // Monitor clientsMain state changes
  useEffect(() => {
    console.log("🔍 clientsMain state changed to:", clientsMain);
  }, [clientsMain]);

  // Monitor clientsEdit state changes
  useEffect(() => {
    console.log("🔍 clientsEdit state changed to:", clientsEdit);
    console.log("🔍 editingClient data:", editingClient);
    if (editingClient) {
      console.log(
        "🔍 editingClient full object:",
        JSON.stringify(editingClient, null, 2)
      );
    }
  }, [clientsEdit, editingClient]);

  // When editingClient is set and clientsEdit is true, it should show ClientEdit
  useEffect(() => {
    if (clientsEdit && editingClient) {
      console.log("✅ Should display ClientEdit with client:", editingClient);
    }
  }, [clientsEdit, editingClient]);

  // Handle EQ Reports when showReportsState changes
  useEffect(() => {
    if (showReportsState) {
      setShowEQReports(showReportsState);
      setShowClientsMain(false);
      setShowMMTrans(false);
      setShowPlacement(false);
      setShowClientsList(false);
      setShowMMPlacement(false);
      setShowMMOrderAllocation(false);
      setShowTrans(false);
      setShowOrder(false);
      setShowMMViewClient(false);
      setShowMMDashDealNotes(false);
      setShowMMDashSecurities(false);
      setShowMMDashRunningDeals(false);
      setShowMMViewCounterParty(false);
      setShowMMViewBank(false);
      setShowClientEdit(false);
      setShowEQPortfolio(false);
      setShowEQInternalOrders(false);
      setShowEQOrders(false);
      setShowEQCounters(false);
      setShowMMCounterparties(false);
      console.log("📊 EQ Reports triggered by state change:", showReportsState);

    }
  }, [showReportsState]);

  const resetAll = () => {
    setShowOrder(false); setShowTrans(false); setShowClientsMain(false);
    setShowMMTrans(false); setShowMMPlacement(false); setShowMMOrderAllocation(false);
    setShowClientsList(false); setShowClientEdit(false);
    setShowMMViewClient(false); setShowMMViewCounterParty(false); setShowMMViewBank(false);
    setShowMMDashDealNotes(false); setShowMMDashSecurities(false); setShowMMDashRunningDeals(false);
    setShowSysUsers(false); setShowMMCounterparties(false);
    setShowEQPortfolio(false); setShowEQInternalOrders(false); setShowEQOrders(false);
    setShowEQCounters(false); setShowEQReports(false); setShowPlacement(false);
    setShowMMBondsIssued(false); setShowMMBondsOrder(false); setShowMMBonds(false);
    store.dispatch(fetchEQReportsShowParams(false));
  };

  // Determine which component to render (only one at a time)
  const getActiveComponent = () => {
    if (clientsEdit)
      return <ClientEdit key="clients_edit" editingClient={editingClient} />;
    if (clientsMain)
      return (
        <ClientsAdd
          key="clients_main"
          editingClient={editingClient}
          setShowClientEdit={setShowClientEdit}
          setEditingClient={setEditingClient}
          setShowClientsMain={setShowClientsMain}
        />
      );
    if (clientsList)
      return (
        <ClientList
          key="clients"
          setShowClientEdit={setShowClientEdit}
          setShowClientsMain={setShowClientsMain}
          setEditingClient={setEditingClient}
        />
      );

    if (showEQPortfolio) return <EQPortfolio key="equities_portfolio" />;
    if (showEQInternalOrders) return <EQInternalOrders key="eqinternalorders" />;
    if (showEQOrders) return <EQOrders key="eqorders" />;
    if (showEQCounters) return <EQCounters key="eqcounters" />;

    if (showEQReports) return <EQMainReports key="eqreports" />;

    if (orderDiv) return <Orders key="orders" />;
    if (transDiv) return <Transactions key="transactions" />;

    if (mmtransDiv) return <MMTransanctions key="mmtransactions" />;
    if (mmplacementDiv) return <MMPlacement key="mmplacement" />;
    if (mmorderallocationDiv)
      return <MMOrderAllocation key="mmorderallocation" />;

    if (showMMViewClient)
      return <MMViewClientTransanctions key="mmviewclient" />;
    if (showMMViewCounterParty)
      return <MMViewCounterpartyTransanctions key="mmviewcounterparty" />;
    if (showMMViewBank) return <MMViewBankTransanctions key="mmviewbank" />;

    if (showMMDashDealNotes) return <MMDealNotes key="mmdashdealnotes" />;
    if (showMMDashSecurities) return <MMSecurities key="mmdashsecurities" />;
    if (showMMDashRunningDeals)
      return <MMRunningDeals key="mmdashrunningdeals" />;

    if (showSysUsers) return <Users key="sysusers" />;

    if (showMMCounterparties) return <MMCounterparties key="mmcounterparties" />;

    if (showMMBondsIssued) return <IssuedBonds key="mmbondsissued" />;
    if (showMMBondsOrder)  return <Bonds key="mmbondsorder"  />;
    if (showMMBonds)       return <Bonds key="mmbonds"       />;

    if (placementDiv) return <EquitiesBrokers key="gridtest" />;
    return null;
  };

  const handleTabChange = (index) => {
    setActiveTab(index);
    const tabNames = ["Equities", "Money Market", "Unit Trust", "Property"];
    store.dispatch(fetchMainTabsParams(tabNames[index]));
    console.log(`📑 Tab clicked: ${tabNames[index]}`);

    // Reset EQ Reports when switching tabs
    setShowEQReports(false);

    // Fetch workdate when Money Market tab is selected
    if (tabNames[index] === "Money Market") {
      console.log("💼 Money Market selected - Fetching workdate...");
      fetchWorkdate();
      store.dispatch(fetchEQReportsShowParams(false));
    } else {
      const formattedDate = new Date(Date.now())
        .toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
        .replace(/ /g, "-");
      store.dispatch(fetchWorkDateParams(formattedDate));

      console.log("✅ Workdate fetched:", formattedDate);
    }
  };

  // Function to fetch workdate
  const fetchWorkdate = async () => {
    try {
      const response = await axios.get(getApiUrl(API_CONFIG.PARAMS.WORK_DATE));

      if (response.data.status === "Ok" && response.data.data) {
        const workdate = response.data.data[0].workdate;
        const formattedDate = new Date(workdate)
          .toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
          .replace(/ /g, "-");
        store.dispatch(fetchWorkDateParams(formattedDate));
        console.log("✅ Workdate fetched:", formattedDate);
        // You can store this in state if needed: setWorkdate(workdate)
      } else {
        console.error("❌ Failed to fetch workdate:", response.data.message);
      }
    } catch (error) {
      console.error("❌ Error fetching workdate:", error);
    }
  };



  return (
    <div>
      <Tabs defaultIndex={1} onSelect={handleTabChange}>
        <TabList>
          <button
            onClick={() => toggleSidebar()}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors mr-4 border-r border-gray-200"
            title={state === "expanded" ? "Close sidebar" : "Open sidebar"}
          >
            {state === "collapsed" ? (
              <Menu className="w-5 h-5" />
            ) : (
              <X className="w-5 h-5" />
            )}
          </button>
          <Tab>Equities</Tab>
          <Tab>Money Market</Tab>
          <Tab>Unit Trust</Tab>
          <Tab>Property</Tab>
        </TabList>

        {/* ---- EQUITIES ---- */}
        <TabPanel>
          <Tabs className="nested-tabs">
            <div className="row">
              <Modules
                imagez={client_details}
                name="Clients"
                category="Equities"
                onClientsMainClick={() => {
                  setShowClientsMain(true);
                  setShowEQPortfolio(false);
                  setShowMMTrans(false);
                  setShowPlacement(false);

                  setShowClientsList(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);

                  setShowTrans(false);
                  setShowOrder(false);
                  setShowMMViewClient(false);

                  setShowMMDashDealNotes(false);
                  setShowMMDashSecurities(false);
                  setShowMMDashRunningDeals(false);

                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);
                  setShowClientEdit(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrders(false);

                  store.dispatch(fetchEQReportsShowParams(false));
                }}
              />
              <Modules
                imagez={portfolio}
                name="Portfolio"
                category="Equities"
                onEQportolioClick={() => {
                  setShowEQPortfolio(true);
                  setShowClientsMain(false);
                  setShowMMTrans(false);

                  setShowPlacement(false);
                  setShowClientsList(false);
                  setShowMMPlacement(false);

                  setShowMMOrderAllocation(false);
                  setShowOrder(false);
                  setShowMMViewClient(false);

                  setShowMMDashDealNotes(false);
                  setShowMMDashSecurities(false);
                  setShowMMDashRunningDeals(false);

                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);
                  setShowClientEdit(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrders(false);

                  store.dispatch(fetchEQReportsShowParams(false));
                }}
              />
              <Modules
                imagez={trans}
                name="Transactions"
                category="Equities"
                onTransClick={() => {
                  setShowTrans(true);
                  setShowEQPortfolio(false);
                  setShowClientsMain(false);
                  setShowMMTrans(false);

                  setShowPlacement(false);
                  setShowClientsList(false);
                  setShowMMPlacement(false);

                  setShowMMOrderAllocation(false);
                  setShowOrder(false);
                  setShowMMViewClient(false);

                  setShowMMDashDealNotes(false);
                  setShowMMDashSecurities(false);
                  setShowMMDashRunningDeals(false);

                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);
                  setShowClientEdit(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrders(false);
                  setShowEQReports(false);

                  store.dispatch(fetchEQReportsShowParams(false));
                }}
              />

              <Modules
                imagez={list}
                width={35}
                name="List"
                category="Equities"
                onClientListClick={() => {
                  setShowClientsList(true);
                  setShowEQPortfolio(false);
                  setShowTrans(false);
                  setShowClientsMain(false);

                  setShowMMTrans(false);
                  setShowPlacement(false);
                  setShowMMPlacement(false);

                  setShowMMOrderAllocation(false);
                  setShowOrder(false);
                  setShowMMViewClient(false);

                  setShowMMDashDealNotes(false);
                  setShowMMDashSecurities(false);
                  setShowMMDashRunningDeals(false);

                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);
                  setShowClientEdit(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrders(false);

                  store.dispatch(fetchEQReportsShowParams(false));
                }}
              />

              <div className="column vertical-line" />
              <Modules
                imagez={order}
                name="Internal Orders"
                category="Equities"
                onEQInternalOrdersClick={() => {
                  setShowEQInternalOrders(true);
                  setShowMMOrderAllocation(false);
                  setShowClientsList(false);
                  setShowEQPortfolio(false);
                  setShowTrans(false);
                  setShowClientsMain(false);

                  setShowMMTrans(false);
                  setShowPlacement(false);
                  setShowMMPlacement(false);

                  setShowMMOrderAllocation(false);
                  setShowOrder(false);
                  setShowMMViewClient(false);

                  setShowMMDashDealNotes(false);
                  setShowMMDashSecurities(false);
                  setShowMMDashRunningDeals(false);

                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);
                  setShowClientEdit(false);
                  setShowEQOrders(false);

                  store.dispatch(fetchEQReportsShowParams(false));
                }}
              />
              <Modules
                imagez={order}
                name="Orders"
                category="Equities"
                onEQOrderClick={() => {
                  setShowEQOrders(true);
                  setShowOrder(false);

                  setShowEQPortfolio(false);
                  setShowClientsList(false);

                  setShowTrans(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);

                  setShowPlacement(false);
                  setShowOrder(false);
                  setShowMMViewClient(false);

                  setShowMMDashDealNotes(false);
                  setShowMMDashSecurities(false);

                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);
                  setShowClientEdit(false);
                  setShowEQInternalOrders(false);

                  store.dispatch(fetchEQReportsShowParams(false));
                }}
              />

              <Modules
                imagez={placements}
                name="Brokers Notes"
                category="Equities"
                onPlacementClick={() => {
                  setShowPlacement(true);

                  setShowEQPortfolio(false);

                  setShowClientsList(false);
                  setShowTrans(false);
                  setShowMMTrans(false);

                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowOrder(false);
                  setShowMMViewClient(false);

                  setShowMMDashDealNotes(false);
                  setShowMMDashSecurities(false);

                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);
                  setShowClientEdit(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrders(false);

                  store.dispatch(fetchEQReportsShowParams(false));
                }}
              />
              <div className="column vertical-line" />
              {/*}            <Modules
                imagez={reports}
                name="Reports"
                category="Equities"
                visible={true}
                onEQReportsClick={() => {
                  setShowEQReports(showReportsState);
                  setShowClientsMain(false);
                  setShowMMTrans(false);
                  setShowPlacement(false);

                  setShowClientsList(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);

                  setShowTrans(false);
                  setShowOrder(false);
                  setShowMMViewClient(false);

                  setShowMMDashDealNotes(false);
                  setShowMMDashSecurities(false);
                  setShowMMDashRunningDeals(false);

                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                   setShowEQOrders(false);
                }}
              />*/}
              {/*}  <Modules
                imagez={dashboard}
                name="Dashboard"
                category="Equities"
              />*/}
              <Modules imagez={target} name="Target" category="Equities" />

              <Modules
                imagez={corporate}
                name="Corporate Actions"
                category="Equities"
                setMMViewType={setMMViewType}
                setShowMMDashDealNotes={setShowMMDashDealNotes}
                setShowMMDashSecurities={setShowMMDashSecurities}
                setShowMMDashRunningDeals={setShowMMDashRunningDeals}
                setShowMMViewClient={setShowMMViewClient}
                setShowMMViewCounterParty={setShowMMViewCounterParty}
                setShowMMViewBank={setShowMMViewBank}
                setShowClientsList={setShowClientsList}
                setShowClientEdit={setShowClientEdit}
                setShowTrans={setShowTrans}
                setShowClientsMain={setShowClientsMain}
                setShowMMTrans={setShowMMTrans}
                setShowMMPlacement={setShowMMPlacement}
                setShowMMOrderAllocation={setShowMMOrderAllocation}
                setShowOrder={setShowOrder}
                setShowEQPortfolio={setShowEQPortfolio}
                setShowEQInternalOrders={setShowEQInternalOrders}
                setShowEQOrders={setShowEQOrders}
                setShowEQCounters={setShowEQCounters}
                setShowEQReports={setShowEQReports}
              />
            </div>
          </Tabs>
        </TabPanel>

        {/* ---- MONEY MARKET (contains View Transactions) ---- */}
        <TabPanel>
          <Tabs className="nested-tabs">
            <div className="row" style={{ gap:6, padding:"4px 6px" }}>
              <Modules
                imagez={client_details}
                name="Clients"
                width={30} height={30}
                category="Money Market"
                onClientsMainClick={() => {
                  setShowClientsMain(true);
                  setShowMMTrans(false);
                  setShowPlacement(false);

                  setShowClientsList(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);

                  setShowTrans(false);
                  setShowOrder(false);
                  setShowMMViewClient(false);

                  setShowMMDashDealNotes(false);
                  setShowMMDashSecurities(false);
                  setShowMMDashRunningDeals(false);

                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrders(false);

                  store.dispatch(fetchEQReportsShowParams(false));
                }}
              />
              <Modules
                imagez={portfolio}
                name="Counterparties"
                width={30} height={30}
                category="Money Market"
                onClientsMainClick={() => {
                  setShowMMCounterparties(true);
                  setShowClientsMain(false);
                  setShowMMTrans(false);
                  setShowPlacement(false);
                  setShowClientsList(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowTrans(false);
                  setShowOrder(false);
                  setShowMMViewClient(false);
                  setShowMMDashDealNotes(false);
                  setShowMMDashSecurities(false);
                  setShowMMDashRunningDeals(false);
                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrders(false);
                  store.dispatch(fetchEQReportsShowParams(false));
                }}
              />
              <Modules
                imagez={portfolio}
                name="Portfolio"
                width={30} height={30}
                category="Money Market"
              />
              <Modules
                imagez={trans}
                name="Transactions"
                width={30} height={30}
                category="Money Market"
                onMMTransClick={() => {
                  setShowMMTrans(true);
                  setShowClientsMain(false);
                  setShowPlacement(false);
                  setShowClientsList(false);
                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);

                  setShowTrans(false);
                  setShowOrder(false);
                  setShowMMViewClient(false);

                  setShowMMDashDealNotes(false);
                  setShowMMDashSecurities(false);
                  setShowMMDashRunningDeals(false);

                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrders(false);

                  store.dispatch(fetchEQReportsShowParams(false));
                }}
              />

              <Modules
                imagez={list}
                name="List"
                width={30} height={30}
                category="Money Market"
                onClientListClick={() => {
                  setShowClientsList(true);
                  setShowTrans(false);
                  setShowMMTrans(false);

                  setShowMMPlacement(false);
                  setShowMMOrderAllocation(false);
                  setShowPlacement(false);

                  setShowClientsMain(false);
                  setShowOrder(false);
                  setShowMMViewClient(false);

                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);
                  setShowMMDashDealNotes(false);

                  setShowMMDashSecurities(false);
                  setShowMMDashRunningDeals(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrders(false);

                  store.dispatch(fetchEQReportsShowParams(false));
                }}
              />
              <div className="column vertical-line" />
              <Modules
                imagez={order}
                name="Order Allocation"
                width={30} height={30}
                category="Money Market"
                onMMOrderAllocationClick={() => {
                  setShowMMOrderAllocation(true);
                  setShowOrder(false);

                  setShowClientsList(false);
                  setShowTrans(false);
                  setShowMMTrans(false);

                  setShowMMPlacement(false);

                  setShowPlacement(false);
                  setShowMMViewClient(false);

                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);

                  setShowMMDashDealNotes(false);
                  setShowMMDashSecurities(false);
                  setShowMMDashRunningDeals(false);

                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrders(false);

                  store.dispatch(fetchEQReportsShowParams(false));
                }}
              />
              <Modules
                imagez={order}
                name="Order"
                width={30} height={30}
                category="Money Market"
                onOrderClick={() => {
                  setShowOrder(true);
                  setShowClientsList(false);
                  setShowTrans(false);

                  setShowClientsMain(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);

                  setShowMMOrderAllocation(false);
                  setShowPlacement(false);
                  setShowMMViewClient(false);

                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);
                  setShowMMDashDealNotes(false);

                  setShowMMDashSecurities(false);
                  setShowMMDashRunningDeals(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrders(false);

                  store.dispatch(fetchEQReportsShowParams(false));
                }}
              />
              <Modules
                imagez={placements}
                name="Placements"
                width={30} height={30}
                category="Money Market"
                onPlacementClick={() => {
                  setShowMMPlacement(true);

                  setShowMMOrderAllocation(false);
                  setShowOrder(false);

                  setShowClientsList(false);
                  setShowTrans(false);
                  setShowClientsMain(false);

                  setShowMMTrans(false);
                  setShowPlacement(false);
                  setShowMMViewClient(false);

                  setShowMMViewCounterParty(false);
                  setShowMMViewBank(false);
                  setShowMMDashDealNotes(false);

                  setShowMMDashSecurities(false);
                  setShowMMDashRunningDeals(false);
                  setShowClientEdit(false);
                  setShowEQPortfolio(false);
                  setShowEQInternalOrders(false);
                  setShowEQOrders(false);

                  store.dispatch(fetchEQReportsShowParams(false));
                }}
              />
              <div className="column vertical-line" />
              <Modules
                imagez={dashboard}
                name="Dashboard"
                width={30} height={30}
                category="Money Market"
                setMMViewType={setMMViewType}
                setShowMMDashDealNotes={setShowMMDashDealNotes}
                setShowMMDashSecurities={setShowMMDashSecurities}
                setShowMMDashRunningDeals={setShowMMDashRunningDeals}
                setShowMMViewClient={setShowMMViewClient}
                setShowMMViewCounterParty={setShowMMViewCounterParty}
                setShowMMViewBank={setShowMMViewBank}
                setShowClientsList={setShowClientsList}
                setShowClientEdit={setShowClientEdit}
                setShowTrans={setShowTrans}
                setShowClientsMain={setShowClientsMain}
                setShowMMTrans={setShowMMTrans}
                setShowMMPlacement={setShowMMPlacement}
                setShowMMOrderAllocation={setShowMMOrderAllocation}
                setShowOrder={setShowOrder}
                setShowEQPortfolio={setShowEQPortfolio}
                setShowEQInternalOrders={setShowEQInternalOrders}
                setShowEQOrders={setShowEQOrders}

                setShowEQReports={setShowEQReports}
              />
              <Modules imagez={target} name="Target" width={30} height={30} category="Money Market" />
              <div className="column vertical-line" />

              {/* ── Bonds Group ── */}
              <div className="ribbon-group">
                <div className="ribbon-group-items">
                  <Modules
                    imagez={placements}
                    name="Issued"
                    width={28}
                    height={28}
                    category="Money Market"
                    onPlacementClick={() => { resetAll(); setShowMMBondsIssued(true); }}
                  />
                  <Modules
                    imagez={order}
                    name="Order"
                    width={28}
                    height={28}
                    category="Money Market"
                    onOrderClick={() => { resetAll(); setShowMMBondsOrder(true); }}
                  />
                  <Modules
                    imagez={corporate}
                    name="Bonds"
                    width={28}
                    height={28}
                    category="Money Market"
                    onClientsMainClick={() => { resetAll(); setShowMMBonds(true); }}
                  />
                </div>
                <div className="ribbon-group-label">Bonds</div>
              </div>

              <div className="column vertical-line" />
              {/* THIS ONE opens the dropdown */}
              <Modules
                imagez={trans}
                name="View Transactions"
                width={30} height={30}
                category="Money Market"
                setMMViewType={setMMViewType}
                setShowMMViewClient={setShowMMViewClient}
                setShowMMViewCounterParty={setShowMMViewCounterParty}
                setShowMMViewBank={setShowMMViewBank}
                setShowMMDashDealNotes={setShowMMDashDealNotes}
                setShowMMDashSecurities={setShowMMDashSecurities}
                setShowMMDashRunningDeals={setShowMMDashRunningDeals}
                setShowClientsList={setShowClientsList}
                setShowClientEdit={setShowClientEdit}
                setShowTrans={setShowTrans}
                setShowClientsMain={setShowClientsMain}
                setShowMMTrans={setShowMMTrans}
                setShowMMPlacement={setShowMMPlacement}
                setShowMMOrderAllocation={setShowMMOrderAllocation}
                setShowOrder={setShowOrder}
                setShowEQPortfolio={setShowEQPortfolio}
                setShowEQInternalOrders={setShowEQInternalOrders}
                setShowEQOrders={setShowEQOrders}
                setShowEQReports={setShowEQReports}
              />

              <Modules
                imagez={reports}
                width={25} height={25}
                name="Reports"
                category="Money Market"
                setMMViewType={setMMViewType}
                setShowMMViewClient={setShowMMViewClient}
                setShowMMViewCounterParty={setShowMMViewCounterParty}
                setShowMMViewBank={setShowMMViewBank}
                setShowMMDashDealNotes={setShowMMDashDealNotes}
                setShowMMDashSecurities={setShowMMDashSecurities}
                setShowMMDashRunningDeals={setShowMMDashRunningDeals}
                setShowClientsList={setShowClientsList}
                setShowClientEdit={setShowClientEdit}
                setShowTrans={setShowTrans}
                setShowClientsMain={setShowClientsMain}
                setShowMMTrans={setShowMMTrans}
                setShowMMPlacement={setShowMMPlacement}
                setShowMMOrderAllocation={setShowMMOrderAllocation}
                setShowOrder={setShowOrder}
                setShowEQPortfolio={setShowEQPortfolio}
                setShowEQInternalOrders={setShowEQInternalOrders}
                setShowEQOrders={setShowEQOrders}
                setShowEQReports={setShowEQReports}
              />

              <Modules
                imagez={settings}
                width={28} height={28}
                name="Setup"
                category="Money Market"
                setMMViewType={setMMViewType}
                setShowMMViewClient={setShowMMViewClient}
                setShowMMViewCounterParty={setShowMMViewCounterParty}
                setShowMMViewBank={setShowMMViewBank}
                setShowMMDashDealNotes={setShowMMDashDealNotes}
                setShowMMDashSecurities={setShowMMDashSecurities}
                setShowMMDashRunningDeals={setShowMMDashRunningDeals}
                setShowSysUsers={setShowSysUsers}
                setShowClientsList={setShowClientsList}
                setShowClientEdit={setShowClientEdit}
                setShowTrans={setShowTrans}
                setShowClientsMain={setShowClientsMain}
                setShowMMTrans={setShowMMTrans}
                setShowMMPlacement={setShowMMPlacement}
                setShowMMOrderAllocation={setShowMMOrderAllocation}
                setShowOrder={setShowOrder}
                setShowEQPortfolio={setShowEQPortfolio}
                setShowEQInternalOrders={setShowEQInternalOrders}
                setShowEQOrders={setShowEQOrders}
                setShowEQReports={setShowEQReports}
              />
            </div>
          </Tabs>
        </TabPanel>

        {/* ---- UNIT TRUST ---- */}


        <TabPanel>
          <Tabs className="nested-tabs">
            <div className="row">
              <Modules
                imagez={client_details}
                name="Clients"
                category="Unit Trust"
              />
              <Modules
                imagez={portfolio}
                name="Portfolio"
                category="Unit Trust"
              />
              <Modules
                imagez={trans}
                name="Transactions"
                category="Unit Trust"
                onTransClick={() => {
                  setShowTrans(true);
                  setShowMMTrans(false);
                  setShowPlacement(false);
                  setShowOrder(false);
                }}
              />
              <Modules imagez={portfolio} name="List" category="Unit Trust" />
              <div className="column vertical-line" />
              <Modules
                imagez={order}
                name="Order Allocation"
                category="Unit Trust"
                onMMOrderAllocationClick={() => {
                  setShowMMOrderAllocation(true);
                  setShowOrder(false);
                  setShowClientsList(false);
                  setShowTrans(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowClientEdit(false);
                }}
              />
              <Modules
                imagez={order}
                name="Order"
                category="Unit Trust"
                onOrderClick={() => {
                  setShowOrder(true);
                  setShowTrans(false);
                  setShowMMTrans(false);
                  setShowPlacement(false);
                }}
              />
              <Modules
                imagez={placements}
                name="Placements"
                category="Unit Trust"
                onPlacementClick={() => {
                  setShowPlacement(true);
                  setShowOrder(false);
                  setShowTrans(false);
                  setShowMMTrans(false);
                }}
              />
              <Modules
                imagez={dashboard}
                name="Dashboard"
                category="Unit Trust"
              />
              <Modules imagez={target} name="Target" category="Unit Trust" />
            </div>
          </Tabs>
        </TabPanel>

        {/* ---- PROPERTY ---- */}
        <TabPanel>
          <Tabs className="nested-tabs">
            <div className="row">
              <Modules
                imagez={client_details}
                name="Clients"
                category="Property"
              />
              <Modules
                imagez={portfolio}
                name="Portfolio"
                category="Property"
              />
              <Modules
                imagez={trans}
                name="Transactions"
                category="Property"
                onTransClick={() => {
                  setShowTrans(true);
                  setShowMMTrans(false);
                  setShowPlacement(false);
                  setShowOrder(false);
                }}
              />
              <Modules imagez={portfolio} name="List" category="Property" />
              <div className="column vertical-line" />
              <Modules
                imagez={order}
                name="Order Allocation"
                category="Property"
                onMMOrderAllocationClick={() => {
                  setShowMMOrderAllocation(true);
                  setShowOrder(false);
                  setShowClientsList(false);
                  setShowTrans(false);
                  setShowMMTrans(false);
                  setShowMMPlacement(false);
                  setShowClientEdit(false);
                }}
              />
              <Modules
                imagez={order}
                name="Order"
                category="Property"
                onOrderClick={() => {
                  setShowOrder(true);
                  setShowTrans(false);
                  setShowMMTrans(false);
                  setShowPlacement(false);
                }}
              />
              <Modules
                imagez={placements}
                name="Placements"
                category="Property"
                onPlacementClick={() => {
                  setShowPlacement(true);
                  setShowOrder(false);
                  setShowTrans(false);
                  setShowMMTrans(false);
                }}
              />
              <Modules
                imagez={dashboard}
                name="Dashboard"
                category="Property"
              />
              <Modules imagez={target} name="Target" category="Property" />
            </div>
          </Tabs>
        </TabPanel>
      </Tabs>

      {/* Conditional rendering - only one component at a time */}
      {getActiveComponent() && (
        <div
          style={{
            paddingLeft: "0.5rem",
            paddingRight: "0.5rem",
            width: "100%",
          }}
        >
          {getActiveComponent()}
        </div>
      )}
    </div>
  );
}

export default App2;
