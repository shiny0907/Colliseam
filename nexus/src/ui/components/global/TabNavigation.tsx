"use client";

import { cn } from "@heroui/react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState, useCallback, useRef } from "react";
import { X, Plus } from "lucide-react";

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
}

// Define the home tab constant
const HOME_TAB = {
  label: "Home",
  href: "/home",
};

// Function to generate a label from a path
const generateLabelFromPath = (path: string): string => {
  // Remove leading slash and query parameters
  let cleanPath = path.replace(/^\//, "").split("?")[0];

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

export default function TabNavigation({ tabs: defaultTabs = [], className }: TabNavigationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [tabs, setTabs] = useState<TabItem[]>([HOME_TAB]);
  const [activeTab, setActiveTab] = useState<string>(HOME_TAB.href);
  const initializedRef = useRef(false);
  const routeChangeListenerSetRef = useRef(false);

  // Helper function to ensure home tab is present
  const ensureHomeTab = useCallback((tabList: TabItem[]): TabItem[] => {
    if (!tabList || !Array.isArray(tabList) || !tabList.some((tab) => tab.href === HOME_TAB.href)) {
      return [HOME_TAB, ...(Array.isArray(tabList) ? tabList : [])];
    }
    return tabList;
  }, []);

  // Load tabs from localStorage on component mount - only once
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const savedTabs = localStorage.getItem("colliseam-tabs");
    const savedActiveTab = localStorage.getItem("colliseam-active-tab");

    if (savedTabs) {
      try {
        let parsedTabs = JSON.parse(savedTabs);

        // Ensure home tab is always present
        if (!parsedTabs.some((tab: TabItem) => tab.href === HOME_TAB.href)) {
          parsedTabs = [HOME_TAB, ...parsedTabs];
        }

        setTabs(parsedTabs);

        // If there are no saved tabs, use the default tabs with home tab
        if (parsedTabs.length === 0) {
          const tabsWithHome = ensureHomeTab(defaultTabs);
          setTabs(tabsWithHome);
        }
      } catch (error) {
        console.error("Error parsing saved tabs:", error);
        const tabsWithHome = ensureHomeTab(defaultTabs);
        setTabs(tabsWithHome);
      }
    } else {
      const tabsWithHome = ensureHomeTab(defaultTabs);
      setTabs(tabsWithHome);
    }

    // Set active tab from localStorage or use the home tab
    if (savedActiveTab) {
      setActiveTab(savedActiveTab);
    } else {
      setActiveTab(HOME_TAB.href);
    }
  }, []); // Empty dependency array - run only once on mount

  // Save tabs to localStorage whenever they change
  const saveTabsToLocalStorage = useCallback((currentTabs: TabItem[]) => {
    localStorage.setItem("colliseam-tabs", JSON.stringify(currentTabs));
  }, []);

  // Save active tab to localStorage whenever it changes
  const saveActiveTabToLocalStorage = useCallback((currentActiveTab: string) => {
    localStorage.setItem("colliseam-active-tab", currentActiveTab);
  }, []);

  // Handle tab click
  const handleTabClick = useCallback(
    (href: string) => {
      setActiveTab((prevActiveTab) => {
        if (prevActiveTab !== href) {
          saveActiveTabToLocalStorage(href);
        }
        return href;
      });
      router.push(href);
    },
    [router, saveActiveTabToLocalStorage],
  );

  // Handle close tab
  const handleCloseTab = useCallback(
    (e: React.MouseEvent, tabHref: string) => {
      e.stopPropagation();

      // Prevent closing the home tab
      if (tabHref === HOME_TAB.href) {
        return;
      }

      setTabs((prevTabs) => {
        const newTabs = prevTabs.filter((tab) => tab.href !== tabHref);
        saveTabsToLocalStorage(newTabs);

        // If we're closing the active tab, activate the home tab
        if (activeTab === tabHref) {
          setActiveTab((prevActiveTab) => {
            if (prevActiveTab === tabHref) {
              saveActiveTabToLocalStorage(HOME_TAB.href);
              router.push(HOME_TAB.href);
              return HOME_TAB.href;
            }
            return prevActiveTab;
          });
        }

        return newTabs;
      });
    },
    [activeTab, router, saveTabsToLocalStorage, saveActiveTabToLocalStorage],
  );

  // Add new tab
  const addNewTab = useCallback(
    (tab: TabItem) => {
      setTabs((prevTabs) => {
        // Check if tab already exists
        if (!prevTabs.some((t) => t.href === tab.href)) {
          const newTabs = [...prevTabs, tab];
          saveTabsToLocalStorage(newTabs);
          return newTabs;
        }
        return prevTabs;
      });

      setActiveTab((prevActiveTab) => {
        if (prevActiveTab !== tab.href) {
          saveActiveTabToLocalStorage(tab.href);
        }
        return tab.href;
      });
    },
    [saveTabsToLocalStorage, saveActiveTabToLocalStorage],
  );

  // Function to add a new default tab
  const handleAddTab = useCallback(() => {
    // Find a tab from defaultTabs that isn't already in tabs
    if (!defaultTabs || !Array.isArray(defaultTabs) || defaultTabs.length === 0) {
      // If no default tabs, just add a duplicate of the home tab
      const newTab = { ...HOME_TAB, label: `${HOME_TAB.label} ${tabs.length + 1}` };
      addNewTab(newTab);
      router.push(newTab.href);
      return;
    }

    const availableTabs = defaultTabs.filter((defaultTab) => !tabs.some((tab) => tab.href === defaultTab.href));

    if (availableTabs.length > 0) {
      addNewTab(availableTabs[0]);
      router.push(availableTabs[0].href);
    } else if (defaultTabs.length > 0) {
      // If all default tabs are already open, just add the first default tab again
      addNewTab(defaultTabs[0]);
      router.push(defaultTabs[0].href);
    }
  }, [defaultTabs, tabs, addNewTab, router]);

  // Auto-create tabs when navigating to new routes
  useEffect(() => {
    if (!pathname) return;

    // Check if the current path already exists in tabs
    const pathExists = tabs.some((tab) => tab.href === pathname);

    if (!pathExists) {
      // Create a new tab for this path
      const newTab: TabItem = {
        label: generateLabelFromPath(pathname),
        href: pathname,
      };

      // Add the new tab and set it as active
      addNewTab(newTab);
    } else {
      // If the path exists but isn't active, make it active
      if (activeTab !== pathname) {
        setActiveTab(pathname);
        saveActiveTabToLocalStorage(pathname);
      }
    }
  }, [pathname, tabs, activeTab, addNewTab, saveActiveTabToLocalStorage]);

  // Save tabs when component unmounts
  useEffect(() => {
    return () => {
      if (tabs.length > 0) {
        saveTabsToLocalStorage(tabs);
      }
      if (activeTab) {
        saveActiveTabToLocalStorage(activeTab);
      }
    };
  }, [tabs, activeTab, saveTabsToLocalStorage, saveActiveTabToLocalStorage]);

  return (
    <div className={cn("flex h-10 w-full items-center border-b border-blackLighter bg-black", className)}>
      <div className="flex flex-1 items-center space-x-1 overflow-x-auto px-1">
        {tabs.map((tab, index) => (
          <div
            key={`${tab.href}-${index}`}
            onClick={() => handleTabClick(tab.href)}
            className={cn(
              "group flex h-7 cursor-pointer items-center rounded-md border gap-1 border-blackLighter pl-1.5 px-1.5",
              activeTab === tab.href ? "bg-blackLight text-white" : "hover:bg-blackLight text-white/50",
            )}
          >
            <span className="text-xs font-medium">{tab.label}</span>
            {tab.href !== HOME_TAB.href && (
              <button
                onClick={(e) => handleCloseTab(e, tab.href)}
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
          className="flex h-7 w-7 items-center justify-center rounded-md text-white/50 hover:bg-blackLight border border-transparent hover:border-blackLighter hover:text-white"
          aria-label="Add new tab"
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}
