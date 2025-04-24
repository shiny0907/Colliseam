"use client";

import type React from "react";

import { cn } from "@heroui/react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState, useCallback, useRef } from "react";
import {
  Home,
  HomeFilled,
  Explore,
  ExploreFilled,
  Messages,
  MessagesFilled,
  Bell,
  MagnifyingGlassThin,
  MagnifyingGlassFilled,
} from "@/app/(main)/ui/components/panelsections/icons.jsx";

import { Settings, User, Globe, X, Plus } from "lucide-react";

interface TabNavigationProps {
  tabs: {
    label: string;
    href: string;
  }[];
  className?: string;
}

interface TabItem {
  label: string;
  href: string;
  id: string; // Unique identifier for each tab
}

// Define the home tab constant
const HOME_TAB = {
  label: "Home",
  href: "/home",
  id: "home-tab",
};

// Function to generate a label from a path
const generateLabelFromPath = (path: string): string => {
  // Remove leading slash and query parameters
  const cleanPath = path.replace(/^\//, "").split("?")[0];

  // Handle empty path (root)
  if (!cleanPath) return "Home";

  // Split by slashes and take the last part
  const parts = cleanPath.split("/");
  const lastPart = parts[parts.length - 1];

  // Convert to title case (capitalize first letter of each word)
  return lastPart
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

// Function to get the appropriate icon based on the URL path
const getIconForPath = (path: string, tabid: boolean) => {
  // Remove leading slash and query parameters
  const cleanPath = path.replace(/^\//, "").split("?")[0].toLowerCase();

  // Check for specific paths
  if (cleanPath === "" || cleanPath === "home") {
    return tabid ? <HomeFilled size={14} /> : <Home size={14} />;
  } else if (cleanPath.includes("message")) {
    return tabid ? <MessagesFilled size={14} /> : <Messages size={14} />;
  } else if (cleanPath.includes("setting")) {
    return <Settings size={14} />;
  } else if (cleanPath.includes("profile") || cleanPath.includes("user")) {
    return <User size={14} />;
  } else if (cleanPath.includes("quickfind")) {
    return tabid ? <MagnifyingGlassFilled size={14} /> : <MagnifyingGlassThin size={14} />;
  } else if (cleanPath.includes("explore")) {
    return tabid ? <ExploreFilled size={14} /> : <Explore size={14} />;
  }

  // Default icon for unknown paths
  return <Globe size={14} />;
};

// Generate a unique ID
const generateUniqueId = () => `tab-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export default function TabNavigation({ tabs: defaultTabs = [], className }: TabNavigationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [tabs, setTabs] = useState<TabItem[]>([HOME_TAB]);
  const [activeTabId, setActiveTabId] = useState<string>(HOME_TAB.id);
  const initializedRef = useRef(false);
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const [draggedTab, setDraggedTab] = useState<number | null>(null);
  const [dragOverTab, setDragOverTab] = useState<number | null>(null);
  const lastPathRef = useRef<string>(pathname || HOME_TAB.href);
  const [isLastTab, setIsLastTab] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null);
  const isProfilePage = pathname?.startsWith("/profile/");
  const previousPathRef = useRef<string | null>(null);

  // Debug logging to help diagnose issues
  useEffect(() => {
    console.log("TabNavigation rendering with:", {
      pathname,
      defaultTabs,
      isProfilePage,
    });
  }, [pathname, defaultTabs, isProfilePage]);

  // Helper function to ensure home tab is present
  const ensureHomeTab = useCallback((tabList: TabItem[]): TabItem[] => {
    if (!tabList || !Array.isArray(tabList) || !tabList.some((tab) => tab.id === HOME_TAB.id)) {
      return [HOME_TAB, ...(Array.isArray(tabList) ? tabList : [])];
    }
    return tabList;
  }, []);

  // Load tabs from localStorage on component mount - only once
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const savedTabs = localStorage.getItem("colliseam-tabs");
    const savedActiveTabId = localStorage.getItem("colliseam-active-tab-id");

    if (savedTabs) {
      try {
        let parsedTabs = JSON.parse(savedTabs);

        // Add id if missing (for backward compatibility)
        parsedTabs = parsedTabs.map((tab: any) => ({
          ...tab,
          id: tab.id || generateUniqueId(),
        }));

        // Ensure home tab is always present
        parsedTabs = ensureHomeTab(parsedTabs);
        setTabs(parsedTabs);

        // If the current path matches a saved tab, make it active
        const matchingTab = parsedTabs.find((tab: TabItem) => tab.href === pathname);
        if (matchingTab) {
          setActiveTabId(matchingTab.id);
        } else if (savedActiveTabId && parsedTabs.some((tab: TabItem) => tab.id === savedActiveTabId)) {
          setActiveTabId(savedActiveTabId);
          if (!pathname?.startsWith("/profile/")) {
            // Only set pending navigation if we're not on a profile page
            const activeTab = parsedTabs.find((tab: TabItem) => tab.id === savedActiveTabId);
            if (activeTab) {
              previousPathRef.current = activeTab.href;
              // Only navigate if not on a profile page
              if (!isProfilePage) {
                setPendingNavigation(activeTab.href);
              }
            }
          }
        } else {
          setActiveTabId(HOME_TAB.id);
          if (!isProfilePage) {
            setPendingNavigation(HOME_TAB.href);
          } else {
            previousPathRef.current = HOME_TAB.href;
          }
        }
      } catch (error) {
        console.error("Error parsing saved tabs:", error);
        setTabs([HOME_TAB]);
        setActiveTabId(HOME_TAB.id);
        if (!isProfilePage) {
          setPendingNavigation(HOME_TAB.href);
        } else {
          previousPathRef.current = HOME_TAB.href;
        }
      }
    } else {
      const tabsWithHome = ensureHomeTab(
        defaultTabs.map((tab) => ({
          ...tab,
          id: generateUniqueId(),
        })),
      );
      setTabs(tabsWithHome);
      setActiveTabId(HOME_TAB.id);
      if (!isProfilePage) {
        setPendingNavigation(HOME_TAB.href);
      } else {
        previousPathRef.current = HOME_TAB.href;
      }
    }
  }, [defaultTabs, ensureHomeTab, pathname, isProfilePage]);

  // Add effect for handling navigation
  useEffect(() => {
    if (pendingNavigation) {
      router.push(pendingNavigation);
      setPendingNavigation(null);
    }
  }, [pendingNavigation, router]);

  // Save tabs to localStorage whenever they change
  const saveTabsToLocalStorage = useCallback((currentTabs: TabItem[]) => {
    localStorage.setItem("colliseam-tabs", JSON.stringify(currentTabs));
  }, []);

  // Save active tab ID to localStorage whenever it changes
  const saveActiveTabIdToLocalStorage = useCallback((currentActiveTabId: string) => {
    localStorage.setItem("colliseam-active-tab-id", currentActiveTabId);
  }, []);

  // Update the active tab's URL when pathname changes
  useEffect(() => {
    if (!pathname || pathname === lastPathRef.current) return;

    lastPathRef.current = pathname;

    // Check if the URL is a profile URL - don't update tab URLs for profile pages
    if (pathname.startsWith("/profile/")) {
      // Just update the last path reference without changing tabs
      return;
    }

    setTabs((prevTabs) => {
      const activeTabIndex = prevTabs.findIndex((tab) => tab.id === activeTabId);
      if (activeTabIndex === -1) return prevTabs;

      const newTabs = [...prevTabs];
      newTabs[activeTabIndex] = {
        ...newTabs[activeTabIndex],
        label: generateLabelFromPath(pathname),
        href: pathname,
      };

      saveTabsToLocalStorage(newTabs);
      return newTabs;
    });
  }, [pathname, activeTabId, saveTabsToLocalStorage]);

  // Handle tab click
  const handleTabClick = useCallback(
    (tabId: string) => {
      const tab = tabs.find((t) => t.id === tabId);
      if (!tab) return;

      setActiveTabId(tabId);
      saveActiveTabIdToLocalStorage(tabId);
      router.push(tab.href);
    },
    [tabs, router, saveActiveTabIdToLocalStorage],
  );

  // Handle close tab
  const handleCloseTab = useCallback(
    (e: React.MouseEvent, tabId: string, tabIndex: number) => {
      e.stopPropagation();

      // Only prevent closing if it's the last tab
      if (tabs.length <= 1) {
        return;
      }

      setTabs((prevTabs) => {
        const newTabs = prevTabs.filter((tab) => tab.id !== tabId);
        saveTabsToLocalStorage(newTabs);

        // If we're closing the active tab, activate the previous tab or first available
        if (activeTabId === tabId) {
          const newActiveTabIndex = Math.max(0, tabIndex - 1);
          const newActiveTabId = newTabs[newActiveTabIndex]?.id || newTabs[0].id;
          setActiveTabId(newActiveTabId);
          saveActiveTabIdToLocalStorage(newActiveTabId);

          // Navigate to the new active tab's URL
          const newActiveTab = newTabs[newActiveTabIndex] || newTabs[0];
          router.push(newActiveTab.href);
        }

        return newTabs;
      });
    },
    [activeTabId, router, saveTabsToLocalStorage, saveActiveTabIdToLocalStorage, tabs.length],
  );

  // Function to add a new tab by duplicating the current tab
  const handleAddTab = useCallback(() => {
    // Find the current active tab
    const activeTab = tabs.find((tab) => tab.id === activeTabId);
    if (!activeTab) return;

    // Create a new tab with the exact same URL and label but a unique ID
    const newTabId = generateUniqueId();
    const newTab = {
      label: activeTab.label,
      href: activeTab.href,
      id: newTabId,
    };

    // Add the new tab
    setTabs((prevTabs) => {
      const newTabs = [...prevTabs, newTab];
      saveTabsToLocalStorage(newTabs);
      return newTabs;
    });

    // Set as active and navigate to force a new instance
    setActiveTabId(newTabId);
    saveActiveTabIdToLocalStorage(newTabId);

    // Use replace instead of push to ensure a new instance
    router.push(newTab.href + (newTab.href.includes("?") ? "&" : "?") + "_t=" + Date.now());

    // After a short delay, update the URL to remove the timestamp
    setTimeout(() => {
      router.push(newTab.href);
    }, 50);
  }, [tabs, activeTabId, router, saveTabsToLocalStorage, saveActiveTabIdToLocalStorage]);

  // Drag and drop functionality
  const handleDragStart = (index: number) => {
    setDraggedTab(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverTab(index);
  };

  const handleDragEnd = () => {
    if (draggedTab !== null && dragOverTab !== null && draggedTab !== dragOverTab) {
      setTabs((prevTabs) => {
        const newTabs = [...prevTabs];
        const draggedItem = newTabs[draggedTab];

        // Remove the dragged item
        newTabs.splice(draggedTab, 1);

        // Insert at the new position
        newTabs.splice(dragOverTab, 0, draggedItem);

        // Save the new order
        saveTabsToLocalStorage(newTabs);
        return newTabs;
      });
    }

    setDraggedTab(null);
    setDragOverTab(null);
  };

  useEffect(() => {
    if (tabs.length <= 1) {
      setIsLastTab(true);
      return;
    } else {
      setIsLastTab(false);
    }
  });

  return (
    <div className={cn("sticky top-0 flex h-10 w-full items-center border-b border-blackLighter bg-black", className)}>
      <div ref={tabsContainerRef} className="custom-scrollbar flex flex-1 items-center space-x-1 overflow-x-auto overflow-y-hidden px-1">
        {tabs.map((tab, index) => (
          <div
            key={tab.id}
            draggable={true}
            onDragStart={() => handleDragStart(index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragEnd={handleDragEnd}
            onClick={() => handleTabClick(tab.id)}
            className={cn(
              "group flex h-7 items-center gap-1 rounded-md border border-blackLighter px-1.5 pl-1.5 transition-all duration-200",
              activeTabId === tab.id ? "bg-blackLight text-white" : "text-white/50 hover:bg-blackLight",
              draggedTab === index ? "opacity-50" : "opacity-100",
              dragOverTab === index ? "border-white" : "",
            )}
            style={{
              transform: dragOverTab === index ? "scale(1.05)" : "scale(1)",
            }}
          >
            {/* Tab icon based on URL */}
            <span className="mr-1 flex items-center justify-center">{getIconForPath(tab.href, tab.id === activeTabId)}</span>
            <span className="select-none pr-2 text-xs font-medium">{tab.label}</span>
            {/* Show close button for all tabs except last tab */}
            {isLastTab ? null : (
              <button
                onClick={(e) => handleCloseTab(e, tab.id, index)}
                className="flex items-center justify-center rounded-full p-1 pr-0 hover:bg-blackLighter"
                aria-label={`Close ${tab.label} tab`}
              >
                <X size={14} />
              </button>
            )}
          </div>
        ))}
        {/* Add plus button outside of tabs */}
        <button
          onClick={handleAddTab}
          className="flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-white/50 hover:border-blackLighter hover:bg-blackLight hover:text-white"
          aria-label="Add new tab"
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}
