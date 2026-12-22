import { useState } from 'react';
import { CountdownIntro } from '../components/CountdownIntro';
import { EventDetailsSection } from '../components/EventDetailsSection';
import { FinishLineFooter } from '../components/FinishLineFooter';
import { HeroSection } from '../components/HeroSection';
import { MarathonTicker } from '../components/MarathonTicker';
import { MobileStickyCta } from '../components/MobileStickyCta';
import { RaceCategoriesSection } from '../components/RaceCategoriesSection';
import { RegistrationConfirmation } from '../components/RegistrationConfirmation';
import {
  type ConfirmedRegistration,
  RegistrationSection,
} from '../components/RegistrationSection';
import { WhyWeRunSection } from '../components/WhyWeRunSection';

export function MarathonPage() {
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [confirmedRecord, setConfirmedRecord] = useState<ConfirmedRegistration | null>(
    null
  );

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    setConfirmedRecord(null);
    window.setTimeout(() => {
      document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleRegistrationSuccess = (record: ConfirmedRegistration) => {
    setConfirmedRecord(record);
    window.setTimeout(() => {
      document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const handleReset = () => {
    setConfirmedRecord(null);
    setSelectedCategoryId('');
    window.setTimeout(() => {
      document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-dps-charcoal">
      <CountdownIntro />

      <main className="flex-1">
        <HeroSection />
        <MarathonTicker />
        <WhyWeRunSection />
        <EventDetailsSection />
        <RaceCategoriesSection
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={handleCategorySelect}
        />

        {confirmedRecord ? (
          <RegistrationConfirmation record={confirmedRecord} onReset={handleReset} />
        ) : (
          <RegistrationSection
            selectedCategoryId={selectedCategoryId}
            onCategoryChange={setSelectedCategoryId}
            onSuccess={handleRegistrationSuccess}
          />
        )}
      </main>

      <FinishLineFooter />
      <MobileStickyCta hidden={Boolean(confirmedRecord)} />
    </div>
  );
}
