import { Navbar } from '@/components/Navbar';

export default function StudioPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <iframe
        src="/studio/studio-pro.html"
        title="PianoLab Studio Pro"
        className="h-[calc(100vh-4rem)] w-full flex-1 border-0"
      />
    </div>
  );
}
