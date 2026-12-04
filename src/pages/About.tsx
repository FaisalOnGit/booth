import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Lock, Sliders, Sparkles } from 'lucide-react';
import { PageShell } from '../components/ui/PageShell';
import { BrutalCard } from '../components/ui/BrutalCard';
import { BrutalButton } from '../components/ui/BrutalButton';
import { LegalLinks } from '../components/ui/LegalLinks';
import { ArchSticker, SparkleStar } from '../components/ui/Sticker';

const STEPS = [
  {
    icon: Sparkles,
    color: '#F05A9D',
    title: '1. Choose a Frame',
    body: 'Browse curated Neo-Brutalist, retro, and themed photo strip templates. Filter by category and pick the layout that fits your mood.',
  },
  {
    icon: Camera,
    color: '#F8C94A',
    title: '2. Snap or Upload Photos',
    body: 'Use your phone or laptop camera with a 3-second countdown and flash toggle, or upload favorite shots directly from your photo gallery.',
  },
  {
    icon: Sliders,
    color: '#35B7A5',
    title: '3. Fine-Tune Every Slot',
    body: 'Drag, zoom, flip, swap slot order, or replace individual photos in the live position editor until every shot sits cleanly inside the frame.',
  },
  {
    icon: Lock,
    color: '#9B5DE5',
    title: '4. Save Privately in HD',
    body: 'chzz! composites your high-resolution PNG strip locally inside your browser. Download immediately or share to Stories, TikTok, or chat.',
  },
];

const FAQS = [
  {
    q: 'Are my photos uploaded to your server?',
    a: 'No. Camera capture, gallery selection, cropping, and final PNG strip rendering run 100% locally in your browser using HTML5 Canvas. Your photos never leave your device.',
  },
  {
    q: 'Do I need to create an account or pay?',
    a: 'No login and no account are required. chzz! is free to use directly from your mobile or desktop web browser.',
  },
  {
    q: 'What if my device does not have a camera or camera permission is blocked?',
    a: 'Tap the GALLERY button on the camera screen to upload existing images from your device into each photo slot.',
  },
  {
    q: 'Which browsers and devices work best?',
    a: 'chzz! works on modern Chrome, Safari, Edge, and Firefox across Android, iOS, Windows, and macOS over HTTPS.',
  },
];

export const About: React.FC = () => {
  const navigate = useNavigate();

  return (
    <PageShell
      metaText="ABOUT • HOW IT WORKS"
      decorations={
        <>
          <ArchSticker
            color="#35B7A5"
            size={74}
            className="fixed sm:absolute -left-9 top-[26%] -rotate-[40deg] z-0 opacity-90"
          />
          <ArchSticker
            color="#F05A9D"
            size={72}
            className="fixed sm:absolute -right-8 bottom-[14%] rotate-[22deg] z-0 opacity-90"
          />
        </>
      }
    >
      <div className="flex flex-col gap-4 z-10">
        <BrutalCard shadowSize="lg" className="p-4 sm:p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <SparkleStar color="#9B5DE5" size={22} />
            <h1 className="font-display text-xl sm:text-2xl uppercase text-[#252936]">
              ABOUT CHZZ!
            </h1>
          </div>
          <p className="text-sm leading-relaxed text-[#252936]/90">
            <strong>chzz!</strong> is a free, playful Neo-Brutalist web photobooth built for fast,
            memorable photo strips right in your browser. Whether you are hanging out with friends,
            celebrating a special moment, or creating cute strips for social media, you can take
            photos, arrange every slot, and export a crisp PNG in seconds—with zero signup.
          </p>
        </BrutalCard>

        <BrutalCard shadowSize="md" className="p-4 sm:p-5 flex flex-col gap-3">
          <h2 className="font-display text-base uppercase text-[#252936]">HOW IT WORKS</h2>
          <div className="flex flex-col gap-2.5">
            {STEPS.map(({ icon: Icon, color, title, body }) => (
              <div
                key={title}
                className="flex items-start gap-3 p-2.5 rounded-xl bg-[#F7F0E8] border-[2px] border-[#252936]"
              >
                <span
                  className="w-8 h-8 rounded-lg border-[2px] border-[#252936] flex items-center justify-center shrink-0 mt-0.5"
                  style={{ backgroundColor: color }}
                >
                  <Icon className="w-4 h-4 text-[#252936] stroke-[2.5]" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-sans-bold font-bold text-xs uppercase text-[#252936]">
                    {title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#252936]/85 mt-0.5">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </BrutalCard>

        <BrutalCard shadowSize="md" className="p-4 sm:p-5 flex flex-col gap-3">
          <h2 className="font-display text-base uppercase text-[#252936]">
            FREQUENTLY ASKED QUESTIONS
          </h2>
          <div className="flex flex-col gap-3">
            {FAQS.map((item) => (
              <div key={item.q} className="border-b border-[#252936]/20 pb-2.5 last:border-b-0 last:pb-0">
                <h3 className="font-sans-bold font-bold text-xs text-[#252936]">{item.q}</h3>
                <p className="text-xs leading-relaxed text-[#252936]/85 mt-1">{item.a}</p>
              </div>
            ))}
          </div>
        </BrutalCard>

        <div className="flex items-center justify-between gap-3">
          <BrutalButton variant="cream" size="sm" onClick={() => navigate('/')}>
            <ArrowLeft className="w-4 h-4 stroke-[2.6]" />
            <span>HOME</span>
          </BrutalButton>
          <BrutalButton variant="yellow" size="sm" glossy onClick={() => navigate('/frame')}>
            <span>START BOOTH</span>
          </BrutalButton>
        </div>

        <footer className="pt-1 pb-2 flex flex-col items-center gap-1.5">
          <LegalLinks />
          <p className="font-mono-meta text-[10px] text-[#252936]/60 uppercase">
            Questions? Visit our{' '}
            <Link to="/contact" className="underline hover:text-[#252936]">
              Contact Page
            </Link>
            .
          </p>
        </footer>
      </div>
    </PageShell>
  );
};
