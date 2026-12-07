'use client';

import { useMemo, useState } from 'react';
import { inter, robotoCondensed } from '@/app/fonts';
import {
  AdminSearchBar,
  AdminDashboardTable,
  AdminDashboardMobileTable,
} from '@/components/admin';
import { Button } from '@/components/ui/button';
import { ADMIN_DASHBOARD_CONST } from '@/lib/constants/admin';
import { getPagination } from '@/lib/utils/pagination-utils';
import {
  filterApplicationsBySearch,
  filterApplicationsByTab,
} from '@/lib/utils/application-search-filter-utils';
import type { ManageApplicationsProps } from '@/types/admin.types';
import { downloadApplicationsCsv } from '@/lib/utils/csv-utils';

export default function ManageApplications({
  applications,
}: ManageApplicationsProps) {
  const [currentTab, setCurrentTab] = useState(ADMIN_DASHBOARD_CONST.TABS[0]);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBySearch = useMemo(
    () => filterApplicationsBySearch(applications, searchQuery),
    [applications, searchQuery],
  );

  const filteredByTab = useMemo(
    () => filterApplicationsByTab(filteredBySearch, currentTab.value),
    [filteredBySearch, currentTab.value],
  );

  const paginationMobile = useMemo(
    () => getPagination(filteredBySearch.length, 5),
    [filteredBySearch.length],
  );
  const paginationDesktop = useMemo(
    () => getPagination(filteredBySearch.length, 10),
    [filteredBySearch.length],
  );

  return (
    <div className="mb-20 w-full">
      {/* No backdrop on mobile; backdrop container from md up */}
      <div className="rounded-3xl p-5 md:border-2 md:bg-[#F6F6F6] md:p-5 shadow-card lg:p-6">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-6 md:gap-x-4">
          <h1
            className={`${robotoCondensed.className} col-span-2 md:col-span-1 md:col-start-1 md:row-start-1 text-[30px] md:text-[32px] font-bold`}
          >
            Manage Applications
          </h1>

          <div className="min-w-0 md:col-span-2 md:row-start-2 [&>div]:mt-0!">
            <AdminSearchBar value={searchQuery} onChange={setSearchQuery} />
          </div>

          <Button
            type="button"
            onClick={() => downloadApplicationsCsv(filteredByTab)}
            className={`${inter.className} md:col-start-2 md:row-start-1 cursor-pointer shrink-0 gap-2 h-12 md:h-auto font-semibold text-[14px] md:text-[16px] text-primary-black px-4.25 md:px-6.75 py-0 md:py-3.5 rounded-lg border-2 border-gray-400 text-nowrap leading-5 bg-transparent hover:bg-primary-black hover:text-primary-foreground hover:border-primary-black`}
          >
            Download List
          </Button>
        </div>

        {/* Row 3: Filter Tabs */}
        <div
          className={`${inter.className} flex gap-x-4 overflow-x-auto scrollbar-hide mt-6 p-0`}
        >
          {ADMIN_DASHBOARD_CONST.TABS.map((tab) => {
            const isActive = tab.value === currentTab.value;
            return (
              <Button
                key={tab.value}
                type="button"
                onClick={() => setCurrentTab(tab)}
                variant="outline"
                className={`cursor-pointer h-auto font-semibold text-[14px] md:text-[16px] px-4.25 md:px-6.75 py-3.25 md:py-3.5 rounded-lg border-2 border-gray-400 text-nowrap leading-5 ${isActive
                  ? 'bg-primary-black text-primary-foreground border-primary-black hover:bg-primary-black hover:text-primary-foreground'
                  : 'bg-transparent hover:bg-primary-black hover:text-primary-foreground hover:border-primary-black'
                  }`}
              >
                {tab.label}
              </Button>
            );
          })}
        </div>

        {/* Tables */}
        <div className="block md:hidden">
          <AdminDashboardMobileTable
            applications={filteredBySearch}
            currentTab={currentTab}
            pagination={paginationMobile}
            searchQuery={searchQuery}
          />
        </div>
        <div className="hidden md:block">
          <AdminDashboardTable
            columns={ADMIN_DASHBOARD_CONST.TABLE_COLUMNS}
            applications={filteredBySearch}
            currentTab={currentTab}
            pagination={paginationDesktop}
            searchQuery={searchQuery}
          />
        </div>
      </div>
    </div>
  );
}
