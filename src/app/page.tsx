import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import { AiAssistant, Departments, Doctors, HowItWorks, Marquee, Testimonials } from "@/components/Sections";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <Marquee />
      <Departments />
      <Doctors />
      <HowItWorks />
      <AiAssistant />
      <Testimonials />
      <Footer />
    </main>
  );
}
