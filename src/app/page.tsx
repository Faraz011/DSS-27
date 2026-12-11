import Preloader from "@/components/layout/Preloader";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import WhatsOn from "@/components/sections/WhatsOn";
import Events from "@/components/sections/Events";
import HowItWorks from "@/components/sections/HowItWorks";
import Passes from "@/components/sections/Passes";
import Testimonials from "@/components/sections/Testimonials";
import CallToAction from "@/components/sections/CallToAction";
import Faq from "@/components/sections/Faq";

export default function HomePage() {
  return (
    <>
      <SmoothScroll />
      <Preloader />
      <Nav />
      <main className="page">
        <Hero />
        <About />
        <WhatsOn />
        <Events />
        <HowItWorks />
        <Passes />
        <Testimonials />
        <CallToAction />
        <Faq />
        <Footer />
      </main>
    </>
  );
}
