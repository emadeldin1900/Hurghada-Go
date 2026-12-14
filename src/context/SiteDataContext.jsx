import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  PLACES_DATA,
  CATEGORIES_DATA,
  SIGNATURE_EXPERIENCES,
  TRAVELER_REVIEWS,
} from '../data/placesData';
import { DEFAULT_SITE_SETTINGS } from '../config/siteDefaults';
import { contentService } from '../services/firebase/contentService';

const SiteDataContext = createContext();

export function SiteDataProvider({ children }) {
  const [places, setPlaces] = useState(PLACES_DATA);
  const [categories, setCategories] = useState(CATEGORIES_DATA);
  const [experiences, setExperiences] = useState(SIGNATURE_EXPERIENCES);
  const [reviews, setReviews] = useState(TRAVELER_REVIEWS);
  const [settings, setSettings] = useState(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [dataSource, setDataSource] = useState('default');

  const refreshSiteData = useCallback(async () => {
    try {
      const [livePlaces, liveCategories, liveExperiences, liveReviews, liveSettings] =
        await Promise.all([
          contentService.getPlaces(),
          contentService.getCategories(),
          contentService.getExperiences(),
          contentService.getReviews(),
          contentService.getSiteSettings(),
        ]);
      setPlaces(livePlaces);
      setCategories(liveCategories);
      setExperiences(liveExperiences);
      setReviews(liveReviews);
      setSettings(liveSettings);
      setDataSource('firestore');
    } catch (err) {
      console.warn('SiteData refresh notice:', err?.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteData();
    const unsubSettings = contentService.subscribeSiteSettings((liveSettings) => {
      setSettings(liveSettings);
    });
    return () => {
      if (typeof unsubSettings === 'function') unsubSettings();
    };
  }, [refreshSiteData]);

  return (
    <SiteDataContext.Provider
      value={{
        places,
        categories,
        experiences,
        reviews,
        settings,
        loading,
        dataSource,
        setPlaces,
        setCategories,
        setExperiences,
        setReviews,
        setSettings,
        refreshSiteData,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const context = useContext(SiteDataContext);
  if (!context) throw new Error('useSiteData must be used within SiteDataProvider');
  return context;
}
