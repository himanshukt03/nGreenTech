import PageHero from "@/components/Common/PageHero";
import JoinUs from "@/components/JoinUs";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Join the Movement | nGreenTech",
  description:
    "Partner with nGreenTech as a volunteer, institution, corporate or government ally and co-create youth-led climate action.",
};

const JoinUsPage = () => {
  return (
    <>
      <PageHero
        eyebrow="Get involved"
        title="Join the movement"
        description="Volunteer, partner or collaborate: there is a place for every institution, company and individual in nGreenTech's youth-led climate mission."
        image="/images/hero/Partnershipsjpeg.jpeg"
        actions={[
          { label: "Become a volunteer", href: "/join-our-team" },
          { label: "Partner with us", href: "/partner-with-us" },
        ]}
      />
      <JoinUs />
    </>
  );
};

export default JoinUsPage;
