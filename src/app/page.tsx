import AgencyIntroduction from "@/components/wedding/Hero";
import PlanningJourney from "@/components/wedding/WeddingDay";
import GrandEntrance from "@/components/scenes/GrandEntrance";
import AgencyStory from "@/components/chapters/AgencyStory";
import WeddingCollection from "@/components/chapters/WeddingCollection";
import CelebrationDetails from "@/components/chapters/CelebrationDetails";
import WeddingWeekend from "@/components/chapters/WeddingWeekend";
import YourInvitation from "@/components/chapters/YourInvitation";
import VisionToReality from "@/components/scenes/VisionToReality";
import ServicesExperience from "@/components/scenes/ServicesExperience";
import Celebration from "@/components/scenes/Celebration";
import InvitationReveal from "@/components/scenes/InvitationReveal";
import GardenAtmosphere from "@/components/scenes/GardenAtmosphere";
export default function HomePage() {
  return (
    <main id="main-content">
      <GrandEntrance />
      <AgencyIntroduction />
      <PlanningJourney />
      <GardenAtmosphere />
      {/*<AgencyStory />*/}
      <WeddingCollection />
      {/*<VisionToReality />*/}
      {/*<CelebrationDetails />*/}
      {/*<ServicesExperience />*/}
      {/*<WeddingWeekend />*/}
      {/*<Celebration />*/}
      <YourInvitation />
      <InvitationReveal />
    </main>
  );
}
