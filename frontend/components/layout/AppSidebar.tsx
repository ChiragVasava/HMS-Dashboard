'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutGrid,
  ShoppingCart,
  ChevronDown,
  Package,
  PackageOpen,
  Truck,
  BadgeDollarSign,
  FileBarChart,
  Settings,
  ChevronLeft,
} from 'lucide-react';
import { useSidebar } from '@/lib/context/SidebarContext';
import { useToast } from '@/lib/context/ToastContext';

interface NavItem {
  label: string;
  icon: React.ElementType;
  active?: boolean;
  expandable?: boolean;
  href?: string;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: LayoutGrid, active: true, href: '/dashboard' },
  { label: 'Patient management', icon: ShoppingCart, expandable: true },
  { label: 'OPD management', icon: Package, expandable: true },
  { label: 'IPD management', icon: PackageOpen, expandable: true },
  { label: 'Hospital operations', icon: Truck, expandable: true },
  { label: 'Administration', icon: BadgeDollarSign, expandable: true },
  { label: 'Invoices', icon: FileBarChart },
  { label: 'Settings', icon: Settings },
];

export default function AppSidebar() {
  const { collapsed, toggle } = useSidebar();
  const { showToast } = useToast();
  const router = useRouter();

  function handleNavClick(item: NavItem) {
    if (item.href) {
      router.push(item.href);
      return;
    }
    showToast(`"${item.label}" module is not implemented (outside dashboard assignment scope).`, 'info');
  }

  return (
    <aside
      className="fixed left-0 top-0 h-full bg-white border-r border-[#E2E8F0] flex flex-col z-40 transition-all duration-300"
      style={{ width: collapsed ? '64px' : '240px' }}
    >
      {/* Brand Header */}
      <div className="px-5 pt-5 pb-4 flex items-center gap-2.5">
        {/* Medical Cross Logo Mark + Orange Dot */}
        <div className="relative shrink-0 w-[30px] h-[30px] flex items-center justify-center">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M10.5 3C10.5 2.17157 11.1716 1.5 12 1.5H16C16.8284 1.5 17.5 2.17157 17.5 3V10.5H25C25.8284 10.5 26.5 11.1716 26.5 12V16C26.5 16.8284 25.8284 17.5 25 17.5H17.5V25C17.5 25.8284 16.8284 26.5 16 26.5H12C11.1716 26.5 10.5 25.8284 10.5 25V17.5H3C2.17157 17.5 1.5 16.8284 1.5 16V12C1.5 11.1716 2.17157 10.5 3 10.5H10.5V3Z"
              fill="#172554"
            />
          </svg>
          <span className="absolute -top-0.5 -right-0.5 w-[8px] h-[8px] rounded-full bg-[#F97316]" />
        </div>
        {!collapsed && (
          <div>
            <div className="flex items-start gap-0.5">
              <span
                className="text-[#0F172A] leading-none tracking-tight"
                style={{ fontFamily: 'var(--font-manrope), Manrope, sans-serif', fontWeight: 800, fontSize: '20px' }}
              >
                HMS 360
              </span>
              <span className="text-[9px] text-[#475569] leading-none mt-0.5">®</span>
            </div>
            <div
              className="text-[#475569] mt-[3px] tracking-[0.14em]"
              style={{ fontFamily: 'var(--font-dm-sans), "DM Sans", sans-serif', fontWeight: 500, fontSize: '7.5px' }}
            >
              HOSPITAL MANAGEMENT
            </div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 py-3 overflow-y-auto">
        {!collapsed && (
          <div
            className="mb-3 px-2 text-[#7E8299] uppercase tracking-[0.06em]"
            style={{ fontWeight: 600, fontSize: '11.5px' }}
          >
            MENU
          </div>
        )}
        <ul className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isImplemented = Boolean(item.href);
            return (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => handleNavClick(item)}
                  aria-disabled={!isImplemented}
                  className={`w-full flex items-center gap-2.5 rounded-[8px] transition-colors cursor-pointer ${
                    item.active
                      ? 'bg-[#172554] text-white'
                      : 'text-[#707D97] hover:bg-[#EEF2F7] opacity-85'
                  } ${collapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5'}`}
                  title={
                    isImplemented
                      ? item.label
                      : `${item.label} (Not implemented — static sidebar)`
                  }
                >
                  <Icon
                    size={17}
                    strokeWidth={1.8}
                    className={item.active ? 'text-white shrink-0' : 'text-[#707D97] shrink-0'}
                  />
                  {!collapsed && (
                    <>
                      <span
                        className="flex-1 text-left truncate"
                        style={{
                          fontSize: '13px',
                          fontWeight: item.active ? 600 : 500,
                          lineHeight: '20px',
                        }}
                      >
                        {item.label}
                      </span>
                      {item.expandable && (
                        <ChevronDown size={14} className={item.active ? 'text-white' : 'text-[#94A3B8]'} />
                      )}
                    </>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Collapse toggle */}
      <button
        type="button"
        onClick={toggle}
        className="absolute -right-3 top-[92px] w-6 h-6 bg-white border border-[#E2E8F0] rounded-[4px] flex items-center justify-center shadow-xs z-50 cursor-pointer hover:bg-[#F8FAFC]"
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!collapsed}
      >
        <ChevronLeft
          size={12}
          className="text-[#334155] transition-transform"
          style={{ transform: collapsed ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </button>
    </aside>
  );
}
