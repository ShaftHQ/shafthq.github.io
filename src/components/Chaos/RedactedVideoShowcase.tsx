// SPDX-License-Identifier: MIT
import React from 'react';

const YOUTUBE_VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const RECEIPT_SHA256_RE = /^[a-f0-9]{64}$/;
const SIGNED_BY_RE = /^(?=[A-Za-z0-9._@ -]{3,120}$)[._@ -]*[A-Za-z0-9][A-Za-z0-9._@ -]*$/;
const NOCOOKIE_ORIGIN = 'https://www.youtube-nocookie.com';

export interface WalkthroughChapter {
  readonly timecode: string;
  readonly title: string;
  readonly summary: string;
}

export interface RedactedVideoShowcaseProps {
  readonly title: string;
  readonly subtitle: string;
  readonly redactionStatus: 'pending-owner-signoff' | 'approved';
  readonly videoId?: string;
  /** Required 64-hex lowercase SHA-256 checksum of the signed frame-by-frame redaction receipt before embed activates (#1512). */
  readonly redactionReceiptSha256?: string;
  /** Required owner/reviewer attribution matching the signed redaction receipt before embed activates (#1512). */
  readonly redactionSignedBy?: string;
  readonly captionsNote: string;
  readonly boundaryNote: string;
  readonly chapters: readonly WalkthroughChapter[];
}

/**
 * Fail-closed automated pre-flip gate (#1512): playback stays blocked unless
 * redactionStatus is 'approved', videoId matches strict 11-char YouTube syntax,
 * redactionReceiptSha256 is a 64-hex lowercase SHA-256 digest, and redactionSignedBy
 * carries a valid signer identifier.
 */
export function isApprovedEmbedReady(props: {
  readonly redactionStatus: RedactedVideoShowcaseProps['redactionStatus'];
  readonly videoId?: string;
  readonly redactionReceiptSha256?: string;
  readonly redactionSignedBy?: string;
}): boolean {
  return (
    props.redactionStatus === 'approved' &&
    typeof props.videoId === 'string' &&
    YOUTUBE_VIDEO_ID_RE.test(props.videoId) &&
    typeof props.redactionReceiptSha256 === 'string' &&
    RECEIPT_SHA256_RE.test(props.redactionReceiptSha256) &&
    typeof props.redactionSignedBy === 'string' &&
    SIGNED_BY_RE.test(props.redactionSignedBy.trim())
  );
}

/**
 * Builds a strict privacy-enhanced YouTube embed URL.
 * NOTE: When flipping redactionStatus to 'approved', ensure static/_headers
 * frame-src explicitly permits https://www.youtube-nocookie.com.
 */
export function buildPrivacyEnhancedEmbedUrl(videoId: string): string {
  if (!YOUTUBE_VIDEO_ID_RE.test(videoId)) {
    throw new Error('Invalid YouTube video ID for privacy-enhanced embed');
  }
  return `${NOCOOKIE_ORIGIN}/embed/${videoId}?rel=0&modestbranding=1`;
}

export default function RedactedVideoShowcase({
  title,
  subtitle,
  redactionStatus,
  videoId,
  redactionReceiptSha256,
  redactionSignedBy,
  captionsNote,
  boundaryNote,
  chapters,
}: RedactedVideoShowcaseProps): React.ReactElement {
  const canEmbed = isApprovedEmbedReady({
    redactionStatus,
    videoId,
    redactionReceiptSha256,
    redactionSignedBy,
  });
  const effectiveStatus = canEmbed ? 'approved' : 'pending-owner-signoff';

  return (
    <section
      className="cal-v21-kit"
      data-testid="chaoshub-walkthrough-showcase"
      data-redaction-status={effectiveStatus}
      data-embed-gate={canEmbed ? 'open' : 'closed'}
      aria-label={title}
      style={{
        marginBlock: '1.5rem',
        padding: '1.25rem',
        maxWidth: '100%',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16 / 9',
          overflow: 'hidden',
          borderRadius: 'var(--cal-v21-radius-inner, 8px)',
          border: '1px solid var(--cal-v21-border, #526378)',
          background: 'var(--cal-v21-l0, #FFFFFF)',
          color: 'var(--cal-v21-ink, #181D27)',
          boxSizing: 'border-box',
        }}
        data-testid="chaoshub-walkthrough-stage"
      >
        {canEmbed && videoId ? (
          <iframe
            title={title}
            src={buildPrivacyEnhancedEmbedUrl(videoId)}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              border: 0,
            }}
          />
        ) : (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'flex-start',
              padding: 'clamp(0.625rem, 2.5vw, 1rem)',
              gap: '0.375rem',
              boxSizing: 'border-box',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                padding: '0.25rem 0.625rem',
                borderRadius: '6px',
                background: 'var(--cal-v21-cta, #C4162A)',
                color: 'var(--cal-v21-cta-ink, #FFFFFF)',
                fontSize: '0.75rem',
                fontWeight: 600,
                letterSpacing: '0.02em',
              }}
            >
              REDACTED SHOWCASE · EMBED GATED
            </span>
            <h3
              style={{
                margin: 0,
                color: 'var(--cal-v21-ink, #181D27)',
                fontSize: 'clamp(0.95rem, 2.5vw, 1.25rem)',
                lineHeight: 1.25,
              }}
            >
              {title}
            </h3>
            <p
              style={{
                margin: 0,
                fontSize: '0.8125rem',
                color: 'var(--cal-v21-muted, #526378)',
                lineHeight: 1.35,
              }}
            >
              Privacy-enhanced <code>youtube-nocookie.com</code> playback activates after
              frame-by-frame owner redaction sign-off.
            </p>
          </div>
        )}
      </div>

      <p
        style={{
          marginTop: '0.875rem',
          marginBottom: '0.5rem',
          color: 'var(--cal-v21-ink, #181D27)',
          maxWidth: '65ch',
          fontSize: '0.9375rem',
          lineHeight: 1.5,
        }}
      >
        {subtitle}
      </p>

      <p
        style={{
          marginTop: 0,
          marginBottom: '0.75rem',
          fontSize: '0.875rem',
          color: 'var(--cal-v21-muted, #526378)',
        }}
      >
        <strong>Captions &amp; accessibility:</strong> {captionsNote}
      </p>

      <details
        style={{
          borderTop: '1px solid var(--cal-v21-divider, #CBD5E1)',
          paddingTop: '0.75rem',
        }}
      >
        <summary
          style={{
            cursor: 'pointer',
            fontWeight: 600,
            minHeight: '44px',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          Redacted walkthrough chapters &amp; transcript summary ({chapters.length} stages)
        </summary>
        <ol style={{ marginTop: '0.5rem', marginBottom: '0.5rem', paddingInlineStart: '1.25rem' }}>
          {chapters.map((chapter) => (
            <li key={`${chapter.timecode}-${chapter.title}`} style={{ marginBottom: '0.5rem' }}>
              <code className="cal-v21-num">{chapter.timecode}</code>{' '}
              <strong>{chapter.title}:</strong> {chapter.summary}
            </li>
          ))}
        </ol>
      </details>

      <p
        style={{
          marginTop: '0.75rem',
          marginBottom: 0,
          fontSize: '0.8125rem',
          color: 'var(--cal-v21-muted, #526378)',
        }}
      >
        <strong>Public/private boundary:</strong> {boundaryNote}
      </p>
    </section>
  );
}
