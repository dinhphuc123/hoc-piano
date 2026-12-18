import { Navbar } from '@/components/Navbar';

export default function RoadmapPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <iframe
        src="/studio/lo-trinh.html"
        title="Lộ trình học Piano 4 bước"
        className="h-[calc(100vh-4rem)] w-full flex-1 border-0"
      />
    </div>
  );
}
