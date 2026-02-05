"use client"
import LandingNavbar from './components/landing/LandingNavbar';
import HeroSection from './components/landing/HeroSection';
import FeaturesSection from './components/landing/FeaturesSection';
import ManifestoSection from './components/landing/ManifestoSection'; // NEW
import PricingSection from './components/landing/PricingSection';     // NEW
import FAQSection from './components/landing/FAQSection';             // NEW
import CTASection from './components/landing/CTASection';
import LandingFooter from './components/landing/LandingFooter';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-cyan-500/30 overflow-x-hidden scroll-smooth">

      {/* Background Effects */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] opacity-50" />
        <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-cyan-600/10 rounded-full blur-[100px] opacity-30" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
      </div>

      <LandingNavbar />

      <main>
        <HeroSection />
        <ManifestoSection /> {/* Filosofi */}
        <FeaturesSection />  {/* Fitur Utama */}
        <PricingSection />   {/* Harga */}
        <FAQSection />       {/* Pertanyaan */}
        <CTASection />       {/* Tombol Akhir */}
      </main>

      <LandingFooter />

    </div>
  );
}