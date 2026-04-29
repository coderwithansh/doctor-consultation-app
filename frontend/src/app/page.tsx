'use client';
import FAQSection from "@/components/landing/FAQSection";
import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";
import LandingHero from "@/components/landing/LandingHero";
import TestimonialsSection from "@/components/landing/TestimonialsSection";
import { useRouter } from "next/dist/client/components/navigation";
import { useAuthStore } from "@/store/authStore";
import { useEffect } from "react";

export default function Home() {
  const {user} = useAuthStore();
  const router = useRouter();
  
  useEffect(() => {
    if (user?.type === "doctor") {
      router.push("/doctor/dashboard");
    }
  }, [user, router]);

  if (user?.type === "doctor") {
    return null; // or a loading spinner
  }

  return (
    <div className="min-h-screen bg-white" >
        <Header showDashboardNav= {false}/>
        <main className="pt-16">
          <LandingHero />
          <TestimonialsSection />
          <FAQSection />
          <Footer />
        </main>
    </div>
  );
}
