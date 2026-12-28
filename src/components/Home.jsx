import Hero from "../components/Hero";
import LocationSection from "../components/LocationSection";
import HowItWorks from "../components/HowItWorks";
import WhyKhelaro from "../components/WhyKhelaro";
import OwnerCTA from "../components/OwnerCTA";
import FinalCTA from "../components/FinalCTA";
import ScrollReveal from "./ScrollReveal";

const Home = () => {
  return (
    <main className="overflow-hidden">
      <ScrollReveal>
        <Hero />
      </ScrollReveal>

      <ScrollReveal>
        <LocationSection />
      </ScrollReveal>

      <ScrollReveal>
        <HowItWorks />
      </ScrollReveal>

      <ScrollReveal>
        <WhyKhelaro />
      </ScrollReveal>

      <ScrollReveal>
        <OwnerCTA />
      </ScrollReveal>

      <ScrollReveal>
        <FinalCTA />
      </ScrollReveal>
    </main>
  );
};

export default Home;