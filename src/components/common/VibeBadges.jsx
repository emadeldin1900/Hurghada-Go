import { getVibeMeta, getVibeLabel, sanitizeVibes } from '../../config/vibesConfig.js';

/**
 * Reusable Official 10-Vibe Badges Pill List
 * Used across Explore cards, Place Details, Hara AI Chat, and Admin tables.
 */
export default function VibeBadges({
    vibes = [],
    lang = 'ar',
    max = 3,
    size = 'xs',
    short = true,
    showOverflow = true,
    className = '',
}) {
    const clean = sanitizeVibes(vibes, 10);
    if (clean.length === 0) return null;

    const visible = clean.slice(0, max);
    const extra = clean.length - visible.length;

    const sizeClass =
        size === 'md'
            ? 'px-3 py-1 text-xs gap-1.5'
            : size === 'sm'
            ? 'px-2.5 py-0.5 text-[11px] gap-1'
            : 'px-2 py-0.5 text-[10px] gap-1';

    return (
        <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
            {visible.map((vibeId) => {
                const meta = getVibeMeta(vibeId);
                if (!meta) return null;
                return (
                    <span
                        key={vibeId}
                        className={`inline-flex items-center rounded-full border font-bold leading-tight ${sizeClass} ${meta.bgClass} ${meta.textClass} ${meta.borderClass}`}
                    >
                        <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: meta.hex }}
                        />
                        <span>{getVibeLabel(vibeId, lang, short)}</span>
                    </span>
                );
            })}
            {showOverflow && extra > 0 && (
                <span className={`inline-flex items-center rounded-full bg-slate-100 text-slate-600 border border-slate-200 font-bold ${sizeClass}`}>
                    +{extra}
                </span>
            )}
        </div>
    );
}
