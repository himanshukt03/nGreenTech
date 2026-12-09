import Eyebrow from "../Common/Eyebrow";
import AboutVideoShowcase from "./AboutVideoShowcase";

const AboutSectionTwo = () => {
  return (
    <section className="bg-white py-14 md:py-20">
      <div className="container">
        <div className="max-w-2xl">
          <Eyebrow>Watch</Eyebrow>
          <h2 className="text-3xl font-bold !leading-tight text-black sm:text-4xl">
            Video highlights
          </h2>
        </div>
        <AboutVideoShowcase />
      </div>
    </section>
  );
};

export default AboutSectionTwo;
