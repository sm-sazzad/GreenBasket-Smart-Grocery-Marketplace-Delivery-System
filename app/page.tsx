import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import ShopByCategory from "@/components/ShopByCategory";
import SpecialOffers from "@/components/SpecialOffers";
import WhyChooseUs from "@/components/WhyChooseUs";
import AdditionalSections from "@/components/AdditionalSections";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <ShopByCategory />
        {/* Tonight's finest picks (Featured Products) will be added after API is ready */}
        <SpecialOffers />
        <WhyChooseUs />
        <AdditionalSections />
      </main>
      <Footer />
    </div>
  );
}
