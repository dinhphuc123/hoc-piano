import { Navbar } from '@/components/Navbar';

export default function CanonPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <iframe
        src="/studio/canon.html"
        title="Học Vòng Hợp Âm Canon"
        className="h-[calc(100vh-4rem)] w-full flex-1 border-0"
      />
    </div>
  );
}
