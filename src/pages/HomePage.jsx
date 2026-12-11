import React from 'react';
import { HeroSection } from "../components/HeroSection";
import { HeroStats } from "../components/HeroStats";
import { AboutSection } from "../components/AboutSection";
import { MelonsSection } from "../components/MelonsSection";
import { NewsSection } from "../components/NewsSection";
import { GalleryMarqueeSection } from "../components/GalleryMarqueeSection";
import { FestivalVideosSection } from "../components/FestivalVideosSection";
import { SocialSection } from "../components/SocialSection";
import { ContactSection } from "../components/ContactSection";
import { UsefulLinksSection } from "../components/UsefulLinksSection";

export const HomePage = () => {
  return (
    <div className="flex-1 flex flex-col">
      <HeroSection />
      <HeroStats />
      <AboutSection />
      <MelonsSection />
      <NewsSection />
      <GalleryMarqueeSection />
      <FestivalVideosSection />
      <SocialSection />
      <ContactSection />
      <UsefulLinksSection />
    </div>
  );
};
