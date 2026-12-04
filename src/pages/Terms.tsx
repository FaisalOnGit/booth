import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PageShell } from '../components/ui/PageShell';
import { BrutalCard } from '../components/ui/BrutalCard';
import { BrutalButton } from '../components/ui/BrutalButton';
import { LegalLinks } from '../components/ui/LegalLinks';
import { SparkleStar } from '../components/ui/Sticker';

export const Terms: React.FC = () => {
  const navigate = useNavigate();

  return (
    <PageShell metaText="TERMS OF SERVICE">
      <div className="flex flex-col gap-4 z-10">
        <BrutalCard shadowSize="lg" className="p-4 sm:p-5 flex flex-col gap-3.5 text-xs sm:text-[13px] leading-relaxed text-[#252936]/90">
          <div className="flex items-center gap-2">
            <SparkleStar color="#F8C94A" size={22} />
            <h1 className="font-display text-xl sm:text-2xl uppercase text-[#252936]">
              TERMS OF SERVICE
            </h1>
          </div>
          <p className="font-mono-meta text-[10px] font-semibold uppercase text-[#252936]/70">
            Last updated: 2026 • Site: booth.faisaldev.web.id
          </p>

          <section className="flex flex-col gap-1.5">
            <h2 className="font-display text-sm uppercase text-[#252936]">1. Acceptance of Terms</h2>
            <p>
              By accessing or using <strong>chzz!</strong> (<code>booth.faisaldev.web.id</code>),
              you agree to these Terms of Service and our{' '}
              <Link to="/privacy" className="underline font-semibold text-[#252936]">
                Privacy Policy
              </Link>
              .
            </p>
          </section>

          <section className="flex flex-col gap-1.5">
            <h2 className="font-display text-sm uppercase text-[#252936]">2. Use of Service</h2>
            <p>
              chzz! provides a free online photobooth tool for personal, creative, and social sharing
              use. You agree not to abuse, scrape, overload, or attempt unauthorized access to the
              application, API endpoints, or administrative interfaces.
            </p>
          </section>

          <section className="flex flex-col gap-1.5">
            <h2 className="font-display text-sm uppercase text-[#252936]">
              3. Your Photos &amp; Content Ownership
            </h2>
            <p>
              You retain full ownership and responsibility for any photos you capture or upload into
              the photobooth. Because photo compositing runs locally on your device, you are solely
              responsible for saving your downloaded images and ensuring you have permission to use
              any images you select.
            </p>
          </section>

          <section className="flex flex-col gap-1.5">
            <h2 className="font-display text-sm uppercase text-[#252936]">
              4. Frame Templates &amp; Intellectual Property
            </h2>
            <p>
              The chzz! brand, user interface design, and built-in frame templates belong to their
              respective creators and may not be resold or redistributed as standalone template packs
              without permission.
            </p>
          </section>

          <section className="flex flex-col gap-1.5">
            <h2 className="font-display text-sm uppercase text-[#252936]">
              5. Disclaimer &amp; Availability
            </h2>
            <p>
              chzz! is provided &quot;as is&quot; without warranties of any kind. We may update,
              modify, or discontinue frame templates or features at any time without prior notice.
            </p>
          </section>

          <section className="flex flex-col gap-1.5">
            <h2 className="font-display text-sm uppercase text-[#252936]">6. Contact</h2>
            <p>
              Questions about these terms or copyright inquiries can be submitted via our{' '}
              <Link to="/contact" className="underline font-semibold text-[#252936]">
                Contact page
              </Link>
              .
            </p>
          </section>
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
