import PageHero from "@/components/Common/PageHero";
import Partners from "@/components/Partners";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Partners | nGreenTech",
  description:
    "The schools, institutions and innovation programmes that work with nGreenTech to turn e-waste into community impact.",
};

const PartnersPage = () => {
  return (
    <>
      <PageHero
        title="Our partners"
        description="Schools, institutions and innovation programmes that help young people lead on e-waste and climate action."
        image="/images/hero/Partnershipsjpeg.jpeg"
        actions={[{ label: "Partner with us", href: "/partner-with-us" }]}
      />
      <Partners />
    </>
  );
};

export default PartnersPage;
