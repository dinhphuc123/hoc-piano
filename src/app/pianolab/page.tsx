import { Navbar } from '@/components/Navbar';

export default function PianoLabClassicPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <iframe
        src="/pianolab-app.html"
        title="PianoLab 30 Ngày & Khóa 12 Tuần (48 bài)"
        className="h-[calc(100vh-4rem)] w-full flex-1 border-0"
      />
    </div>
  );
}
