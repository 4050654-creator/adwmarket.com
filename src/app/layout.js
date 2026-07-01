'use client';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import './globals.css';

// Note: 'use client' lagne ki wajah se Next.js App Router mein metadata 
// is file se hat kar specific page.js mein shift ho jaye ga (agar zaroorat pari).
export default function RootLayout({ children }) {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    // Check if theme was previously saved in localStorage
    const savedTheme = localStorage.getItem('adw_theme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // Optional: Global toggle function agar aap Navbar/Profile se theme control karna chahein
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('adw_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('adw_theme', 'light');
    }
  }, [darkMode]);

  return (
    <html lang="en" className={darkMode ? 'dark' : ''}>
      <body className="bg-[#F8F9FA] dark:bg-[#06090F] text-slate-900 dark:text-slate-100 min-h-screen flex flex-col antialiased font-sans m-0 p-0 w-full overflow-x-hidden transition-colors duration-200">
        <Navbar />
        <main className="flex-grow w-full">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}