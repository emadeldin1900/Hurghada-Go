import DestinationHero from '../components/home/DestinationHero';
import PopularCategories from '../components/home/PopularCategories';
import FeaturedPlaces from '../components/home/FeaturedPlaces';
import SignatureExperiences from '../components/home/SignatureExperiences';
import AiTravelAssistant from '../components/home/AiTravelAssistant';
import TravelerReviews from '../components/home/TravelerReviews';
import PlanAndPartner from '../components/home/PlanAndPartner';
import { useSiteData } from '../context/SiteDataContext';

export default function HomePage() {
  const { settings } = useSiteData();
  const vis = settings?.visibility || {};

  return (
    <div className="w-full flex flex-col">
      <DestinationHero />
      {vis.showCategories !== false && <PopularCategories />}
      {vis.showFeatured !== false && <FeaturedPlaces />}
      {vis.showSignatures !== false && <SignatureExperiences />}
      {vis.showAiAssistant !== false && <AiTravelAssistant />}
      {vis.showReviews !== false && <TravelerReviews />}
      {vis.showPartnerAndNewsletter !== false && <PlanAndPartner />}
    </div>
  );
}
