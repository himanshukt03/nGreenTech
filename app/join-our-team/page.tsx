import PageHero from "@/components/Common/PageHero";
import VolunteerForm from "@/components/JoinUs/VolunteerForm";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Join Our Volunteer Team | nGreenTech",
  description:
    "Share your details to join the nGreenTech volunteer community and get plugged into squads that match your strengths.",
};

const JoinOurTeamPage = () => {
  return (
    <>
      <PageHero
        title="Join our volunteer team"
        description="Be part of the change. Share your details so we can welcome you into the nGreenTech community and plug you into squads that match your strengths."
        image="/images/hero/ngreenarmy.jpeg"
        imagePosition="center 46%"
      />
      <section className="bg-gray-light/60 py-14 md:py-20">
        <div className="container max-w-4xl">
          <VolunteerForm />
          <p className="mt-10 text-center text-sm text-body-color">
            Looking to collaborate as an institution instead?{" "}
            <Link
              href="/partner-with-us"
              className="font-semibold text-primary hover:underline"
            >
              Explore our partnership form
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
};

export default JoinOurTeamPage;
