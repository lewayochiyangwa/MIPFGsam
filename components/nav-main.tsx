// "use client"

import { useState } from "react";
import {
  IconCirclePlusFilled,
  IconMail,
  IconDots,
  type Icon,
} from "@tabler/icons-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LoadPanel } from "devextreme-react/load-panel";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { store } from "./reduxtuto/store";
import { fetchSelectedNavItem } from "./reduxtuto/navigation/NavigationSlice";

import { fetchEQReportsShowParams } from "./reduxtuto/navigation/EQReportsSlice";


import SingleDateModal from "@/components/mm_reports/SingleDateModal";
import DoubleDateModal from "@/components/mm_reports/DoubleDateModal";
import {
  targetAnalysisSector,
  targetAnalysis,
  maturities,
  clientmaturities,
  depositmaturities,
  bondmaturities,
  clientbondmaturities,
  unsettledFunds,
  counterpartyLimits,
  managedFunds,
  cashforecast,
  outstandingAllocations,
  exposureBond,
  exposureClientBond,
  exposureClient,
  exposureList,
  purchases,
  bond_purchases,
  client_bond_purchases,
  prescribed_bonds,
  unprescribed_bonds,
  unprescribed_client,
  prescribed_client,
} from "@/components/mm_reports/MMReportsService";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuAction,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useSelector } from "react-redux";
import { FaArrowRight } from "react-icons/fa";
import { ChevronRight } from "lucide-react";
import { BackgroundColor } from "devextreme-react/cjs/chart";

interface NavItem {
  title: string;
  url: string;
  icon?: Icon;
}

export function NavMain({ items }: { items: NavItem[] }) {
  const [isSingleModalOpen, setIsSingleModalOpen] = useState(false);
  const [isDoubleModalOpen, setIsDoubleModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedStartDate, setSelectedStartDate] = useState<Date | null>(null);
  const [selectedEndDate, setSelectedEndDate] = useState<Date | null>(null);
  const [modalTitle, setModalTitle] = useState("");
  const [modalTitleTracker, setModalTitleTracker] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleCloseSingleModal = () => {
    setIsSingleModalOpen(false);
  };

  const handleCloseDoubleModal = () => {
    setIsDoubleModalOpen(false);
  };

  const handleDateChange = (date: Date | null) => {
    setSelectedDate(date);
    console.log("Date changed:", date);
  };

  const handleStartDateChange = (date: Date | null) => {
    setSelectedStartDate(date);
    console.log("Double Modal Start Date changed:", date);
  };

  const handleEndDateChange = (date: Date | null) => {
    setSelectedEndDate(date);
    console.log("Double Modal End Date changed:", date);
  };

  const pathname = usePathname();
  const { isMobile } = useSidebar();
  const [reportsDropdownOpen, setReportsDropdownOpen] = useState(false);
  const [maturitiesDropdownOpen, setMaturitiesDropdownOpen] = useState(false);

  const [allocationsDropdownOpen, setAllocationsDropdownOpen] = useState(false);
  const [exposureDropdownOpen, setExposureDropdownOpen] = useState(false);
  const [purchasesDropdownOpen, setPurchasesDropdownOpen] = useState(false);
  const [bondPurchasesDropdownOpen, setBondPurchasesDropdownOpen] = useState(false);

  const handleNavItemClick = (title: string) => {
    if (title == "Reports") {
      setReportsDropdownOpen(!reportsDropdownOpen);
    } else {
      store.dispatch(fetchSelectedNavItem(title));
    }
  };

  const handleNavReportItemClick = (title: string) => {

    //====================Dealing with Equities===============================

    if (title == "EquitiesReports") {
      store.dispatch(fetchEQReportsShowParams(true));

    }
    //====================Dealing with Equities End Here===============================
    console.log("Report Item Clicked:", title);

    if (title == "Maturities") {
      setMaturitiesDropdownOpen(!maturitiesDropdownOpen);
    } else if (title == "Purchases") {
      setPurchasesDropdownOpen(!purchasesDropdownOpen);
    }


    else if (title == "Allocations") {
      setAllocationsDropdownOpen(!allocationsDropdownOpen);
    } else if (title == "Exposure") {
      setExposureDropdownOpen(!exposureDropdownOpen);
    } else if (title == "Purchases") {
      setPurchasesDropdownOpen(!purchasesDropdownOpen);
    } else if (title == "TargetAnalysis") {
      setModalTitle("Print Target Analysis Report");
      setModalTitleTracker("TargetAnalysis");
      setIsSingleModalOpen(true);
    } else if (title == "TargetAnalysisSectors") {
      setModalTitle("Print Target Analysis Sectors Report");
      setModalTitleTracker("TargetAnalysisSectors");
      setIsSingleModalOpen(true);
    } else if (title == "UnsettledFunds") {
      setModalTitle("Print Unsettled Funds Report");
      setModalTitleTracker("UnsettledFunds");
      setIsSingleModalOpen(true);
    } else if (title == "CounterpartyLimits") {
      setModalTitle("Print Counterparty Limits Report");
      setModalTitleTracker("CounterpartyLimits");
      setIsSingleModalOpen(true);
    } else if (title == "OutstandingAllocations") {
      setModalTitle("Outstanding Allocations");
      setModalTitleTracker("OutstandingAllocations");
      setIsSingleModalOpen(true);
    } else if (title == "MMExposureBonds") {
      setModalTitle("Exposure Bonds");
      setModalTitleTracker("MMExposureBonds");
      setIsSingleModalOpen(true);
    } else if (title == "MMExposureClientBonds") {
      setModalTitle("Exposure Client Bonds");
      setModalTitleTracker("MMExposureClientBonds");
      setIsSingleModalOpen(true);
    } else if (title == "MMExposureClient") {
      setModalTitle("Exposure Client");
      setModalTitleTracker("MMExposureClient");
      setIsSingleModalOpen(true);
    } else if (title == "MMExposureCounterparty") {
      setModalTitle("Exposure Counterparty");
      setModalTitleTracker("MMExposureCounterparty");
      setIsSingleModalOpen(true);
    } else if (
      title === "MoneyMarketMaturities" ||
      title === "ClientMaturities" ||
      title === "DepositMaturities" ||
      title === "BondMaturities" ||
      title === "ClientBondMaturities" ||
      title === "ManagedFunds" ||
      title === "CashForecast" ||
      title === "MoneyMarketPurchases" ||
      title === "BondPurchases" || title === "ClientBondPurchases"
      || title === "PrescribedBonds" || title === "UnPrescribedBonds"
      || title === "PrescribedClientBonds" || title === "UnprescribedBonds" || title === "UnprescribedClientBonds"

    ) {
      // Example: For maturity reports that need date range
      setModalTitle(`${title.replace(/([A-Z])/g, " $1").trim()} Report`);
      setModalTitleTracker(title);
      setIsDoubleModalOpen(true);
    }
  };

  const handleDoubleDateSave = async () => {
    const dates = { startDate: selectedStartDate, endDate: selectedEndDate };
    console.log("Date range selected:", dates);

    if (modalTitleTracker === "MoneyMarketMaturities") {
      try {
        setIsLoading(true);
        await maturities({
          startDate: dates.startDate,
          endDate: dates.endDate,
        });
      } catch (error) {
        console.error("Error fetching report:", error);
      } finally {
        setIsLoading(false);
        setIsDoubleModalOpen(false);
      }
    }

    if (modalTitleTracker === "ClientMaturities") {
      try {
        setIsLoading(true);
        console.log("📅 Dates being passed:", dates);
        console.log("📅 startDate:", dates.startDate);
        console.log("📅 endDate:", dates.endDate);

        await clientmaturities({
          startDate: dates.startDate,
          endDate: dates.endDate,
        });
      } catch (error) {
        console.error("Error fetching report:", error);
      } finally {
        setIsLoading(false);
        setIsDoubleModalOpen(false);
      }
    }

    if (modalTitleTracker === "DepositMaturities") {
      try {
        setIsLoading(true);
        await depositmaturities({
          startDate: dates.startDate,
          endDate: dates.endDate,
        });
      } catch (error) {
        console.error("Error fetching report:", error);
      } finally {
        setIsLoading(false);
        setIsDoubleModalOpen(false);
      }
    }
    if (modalTitleTracker === "BondMaturities") {
      try {
        setIsLoading(true);
        await bondmaturities({
          startDate: dates.startDate,
          endDate: dates.endDate,
        });
      } catch (error) {
        console.error("Error fetching report:", error);
      } finally {
        setIsLoading(false);
        setIsDoubleModalOpen(false);
      }
    }

    if (modalTitleTracker === "ClientBondMaturities") {
      try {
        setIsLoading(true);
        await clientbondmaturities({
          startDate: dates.startDate,
          endDate: dates.endDate,
        });
      } catch (error) {
        console.error("Error fetching report:", error);
      } finally {
        setIsLoading(false);
        setIsDoubleModalOpen(false);
      }
    }

    if (modalTitleTracker === "ManagedFunds") {
      try {
        setIsLoading(true);
        await managedFunds({
          startDate: dates.startDate,
          endDate: dates.endDate,
        });
      } catch (error) {
        console.error("Error fetching report:", error);
      } finally {
        setIsLoading(false);
        setIsDoubleModalOpen(false);
      }
    }

    if (modalTitleTracker === "CashForecast") {
      try {
        setIsLoading(true);
        await cashforecast({
          startDate: dates.startDate,
          endDate: dates.endDate,
        });
      } catch (error) {
        console.error("Error fetching report:", error);
      } finally {
        setIsLoading(false);
        setIsDoubleModalOpen(false);
      }
    }



    if (modalTitleTracker === "MoneyMarketPurchases") {
      try {
        setIsLoading(true);
        await purchases({
          startDate: dates.startDate,
          endDate: dates.endDate,
        });
      } catch (error) {
        console.error("Error fetching report:", error);
      } finally {
        setIsLoading(false);
        setIsDoubleModalOpen(false);
      }
    }


    if (modalTitleTracker === "BondPurchases") {
      try {
        setIsLoading(true);
        await bond_purchases({
          startDate: dates.startDate,
          endDate: dates.endDate,
        });
      } catch (error) {
        console.error("Error fetching report:", error);
      } finally {
        setIsLoading(false);
        setIsDoubleModalOpen(false);
      }
    }


    if (modalTitleTracker === "ClientBondPurchases") {
      try {
        setIsLoading(true);
        await client_bond_purchases({
          startDate: dates.startDate,
          endDate: dates.endDate,
        });
      } catch (error) {
        console.error("Error fetching report:", error);
      } finally {
        setIsLoading(false);
        setIsDoubleModalOpen(false);
      }
    }

    if (modalTitleTracker === "PrescribedBonds") {
      try {
        setIsLoading(true);
        await prescribed_bonds({
          startDate: dates.startDate,
          endDate: dates.endDate,
        });
      } catch (error) {
        console.error("Error fetching report:", error);
      } finally {
        setIsLoading(false);
        setIsDoubleModalOpen(false);
      }
    }
    if (modalTitleTracker === "UnPrescribedBonds") {
      try {
        setIsLoading(true);
        await unprescribed_bonds({
          startDate: dates.startDate,
          endDate: dates.endDate,
        });
      } catch (error) {
        console.error("Error fetching report:", error);
      } finally {
        setIsLoading(false);
        setIsDoubleModalOpen(false);
      }
    }
    if (modalTitleTracker === "UnPrescribedBonds") {
      try {
        setIsLoading(true);
        await unprescribed_bonds({
          startDate: dates.startDate,
          endDate: dates.endDate,
        });
      } catch (error) {
        console.error("Error fetching report:", error);
      } finally {
        setIsLoading(false);
        setIsDoubleModalOpen(false);
      }
    }

    if (modalTitleTracker === "PrescribedClientBonds") {
      try {
        setIsLoading(true);
        await prescribed_client({
          startDate: dates.startDate,
          endDate: dates.endDate,
        });
      } catch (error) {
        console.error("Error fetching report:", error);
      } finally {
        setIsLoading(false);
        setIsDoubleModalOpen(false);
      }
    }

    if (modalTitleTracker === "UnprescribedClientBonds") {
      try {
        setIsLoading(true);
        await unprescribed_client({
          startDate: dates.startDate,
          endDate: dates.endDate,
        });
      } catch (error) {
        console.error("Error fetching report:", error);
      } finally {
        setIsLoading(false);
        setIsDoubleModalOpen(false);
      }
    }





  };

  const handleSingleDateSave = async () => {
    if (modalTitleTracker == "TargetAnalysis") {
      try {
        setIsLoading(true);
        await targetAnalysis({ date: selectedDate });
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setIsLoading(false);
      }
    }

    if (modalTitleTracker == "TargetAnalysisSectors") {
      try {
        setIsLoading(true);
        await targetAnalysisSector({ date: selectedDate });
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setIsLoading(false);
      }
    }

    if (modalTitleTracker == "UnsettledFunds") {
      try {
        setIsLoading(true);
        // Assuming there's a function unsettledFunds similar to the others
        await unsettledFunds({ date: selectedDate });
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setIsLoading(false);
      }
    }

    if (modalTitleTracker == "CounterpartyLimits") {
      try {
        setIsLoading(true);
        // Assuming there's a function counterpartyLimits similar to the others
        await counterpartyLimits({ date: selectedDate });
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setIsLoading(false);
      }
    }

    if (modalTitleTracker == "OutstandingAllocations") {
      try {
        setIsLoading(true);
        // Assuming there's a function counterpartyLimits similar to the others
        await outstandingAllocations({ date: selectedDate });
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setIsLoading(false);
      }
    }

    if (modalTitleTracker == "MMExposureBonds") {
      try {
        setIsLoading(true);
        // Assuming there's a function counterpartyLimits similar to the others
        await exposureBond({ date: selectedDate });
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setIsLoading(false);
      }
    }
    if (modalTitleTracker == "MMExposureClientBonds") {
      try {
        setIsLoading(true);
        await exposureClientBond({ date: selectedDate });
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setIsLoading(false);
      }
    }

    if (modalTitleTracker == "MMExposureClient") {
      try {
        setIsLoading(true);
        await exposureClient({ date: selectedDate });
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setIsLoading(false);
      }
    }

    if (modalTitleTracker == "MMExposureCounterparty") {
      try {
        setIsLoading(true);
        await exposureList({ date: selectedDate });
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setIsLoading(false);
      }
    }

    setIsSingleModalOpen(false);
  };

  const maintabsparamsState = useSelector((state: any) => state.maintabsparams);
  const tabname = maintabsparamsState ? maintabsparamsState.tabname : "";

  return (
    <>
      <SidebarGroup>
        <SidebarGroupContent className="flex flex-col gap-2">
          <SidebarMenu>
            <SidebarMenuItem className="flex items-center gap-2">
              <SidebarMenuButton
                tooltip="Quick Create"
                className="bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground min-w-8 duration-200 ease-linear"
              >
                <IconCirclePlusFilled />
                {<span onClick={() => handleNavItemClick("Gsam")}>
                  Main Menu
                </span>}

                {/*<span onClick={() => handleNavItemClick("Analytics")}>
                 Analytics
                </span>*/}
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarMenu>
            {items.map((item, index) => (
              <SidebarMenuItem key={item.title}>
                <div className="flex items-center gap-0">
                  <Link href={item.url} className="flex-1 block no-underline">
                    <SidebarMenuButton
                      tooltip={item.title}
                      className={pathname === item.url ? "bg-accent" : ""}
                      onClick={() => handleNavItemClick(item.title)}
                    >
                      {item.icon && <item.icon />}
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </Link>
                  {index === 0 && (
                    <>
                      {tabname === "Money Market" ? (
                        <DropdownMenu
                          open={reportsDropdownOpen}
                          onOpenChange={setReportsDropdownOpen}
                        >
                          <DropdownMenuTrigger asChild>
                            <SidebarMenuAction
                              showOnHover
                              className="data-[state=open]:bg-accent rounded-sm"
                            >
                              <IconDots />
                              <span className="sr-only">More</span>
                            </SidebarMenuAction>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            className="w-56 rounded-lg"
                            side={isMobile ? "bottom" : "right"}
                            align={isMobile ? "end" : "start"}
                          >
                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("TargetAnalysis")
                              }
                            >
                              <span>Target Analysis</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick(
                                  "TargetAnalysisSectors"
                                )
                              }
                            >
                              <span>Target Analysis-Sectors</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("Maturities")
                              }
                            >
                              <div className="flex items-center">
                                <span>Maturities</span>
                                <ChevronRight className="ml-15 mt-1 font-medium text-lg text-blue-500" />
                              </div>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("UnsettledFunds")
                              }
                            >
                              <span>Unsettled Funds</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("CounterpartyLimits")
                              }
                            >
                              <span>Counterparty Limits</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("ManagedFunds")
                              }
                            >
                              <span>Managed Funds</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("CashForecast")
                              }
                            >
                              <span>Cash Forecast</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("Allocations")
                              }
                            >
                              <div className="flex items-center">
                                <span>Allocations</span>
                                <ChevronRight className="ml-15 mt-1 font-medium text-lg text-blue-500" />
                              </div>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("Exposure")
                              }
                            >
                              <div className="flex items-center">
                                <span>Exposure</span>
                                <ChevronRight className="ml-15 mt-1 font-medium text-lg text-blue-500" />
                              </div>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("Purchases")
                              }
                            >
                              <div className="flex items-center">
                                <span>Purchases</span>
                                <ChevronRight className="ml-15 mt-1 font-medium text-lg text-blue-500" />
                              </div>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : null}

                      {tabname === "Equities" ? (
                        <DropdownMenu
                          open={reportsDropdownOpen}
                          onOpenChange={setReportsDropdownOpen}
                        >
                          <DropdownMenuTrigger asChild>
                            <SidebarMenuAction
                              showOnHover
                              className="data-[state=open]:bg-accent rounded-sm"
                            >
                              <IconDots />
                              <span className="sr-only">More</span>
                            </SidebarMenuAction>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            className="w-56 rounded-lg"
                            side={isMobile ? "bottom" : "right"}
                            align={isMobile ? "end" : "start"}
                          >
                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("EquitiesReports")
                              }
                            >
                              <span>Equities Reports</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("Option 2")
                              }
                            >
                              <span>Target Analysis- Sectors</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("Maturities")
                              }
                            >
                              <span>Maturities</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : null}

                      {maturitiesDropdownOpen && (
                        <DropdownMenu
                          open={maturitiesDropdownOpen}
                          onOpenChange={setMaturitiesDropdownOpen}
                        >
                          <DropdownMenuTrigger asChild>
                            <div />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            className="w-56 rounded-lg"
                            side={isMobile ? "bottom" : "right"}
                            align={isMobile ? "end" : "start"}
                          >
                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick(
                                  "MoneyMarketMaturities"
                                )
                              }
                            >
                              <span>Money Market Maturities</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("ClientMaturities")
                              }
                            >
                              <span>Client Maturities</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("DepositMaturities")
                              }
                            >
                              <span>Deposit Maturities</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("BondMaturities")
                              }
                            >
                              <span> Bond Maturities</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("ClientBondMaturities")
                              }
                            >
                              <span>Client Bond Maturities</span>
                            </DropdownMenuItem>
                            {/*} <DropdownMenuItem onClick={() => handleNavReportItemClick("BondCouponMaturities")}>
                              <span>Bond Coupon Maturities</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleNavReportItemClick("ClientBondCouponMaturities")}>
                              <span>Client Bond Coupon Maturities</span>
                            </DropdownMenuItem>*/}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}

                      {purchasesDropdownOpen && (
                        <DropdownMenu
                          open={purchasesDropdownOpen}
                          onOpenChange={setPurchasesDropdownOpen}
                        >
                          <DropdownMenuTrigger asChild>
                            <div />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            className="w-56 rounded-lg"
                            side={isMobile ? "bottom" : "right"}
                            align={isMobile ? "end" : "start"}
                          >
                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick(
                                  "MoneyMarketPurchases"
                                )
                              }
                            >
                              <span>Money Market Purchases</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("BondPurchases")
                              }
                            >
                              <span>Bond Purchases</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("ClientBondPurchases")
                              }
                            >
                              <span>Client Bond Purchases</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("PrescribedBonds")
                              }
                            >
                              <span>Prescribed Bonds</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("UnPrescribedBonds")
                              }
                            >
                              <span>Un-prescribed Bonds</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("PrescribedClientBonds")
                              }
                            >
                              <span>Prescribed Client Bonds</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("UnprescribedClientBonds")
                              }
                            >
                              <span>Un-prescribed Client Bonds</span>
                            </DropdownMenuItem>
                            {/*} <DropdownMenuItem onClick={() => handleNavReportItemClick("BondCouponMaturities")}>
                              <span>Bond Coupon Maturities</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleNavReportItemClick("ClientBondCouponMaturities")}>
                              <span>Client Bond Coupon Maturities</span>
                            </DropdownMenuItem>*/}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}

                      {allocationsDropdownOpen && (
                        <DropdownMenu
                          open={allocationsDropdownOpen}
                          onOpenChange={setAllocationsDropdownOpen}
                        >
                          <DropdownMenuTrigger asChild>
                            <div />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            className="w-56 rounded-lg"
                            side={isMobile ? "bottom" : "right"}
                            align={isMobile ? "end" : "start"}
                          >
                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick(
                                  "OutstandingAllocations"
                                )
                              }
                            >
                              <span>Outstanding Allocations Report</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}

                      {exposureDropdownOpen && (
                        <DropdownMenu
                          open={exposureDropdownOpen}
                          onOpenChange={setExposureDropdownOpen}
                        >
                          <DropdownMenuTrigger asChild>
                            <div />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            className="w-56 rounded-lg"
                            side={isMobile ? "bottom" : "right"}
                            align={isMobile ? "end" : "start"}
                          >
                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("MMExposureClient")
                              }
                            >
                              <span>Client</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick(
                                  "MMExposureCounterparty"
                                )
                              }
                            >
                              <span>Counterparty</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick("MMExposureBonds")
                              }
                            >
                              <span>Bonds</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                handleNavReportItemClick(
                                  "MMExposureClientBonds"
                                )
                              }
                            >
                              <span>Client Bonds</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </>
                  )}
                </div>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>

        <SingleDateModal
          isOpen={isSingleModalOpen}
          onClose={handleCloseSingleModal}
          onDateChange={handleDateChange}
          onSave={handleSingleDateSave}
          title={modalTitle}
          fieldLabel="Report Date"
          value={selectedDate}
          placeholder="Choose a date"
          saveLabel="Print"
        />

        <DoubleDateModal
          isOpen={isDoubleModalOpen}
          onClose={handleCloseDoubleModal}
          title={modalTitle || "Select Date Range"}
          startValue={selectedStartDate}
          endValue={selectedEndDate}
          onStartDateChange={handleStartDateChange}
          onEndDateChange={handleEndDateChange}
          onSave={handleDoubleDateSave}
        />
      </SidebarGroup>

      <LoadPanel
        visible={isLoading}
        message="Loading..."
        showIndicator={true}
        showPane={true}
        shading={true}
        shadingColor="rgba(0,0,0,0.4)"
        position={{ of: "body" }}
        hideOnOutsideClick={false}
        closeOnOutsideClick={false}
      />
    </>
  );
}
