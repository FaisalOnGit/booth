import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PageShell } from '../components/ui/PageShell';
import { BrutalCard } from '../components/ui/BrutalCard';
import { BrutalButton } from '../components/ui/BrutalButton';
import { LegalLinks } from '../components/ui/LegalLinks';
import { SparkleStar } from '../components/ui/Sticker';

export const Privacy: React.FC = () => {
  const navigate = useNavigate();

  return (
    <PageShell metaText="PRIVACY POLICY">
      <div className="flex flex-col gap-4 z-10">
        <BrutalCard shadowSize="lg" className="p-4 sm:p-5 flex flex-col gap-3.5 text-xs sm:text-[13px] leading-relaxed text-[#252936]/90">
          <div className="flex items-center gap-2">
            <SparkleStar color="#35B7A5" size={22} />
            <h1 className="font-display text-xl sm:text-2xl uppercase text-[#252936]">
              PRIVACY POLICY
            </h1>
          </div>
          <p className="font-mono-meta text-[10px] font-semibold uppercase text-[#252936]/70">
            Last updated: 2026 • Site: booth.faisaldev.web.id
          </p>

          <section className="flex flex-col gap-1.5">
            <h2 className="font-display text-sm uppercase text-[#252936]">
              1. Camera &amp; Photo Privacy (On-Device Processing)
            </h2>
            <p>
              <strong>chzz! does not upload, store, or transmit your photos to our servers.</strong>{' '}
              Camera streams, uploaded gallery images, position edits, and final PNG strip
              compositing happen entirely inside your web browser memory. Once you close or refresh
              the page, temporary in-memory images are cleared by your browser.
            </p>
          </section>

          <section className="flex flex-col gap-1.5">
            <h2 className="font-display text-sm uppercase text-[#252936]">
              2. No Account or Personal Registration Data
            </h2>
            <p>
              We do not require login, registration, names, phone numbers, or passwords to use the
              photobooth.
            </p>
          </section>

          <section className="flex flex-col gap-1.5">
            <h2 className="font-display text-sm uppercase text-[#252936]">
              3. Google Analytics
            </h2>
            <p>
              We use <strong>Google Analytics 4 (GA4)</strong> to understand aggregate site traffic
              and improve frame availability (such as page visits, popular frame categories, and
              completed strip downloads). Analytics data does not contain your photos or personal
              identity. You can learn how Google collects and processes data at{' '}
              <a
                href="https://policies.google.com/technologies/partner-sites"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-[#252936]"
              >
                Google Privacy &amp; Terms
              </a>
              .
            </p>
          </section>

          <section className="flex flex-col gap-1.5">
            <h2 className="font-display text-sm uppercase text-[#252936]">
              4. Advertising &amp; Google AdSense Cookies
            </h2>
            <p>
              To keep chzz! free to use, we may display ads served by{' '}
              <strong>Google AdSense</strong> and other third-party advertising partners. Third-party
              vendors, including Google, use cookies to serve ads based on a user&apos;s prior visits
              to this website or other websites.
            </p>
            <p>
              Google&apos;s use of advertising cookies enables it and its partners to serve ads to
              users based on their visit to this site and/or other sites on the Internet. Users may
              opt out of personalized advertising by visiting{' '}
              <a
                href="https://adssettings.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-[#252936]"
              >
                Google Ads Settings
              </a>{' '}
              or opt out of third-party vendor cookies via{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-[#252936]"
              >
                aboutads.info
              </a>
              .
            </p>
          </section>

          <section className="flex flex-col gap-1.5">
            <h2 className="font-display text-sm uppercase text-[#252936]">
              5. Server Logs &amp; Security
            </h2>
            <p>
              Standard web server access logs (such as requested frame URLs, browser user agent, and
              IP address for abuse prevention) may be recorded temporarily by hosting infrastructure
              to maintain uptime and security.
            </p>
          </section>

          <section className="flex flex-col gap-1.5">
            <h2 className="font-display text-sm uppercase text-[#252936]">6. Contact</h2>
            <p>
              If you have privacy questions or requests, please reach out via our{' '}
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
