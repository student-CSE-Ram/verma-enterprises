import { Facebook, Instagram, Linkedin, Youtube } from 'lucide-react';
import { normalizeExternalUrl } from '../data/siteConfig';

export default function SocialConnectBar({ settings, compact = false }) {
  const channels = [
    {
      key: 'facebook',
      label: 'Facebook',
      icon: Facebook,
      url: normalizeExternalUrl(settings?.facebookUrl),
    },
    {
      key: 'instagram',
      label: 'Instagram',
      icon: Instagram,
      url: normalizeExternalUrl(settings?.instagramUrl),
    },
    {
      key: 'youtube',
      label: 'YouTube',
      icon: Youtube,
      url: normalizeExternalUrl(settings?.youtubeUrl),
    },
    {
      key: 'linkedin',
      label: 'LinkedIn',
      icon: Linkedin,
      url: normalizeExternalUrl(settings?.linkedinUrl),
    },
  ];

  const boxSize = compact ? 'h-9 w-9' : 'h-10 w-10';
  const iconSize = compact ? 'h-4 w-4' : 'h-[18px] w-[18px]';

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {channels.map((channel) => {
        const Icon = channel.icon;
        if (channel.url) {
          return (
            <a
              key={channel.key}
              href={channel.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`Connect on ${channel.label}`}
              title={`Visit ${channel.label}`}
              className={`grid ${boxSize} place-items-center rounded-full border border-brass-light/50 bg-white/8 text-ivory transition-all hover:-translate-y-0.5 hover:border-brass-light hover:bg-brass-light/15 hover:text-brass-light`}
            >
              <Icon className={iconSize} aria-hidden="true" />
            </a>
          );
        }

        return (
          <span
            key={channel.key}
            title={`${channel.label} — link not added yet`}
            aria-label={`${channel.label} icon`}
            className={`grid ${boxSize} place-items-center rounded-full border border-white/15 bg-white/[0.03] text-ivory/65`}
          >
            <Icon className={iconSize} aria-hidden="true" />
          </span>
        );
      })}
    </div>
  );
}
