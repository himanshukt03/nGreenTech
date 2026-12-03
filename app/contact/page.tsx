import PageHero from "@/components/Common/PageHero";
import Contact from "@/components/Contact";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact | nGreenTech",
  description:
    "Get in touch with nGreenTech: reach the founder, ask about partnerships, or follow our journey across platforms.",
};

const ContactPage = () => {
  return (
    <>
      <PageHero
        eyebrow="Get in touch"
        title="Contact us"
        description="Questions, partnerships or a school that wants to start an e-waste drive? Write to us and we will get back to you."
        image="/images/hero/climate-action.jpg"
        actions={[{ label: "Partner with us", href: "/partner-with-us" }]}
      />
      <Contact />
    </>
  );
};

export default ContactPage;
