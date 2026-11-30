import { useMemo } from 'react';

/* Bulatkan sudut irisan dan beri jarak agar tiap bagian grafik mudah dibedakan. */
const createAnnularSectorPath = (cx, cy, rIn, rOut, aStartDeg, aEndDeg, rc = 6.5, padDeg = 3.8) => {
  const totalAngle = aEndDeg - aStartDeg;
  if (totalAngle <= 0) return '';

  const actualPad = Math.min(padDeg, totalAngle * 0.3);
  const startDeg = aStartDeg + actualPad / 2.0;
  const endDeg = aEndDeg - actualPad / 2.0;
  const sweepDeg = endDeg - startDeg;

  if (sweepDeg <= 0.2) return '';

  const startRad = (startDeg * Math.PI) / 180;
  const endRad = (endDeg * Math.PI) / 180;
  const sweepRad = endRad - startRad;

  const maxRc = Math.min((rOut - rIn) / 2.0, (sweepRad * rIn) / 2.2);
  const effectiveRc = Math.max(0.5, Math.min(rc, maxRc));

  const sinAlphaOut = Math.min(0.99, effectiveRc / (rOut - effectiveRc));
  const alphaOut = Math.asin(sinAlphaOut);

  const sinAlphaIn = Math.min(0.99, effectiveRc / (rIn + effectiveRc));
  const alphaIn = Math.asin(sinAlphaIn);

  const dOut = Math.sqrt(Math.max(0, Math.pow(rOut - effectiveRc, 2) - Math.pow(effectiveRc, 2)));
  const dIn = Math.sqrt(Math.max(0, Math.pow(rIn + effectiveRc, 2) - Math.pow(effectiveRc, 2)));

  const p1x = cx + dOut * Math.cos(startRad);
  const p1y = cy + dOut * Math.sin(startRad);

  const arcStartAngle = startRad + alphaOut;
  const p2x = cx + rOut * Math.cos(arcStartAngle);
  const p2y = cy + rOut * Math.sin(arcStartAngle);

  const arcEndAngle = endRad - alphaOut;
  const p3x = cx + rOut * Math.cos(arcEndAngle);
  const p3y = cy + rOut * Math.sin(arcEndAngle);

  const p4x = cx + dOut * Math.cos(endRad);
  const p4y = cy + dOut * Math.sin(endRad);

  const p5x = cx + dIn * Math.cos(endRad);
  const p5y = cy + dIn * Math.sin(endRad);

  const arcInnerEndAngle = endRad - alphaIn;
  const p6x = cx + rIn * Math.cos(arcInnerEndAngle);
  const p6y = cy + rIn * Math.sin(arcInnerEndAngle);

  const arcInnerStartAngle = startRad + alphaIn;
  const p7x = cx + rIn * Math.cos(arcInnerStartAngle);
  const p7y = cy + rIn * Math.sin(arcInnerStartAngle);

  const p8x = cx + dIn * Math.cos(startRad);
  const p8y = cy + dIn * Math.sin(startRad);

  const largeOuterArc = (arcEndAngle - arcStartAngle) > Math.PI ? 1 : 0;
  const largeInnerArc = (arcInnerEndAngle - arcInnerStartAngle) > Math.PI ? 1 : 0;

  return `M ${p1x.toFixed(2)} ${p1y.toFixed(2)} ` +
         `A ${effectiveRc.toFixed(2)} ${effectiveRc.toFixed(2)} 0 0 1 ${p2x.toFixed(2)} ${p2y.toFixed(2)} ` +
         `A ${rOut.toFixed(2)} ${rOut.toFixed(2)} 0 ${largeOuterArc} 1 ${p3x.toFixed(2)} ${p3y.toFixed(2)} ` +
         `A ${effectiveRc.toFixed(2)} ${effectiveRc.toFixed(2)} 0 0 1 ${p4x.toFixed(2)} ${p4y.toFixed(2)} ` +
         `L ${p5x.toFixed(2)} ${p5y.toFixed(2)} ` +
         `A ${effectiveRc.toFixed(2)} ${effectiveRc.toFixed(2)} 0 0 1 ${p6x.toFixed(2)} ${p6y.toFixed(2)} ` +
         `A ${rIn.toFixed(2)} ${rIn.toFixed(2)} 0 ${largeInnerArc} 0 ${p7x.toFixed(2)} ${p7y.toFixed(2)} ` +
         `A ${effectiveRc.toFixed(2)} ${effectiveRc.toFixed(2)} 0 0 1 ${p8x.toFixed(2)} ${p8y.toFixed(2)} Z`;
};

export const DonutChart = ({
  data,
  totalLabel,
  centerValue,
  activeItem,
  onHoverItem,
  size = 240,
  innerRadius = 60,
  outerRadius = 100,
}) => {
  const total = useMemo(() => data.reduce((sum, d) => sum + d.count, 0), [data]);
  const center = size / 2;

  let accumulatedAngle = -90;

  const slices = data.map((item) => {
    const fraction = total > 0 ? item.count / total : 0;
    const angle = fraction * 360;
    const startAngle = accumulatedAngle;
    const endAngle = accumulatedAngle + angle;
    accumulatedAngle += angle;

    const isHovered = (item.sensorCode || item.condition) === activeItem;
    const effectiveOuter = isHovered ? outerRadius + 5 : outerRadius;
    const effectiveInner = isHovered ? innerRadius - 2 : innerRadius;

    const pathData = createAnnularSectorPath(
      center,
      center,
      effectiveInner,
      effectiveOuter,
      startAngle,
      endAngle,
      6.5,  
      3.8   
    );

    return {
      ...item,
      pathData,
      isHovered,
    };
  });

  return (
    <div className="relative flex aspect-square w-full min-w-0 select-none items-center justify-center" style={{ maxWidth: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="h-auto w-full overflow-visible">
        {total === 0 ? (
          <circle
            cx={center}
            cy={center}
            r={(innerRadius + outerRadius) / 2}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={outerRadius - innerRadius}
          />
        ) : (
          slices.map((slice, idx) => {
            const key = slice.sensorCode || slice.condition || idx;
            const isHovered = (slice.sensorCode || slice.condition) === activeItem;
            if (!slice.pathData) return null;

            return (
              <path
                key={key}
                d={slice.pathData}
                fill={slice.color}
                className="transition-all duration-200 cursor-pointer"
                style={{
                  filter: isHovered ? 'drop-shadow(0 4px 12px rgba(0,0,0,0.2))' : 'none',
                  opacity: activeItem && !isHovered ? 0.65 : 1,
                  transformOrigin: `${center}px ${center}px`,
                }}
                onMouseEnter={() => onHoverItem && onHoverItem(slice.sensorCode || slice.condition)}
                onMouseLeave={() => onHoverItem && onHoverItem(null)}
              />
            );
          })
        )}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
        <span className="text-xs font-black leading-none text-slate-800 dark:text-white tracking-tight lg:text-2xl">
          {centerValue !== undefined ? centerValue : total}
        </span>
        <span className="mt-0.5 max-w-[42%] text-[6px] font-medium leading-tight text-slate-400 dark:text-slate-500 uppercase lg:max-w-none lg:text-[11px] lg:tracking-wider">
          {totalLabel || 'Total'}
        </span>
      </div>
    </div>
  );
};

