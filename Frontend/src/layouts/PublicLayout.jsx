import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import DemoRoleBanner from '../components/common/DemoRoleBanner';
import SearchModal from '../components/layout/SearchModal';

export default function PublicLayout() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#08090C] text-[#F5F5F7] transition-colors">
      {/* <DemoRoleBanner /> */}
      <Navbar onOpenSearch={() => setIsSearchOpen(true)} />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
      <Footer />
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </div>
  );
}
