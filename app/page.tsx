import { LandingCta } from "@/components/landing/landing-cta";
import { LandingHero } from "@/components/landing/landing-hero";
import { Clinic } from "@/components/sections/clinic";
import { Doctors } from "@/components/sections/doctors";
import { Faq } from "@/components/sections/faq";
import { HowItWorks } from "@/components/sections/how-it-works";
import { InsurancePartners } from "@/components/sections/insurance-partners";
import { Offers } from "@/components/sections/offers";
import { Results } from "@/components/sections/results";
import { Reviews } from "@/components/sections/reviews";
import { Specialties } from "@/components/sections/specialties";
import { Treatments } from "@/components/sections/treatments";

/** The landing page: the clinic in one scroll, with the booking form first and last. */
export default function Landing() {
  return (
    <>
      <LandingHero />
      <Specialties />
      <Treatments />
      <Clinic />
      <HowItWorks />
      <Results />
      <Doctors />
      <Offers />
      <InsurancePartners />
      <Reviews />
      <Faq />
      <LandingCta />
    </>
  );
}
