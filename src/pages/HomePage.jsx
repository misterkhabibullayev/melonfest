import React from 'react';
import { HeroSection } from "../components/HeroSection";
import { HeroStats } from "../components/HeroStats";
import { AboutSection } from "../components/AboutSection";
import { MelonsSection } from "../components/MelonsSection";
import { NewsSection } from "../components/NewsSection";
import { FestivalVideosSection } from "../components/FestivalVideosSection";
import { SocialSection } from "../components/SocialSection";

export const HomePage = () => {
  return (
    <div className="flex-1 flex flex-col">
      <HeroSection />
      <HeroStats />
      <AboutSection />
      <MelonsSection />
      <NewsSection />
      <FestivalVideosSection />
      <SocialSection />
    </div>
  );
};
