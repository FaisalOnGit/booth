import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Globe, Mail } from 'lucide-react';
import { PageShell } from '../components/ui/PageShell';
import { BrutalCard } from '../components/ui/BrutalCard';
import { BrutalButton } from '../components/ui/BrutalButton';
import { LegalLinks } from '../components/ui/LegalLinks';
import { SparkleStar } from '../components/ui/Sticker';

export const Contact: React.FC = () => {
  const navigate = useNavigate();

  return (
    <PageShell metaText="CONTACT • SUPPORT">
      <div className="flex flex-col gap-4 z-10">
        <BrutalCard shadowSize="lg" className="p-4 sm:p-5 flex flex-col gap-3.5 text-xs sm:text-[13px] leading-relaxed text-[#252936]/90">
          <div className="flex items-center gap-2">
            <SparkleStar color="#F05A9D" size={22} />
            <h1 className="font-display text-xl sm:text-2xl uppercase text-[#252936]">
              CONTACT CHZZ!
            </h1>
          </div>

          <p>
            Have feedback, bug reports, custom frame collaboration ideas, or privacy &amp; policy
            inquiries? Reach out directly to the creator of <strong>chzz!</strong>.
          </p>

          <div className="flex flex-col gap-2.5 pt-1">
            <a
              href="mailto:faisaloktovian1@gmail.com?subject=chzz!%20Photobooth%20Inquiry"
              className="flex items-center gap-3 p-3 rounded-xl bg-[#F8C94A] brutal-interactive-sm text-[#252936]"
            >
              <Mail className="w-5 h-5 stroke-[2.5] shrink-0" />
              <div className="min-w-0">
                <p className="font-mono-meta text-[10px] font-bold uppercase">EMAIL</p>
                <p className="font-sans-bold font-bold text-xs sm:text-sm truncate">
                  faisaloktovian1@gmail.com
                </p>
              </div>
            </a>

            <a
              href="https://faisaldev.web.id/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded-xl bg-[#FBF7F2] brutal-interactive-sm text-[#252936]"
            >
              <Globe className="w-5 h-5 stroke-[2.5] shrink-0" />
              <div className="min-w-0">
                <p className="font-mono-meta text-[10px] font-bold uppercase">DEVELOPER SITE</p>
                <p className="font-sans-bold font-bold text-xs sm:text-sm truncate">
                  faisaldev.web.id
                </p>
              </div>
            </a>
          </div>

          <p className="font-mono-meta text-[10px] uppercase text-[#252936]/70 pt-1">
            Typical response time: 1–3 business days.
          </p>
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

        <footer className="pt-1 pb-2">
          <LegalLinks />
        </footer>
      </div>
    </PageShell>
  );
};
