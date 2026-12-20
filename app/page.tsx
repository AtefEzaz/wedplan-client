import { Categories, FeaturedServices, FinalCta, Hero, HowItWorks, WhyChoose } from "@/components/home/sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedServices />
      <Categories />
      <WhyChoose />
      <HowItWorks />
      <FinalCta />
    </>
  );
}
