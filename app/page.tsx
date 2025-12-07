import Hero from "@/components/sections/Hero";
import SectionTwo from "@/components/sections/SectionTwo";
import SectionThree from "@/components/sections/SectionThree";
import SectionFour from "@/components/sections/SectionFour";
import SectionFive from "@/components/sections/SectionFive";
import SectionSix from "@/components/sections/SectionSix";
import SectionSeven from "@/components/sections/SectionSeven";

import Canvas3D from "@/components/3d/canvas";

export default function Home() {
  return (
    <main className="bg-[#020617] text-white">
      <Canvas3D />
      <Hero />
      <SectionTwo />
      <SectionThree />
      <SectionFour />
      <SectionFive />
      <SectionSix />
      <SectionSeven />
    </main>
  );
}
