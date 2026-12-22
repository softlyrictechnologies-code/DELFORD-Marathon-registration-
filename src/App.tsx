import { useEffect } from 'react';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { MarathonPage } from './pages/MarathonPage';

export default function App() {
  useEffect(() => {
    document.title = 'DELFORD MARATHON | Delford Public School';
  }, []);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-white text-dps-charcoal">
      <SiteHeader />
      <div className="flex-1">
        <MarathonPage />
      </div>
      <SiteFooter />
    </div>
  );
}
