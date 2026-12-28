import { useState } from 'react';
import { ArrowUp, Check, Copy } from 'lucide-react';
import { SITE_META, SOCIAL_LINKS } from '../data/cinemaData';
import { getCopyrightYear } from '../lib/cinemaChecks';
import { ChevronButton } from './ChevronButton';

interface CinemaClosingProps {
  onBackToTop: () => void;
}

async function copyTextResilient(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

export function CinemaClosing({ onBackToTop }: CinemaClosingProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyTextResilient(SITE_META.email);
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const year = getCopyrightYear();

  return (
    <footer
      id="contact"
      className="relative z-30 w-full overflow-x-clip border-t border-white/10 bg-[#080A12] px-5 pb-12 pt-20 text-white md:px-10 md:pb-14 md:pt-28"
    >
      <div className="mx-auto max-w-[1440px]">
        <h2 className="cinema-display text-[clamp(2.65rem,11.8vw,11rem)] text-white">
          {SITE_META.closingDisplayText}
        </h2>

        <div className="mt-12 flex flex-col justify-between gap-8 md:mt-16 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={`mailto:${SITE_META.email}`}
              className="cinema-link text-[clamp(1.2rem,2.5vw,1.9rem)] font-normal text-white hover:text-[#7DA2FF]"
            >
              {SITE_META.email}
            </a>

            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? 'Email copied' : 'Copy email address'}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-none border border-white/25 px-4 text-[13.5px] font-medium text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-[#080A12]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <ChevronButton
            label="Email me"
            href={`mailto:${SITE_META.email}`}
            variant="light"
          />
        </div>

        <div className="mt-20 flex flex-col justify-between gap-6 border-t border-white/12 pt-7 sm:flex-row sm:items-center md:mt-24">
          <nav
            aria-label="Social links"
            className="flex flex-wrap items-center gap-x-7 gap-y-3"
          >
            {SOCIAL_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="me noreferrer noopener"
                className="cinema-link text-[14.5px] font-medium text-white/88 hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center justify-between gap-8 sm:justify-end">
            <span className="text-[13.5px] text-white/55">
              &copy; {year} {SITE_META.name}
            </span>

            <button
              type="button"
              onClick={onBackToTop}
              className="cinema-link inline-flex cursor-pointer items-center gap-1.5 text-[13.5px] font-medium text-white/88 hover:text-white"
            >
              <span>Top</span>
              <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
