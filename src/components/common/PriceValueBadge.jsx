import { TrendingDown, CheckCircle2, Crown } from 'lucide-react';

/**
 * Displays Model 3 (Ridge + GBDT Fair Price Estimator) price valuation & Value Score.
 */
export default function PriceValueBadge({
    evaluation,
    lang = 'ar',
    compact = false,
    showExpected = false,
    className = '',
}) {
    if (!evaluation) return null;

    const { priceLabel, valueScore, expectedPrice } = evaluation;

    const config = {
        great_value: {
            Icon: TrendingDown,
            labelAr: 'قيمة ممتازة',
            labelEn: 'Great Value',
            style: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            dot: 'bg-emerald-500',
        },
        fair_price: {
            Icon: CheckCircle2,
            labelAr: 'سعر عادل',
            labelEn: 'Fair Price',
            style: 'bg-sky-50 text-sky-700 border-sky-200',
            dot: 'bg-sky-500',
        },
        premium: {
            Icon: Crown,
            labelAr: 'فئة فاخرة',
            labelEn: 'Premium Tier',
            style: 'bg-amber-50 text-amber-800 border-amber-200',
            dot: 'bg-amber-500',
        },
    }[priceLabel] || {
        Icon: CheckCircle2,
        labelAr: 'سعر عادل',
        labelEn: 'Fair Price',
        style: 'bg-slate-50 text-slate-700 border-slate-200',
        dot: 'bg-slate-400',
    };

    const { Icon } = config;
    const text = lang === 'ar' ? config.labelAr : config.labelEn;

    if (showExpected) {
        return (
            <div className={`inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold ${config.style} ${className}`}>
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{text}</span>
                <span className="opacity-40">•</span>
                <span>
                    {lang === 'ar' ? `القيمة: ${valueScore}/100` : `Value: ${valueScore}/100`}
                </span>
                {expectedPrice > 0 && (
                    <>
                        <span className="opacity-40">•</span>
                        <span className="font-semibold opacity-90">
                            {lang === 'ar'
                                ? `السعر العادل المتوقع ~${expectedPrice.toLocaleString()} ج.م`
                                : `ML Fair Est. ~${expectedPrice.toLocaleString()} EGP`}
                        </span>
                    </>
                )}
            </div>
        );
    }

    return (
        <span
            title={
                expectedPrice > 0
                    ? lang === 'ar'
                        ? `تقييم الذكاء الاصطناعي: ${valueScore}/100 | السعر العادل المتوقع ~${expectedPrice.toLocaleString()} ج.م`
                        : `AI Value Score: ${valueScore}/100 | ML Fair Est. ~${expectedPrice.toLocaleString()} EGP`
                    : text
            }
            className={`inline-flex items-center gap-1 rounded-full border font-bold leading-tight ${
                compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
            } ${config.style} ${className}`}
        >
            <Icon className={compact ? 'w-2.5 h-2.5 shrink-0' : 'w-3 h-3 shrink-0'} />
            <span>{text}</span>
            {!compact && <span className="opacity-75">({valueScore})</span>}
        </span>
    );
}
