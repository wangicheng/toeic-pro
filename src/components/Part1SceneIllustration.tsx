import type { Part1SceneId } from '../types/toeic';

interface Props {
  sceneId: Part1SceneId;
}

export function Part1SceneIllustration({ sceneId }: Props) {
  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 shadow-inner">
      <svg
        viewBox="0 0 480 260"
        className="block h-auto w-full"
        role="img"
        aria-label="TOEIC Part 1 模擬場景圖"
      >
        {sceneId === 'office-laptop' && (
          <g>
            <rect width="480" height="260" fill="#EFF6F5" />
            <rect x="30" y="20" width="130" height="95" rx="6" fill="#D8ECEA" stroke="#94A3B8" strokeWidth="2" />
            <line x1="95" y1="20" x2="95" y2="115" stroke="#94A3B8" strokeWidth="2" />
            <rect x="0" y="175" width="480" height="85" fill="#D6C5B3" />
            <rect x="0" y="170" width="480" height="10" fill="#BFA992" />
            {/* Woman sitting */}
            <circle cx="195" cy="82" r="24" fill="#334155" />
            <circle cx="198" cy="86" r="19" fill="#F3D2B3" />
            <path d="M175 84c4-20 35-22 40-2" fill="#334155" />
            <path d="M162 170c4-40 16-58 36-58s34 18 38 58z" fill="#0F766E" />
            {/* Arms typing */}
            <path d="M210 132l42 26" stroke="#0F766E" strokeWidth="14" strokeLinecap="round" />
            <circle cx="255" cy="160" r="6" fill="#F3D2B3" />
            {/* Open Laptop */}
            <polygon points="240,170 330,170 318,160 245,160" fill="#475569" />
            <polygon points="322,162 346,104 338,101 314,160" fill="#1E293B" />
            <polygon points="320,158 340,108 336,106 316,156" fill="#38BDF8" opacity="0.45" />
            {/* Coffee mug (untouched on desk) */}
            <rect x="372" y="142" width="26" height="28" rx="4" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
            <path d="M398 148c9 0 9 14 0 14" fill="none" stroke="#64748B" strokeWidth="2.5" />
            {/* Notebook */}
            <rect x="92" y="156" width="58" height="14" rx="2" fill="#F59E0B" />
            <rect x="96" y="159" width="50" height="3" fill="#FEF3C7" />
          </g>
        )}

        {sceneId === 'meeting-whiteboard' && (
          <g>
            <rect width="480" height="260" fill="#F4F4F0" />
            {/* Whiteboard */}
            <rect x="195" y="24" width="215" height="128" rx="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="4" />
            {/* Bar chart on board */}
            <line x1="225" y1="126" x2="380" y2="126" stroke="#64748B" strokeWidth="2" />
            <rect x="242" y="92" width="22" height="34" fill="#99F6E4" />
            <rect x="278" y="72" width="22" height="54" fill="#2DD4BF" />
            <rect x="314" y="54" width="22" height="72" fill="#0F766E" />
            <path d="M245 86 L289 65 L325 46 L362 42" fill="none" stroke="#D97706" strokeWidth="3" />
            {/* Presenter standing & pointing */}
            <circle cx="152" cy="70" r="18" fill="#F1C7A2" />
            <path d="M135 66c3-14 31-14 34 0z" fill="#1E293B" />
            <rect x="132" y="92" width="40" height="68" rx="10" fill="#1E3A5F" />
            <line x1="168" y1="108" x2="238" y2="76" stroke="#1E3A5F" strokeWidth="10" strokeLinecap="round" />
            <line x1="238" y1="76" x2="275" y2="68" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
            {/* Conference table & seated listeners */}
            <rect x="20" y="195" width="440" height="65" fill="#C9B7A2" />
            <circle cx="72" cy="158" r="15" fill="#334155" />
            <path d="M48 195c4-22 44-22 48 0z" fill="#475569" />
            <circle cx="385" cy="162" r="15" fill="#334155" />
            <path d="M360 195c4-22 46-22 50 0z" fill="#0D9488" />
          </g>
        )}

        {sceneId === 'cafe-counter' && (
          <g>
            <rect width="480" height="260" fill="#FAF4EC" />
            {/* Back shelf with neatly lined cups */}
            <rect x="40" y="36" width="210" height="8" fill="#A18267" />
            <rect x="58" y="18" width="16" height="18" rx="2" fill="#FFFFFF" stroke="#94A3B8" />
            <rect x="82" y="18" width="16" height="18" rx="2" fill="#FFFFFF" stroke="#94A3B8" />
            <rect x="106" y="18" width="16" height="18" rx="2" fill="#FFFFFF" stroke="#94A3B8" />
            <rect x="155" y="14" width="68" height="22" rx="4" fill="#334155" />
            {/* Barista */}
            <circle cx="148" cy="96" r="19" fill="#F1C7A2" />
            <path d="M126 170c4-34 40-34 44 0z" fill="#0F766E" />
            {/* Handing drink across counter */}
            <path d="M168 134 L224 134" stroke="#0F766E" strokeWidth="11" strokeLinecap="round" />
            <rect x="224" y="114" width="20" height="28" rx="3" fill="#D97706" />
            <rect x="221" y="110" width="26" height="6" rx="2" fill="#FFFFFF" />
            {/* Customer reaching to receive */}
            <circle cx="322" cy="94" r="19" fill="#E9BE98" />
            <path d="M298 174c4-38 44-38 48 0z" fill="#475569" />
            <path d="M302 134 L250 132" stroke="#475569" strokeWidth="11" strokeLinecap="round" />
            {/* Counter */}
            <rect x="0" y="164" width="480" height="96" fill="#8C6B4F" />
            <rect x="0" y="158" width="480" height="12" fill="#D6C5B3" />
          </g>
        )}

        {sceneId === 'warehouse-boxes' && (
          <g>
            <rect width="480" height="260" fill="#ECEFF1" />
            <polygon points="0,260 155,170 325,170 480,260" fill="#CBD5E1" />
            {/* Left metal shelving */}
            <rect x="25" y="25" width="128" height="185" fill="none" stroke="#475569" strokeWidth="5" />
            <line x1="25" y1="88" x2="153" y2="88" stroke="#475569" strokeWidth="4" />
            <line x1="25" y1="150" x2="153" y2="150" stroke="#475569" strokeWidth="4" />
            <rect x="35" y="42" width="48" height="44" fill="#D4A373" stroke="#9C6644" strokeWidth="2" />
            <rect x="90" y="48" width="54" height="38" fill="#E6CCB2" stroke="#9C6644" strokeWidth="2" />
            <rect x="35" y="102" width="56" height="46" fill="#DDB892" stroke="#9C6644" strokeWidth="2" />
            <rect x="98" y="108" width="46" height="40" fill="#D4A373" stroke="#9C6644" strokeWidth="2" />
            {/* Right metal shelving */}
            <rect x="327" y="25" width="128" height="185" fill="none" stroke="#475569" strokeWidth="5" />
            <line x1="327" y1="88" x2="455" y2="88" stroke="#475569" strokeWidth="4" />
            <line x1="327" y1="150" x2="455" y2="150" stroke="#475569" strokeWidth="4" />
            <rect x="338" y="44" width="52" height="42" fill="#DDB892" stroke="#9C6644" strokeWidth="2" />
            <rect x="396" y="42" width="48" height="44" fill="#D4A373" stroke="#9C6644" strokeWidth="2" />
            <rect x="340" y="104" width="102" height="44" fill="#E6CCB2" stroke="#9C6644" strokeWidth="2" />
            {/* Empty hand cart in aisle (NO people) */}
            <rect x="196" y="196" width="88" height="10" rx="3" fill="#0F766E" />
            <line x1="278" y1="145" x2="278" y2="198" stroke="#0F766E" strokeWidth="5" />
            <circle cx="208" cy="214" r="8" fill="#1E293B" />
            <circle cx="272" cy="214" r="8" fill="#1E293B" />
          </g>
        )}

        {sceneId === 'street-crosswalk' && (
          <g>
            <rect width="480" height="135" fill="#E0F2FE" />
            <rect x="20" y="28" width="85" height="107" fill="#CBD5E1" />
            <rect x="120" y="48" width="75" height="87" fill="#E2E8F0" />
            <rect x="355" y="22" width="105" height="113" fill="#CBD5E1" />
            {/* Road */}
            <rect x="0" y="135" width="480" height="125" fill="#475569" />
            {/* Crosswalk stripes */}
            <rect x="145" y="150" width="42" height="14" fill="#FFFFFF" />
            <rect x="140" y="176" width="50" height="16" fill="#FFFFFF" />
            <rect x="135" y="205" width="58" height="18" fill="#FFFFFF" />
            <rect x="215" y="150" width="42" height="14" fill="#FFFFFF" />
            <rect x="215" y="176" width="50" height="16" fill="#FFFFFF" />
            <rect x="215" y="205" width="58" height="18" fill="#FFFFFF" />
            {/* Stopped bus */}
            <rect x="310" y="92" width="142" height="74" rx="8" fill="#0F766E" />
            <rect x="322" y="104" width="42" height="28" rx="3" fill="#BAE6FD" />
            <rect x="372" y="104" width="68" height="28" rx="3" fill="#BAE6FD" />
            <circle cx="342" cy="168" r="12" fill="#1E293B" />
            <circle cx="424" cy="168" r="12" fill="#1E293B" />
            {/* Pedestrians crossing */}
            <circle cx="176" cy="132" r="11" fill="#F1C7A2" />
            <rect x="167" y="145" width="18" height="32" rx="5" fill="#D97706" />
            <line x1="172" y1="177" x2="165" y2="205" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
            <line x1="181" y1="177" x2="190" y2="205" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />

            <circle cx="236" cy="138" r="11" fill="#F1C7A2" />
            <rect x="227" y="151" width="18" height="32" rx="5" fill="#334155" />
            <line x1="232" y1="183" x2="224" y2="210" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
            <line x1="241" y1="183" x2="249" y2="210" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
          </g>
        )}

        {sceneId === 'library-bookshelf' && (
          <g>
            <rect width="480" height="260" fill="#F7F3EC" />
            {/* Tall Wooden Bookshelf */}
            <rect x="245" y="18" width="190" height="225" fill="#8C6239" />
            <rect x="255" y="30" width="170" height="44" fill="#6F4E2E" />
            <rect x="255" y="84" width="170" height="44" fill="#6F4E2E" />
            <rect x="255" y="138" width="170" height="44" fill="#6F4E2E" />
            <rect x="255" y="192" width="170" height="40" fill="#6F4E2E" />
            {/* Neat books */}
            {[262, 276, 290, 304, 330, 344, 358, 376, 392].map((x, idx) => (
              <rect
                key={x}
                x={x}
                y={36}
                width="11"
                height="38"
                fill={idx % 3 === 0 ? '#0F766E' : idx % 3 === 1 ? '#D97706' : '#3B82F6'}
              />
            ))}
            {[262, 278, 294, 310, 326, 342, 360, 378, 396].map((x, idx) => (
              <rect
                key={`r2-${x}`}
                x={x}
                y={90}
                width="12"
                height="38"
                fill={idx % 2 === 0 ? '#DC2626' : '#475569'}
              />
            ))}
            {/* Pulled book on top shelf */}
            <rect x="240" y="42" width="24" height="30" rx="2" fill="#F59E0B" />
            {/* Man standing & reaching up */}
            <circle cx="176" cy="86" r="18" fill="#F1C7A2" />
            <rect x="158" y="108" width="36" height="72" rx="10" fill="#334155" />
            <line x1="190" y1="118" x2="238" y2="58" stroke="#334155" strokeWidth="11" strokeLinecap="round" />
            <line x1="168" y1="180" x2="164" y2="240" stroke="#1E293B" strokeWidth="12" strokeLinecap="round" />
            <line x1="184" y1="180" x2="190" y2="240" stroke="#1E293B" strokeWidth="12" strokeLinecap="round" />
          </g>
        )}

        {sceneId === 'park-bench' && (
          <g>
            <rect width="480" height="120" fill="#E0F2FE" />
            {/* Pond water */}
            <rect x="0" y="110" width="480" height="65" fill="#7DD3FC" />
            <path d="M60 135 Q110 128 160 135 M290 148 Q350 142 410 148" stroke="#FFFFFF" strokeWidth="2.5" fill="none" opacity="0.7" />
            {/* Grass & path */}
            <rect x="0" y="170" width="480" height="90" fill="#86EFAC" />
            <rect x="0" y="195" width="480" height="45" fill="#E7E5E0" />
            {/* Trees */}
            <rect x="52" y="70" width="14" height="60" fill="#78350F" />
            <circle cx="59" cy="58" r="32" fill="#15803D" />
            <rect x="410" y="62" width="14" height="64" fill="#78350F" />
            <circle cx="417" cy="52" r="34" fill="#166534" />
            {/* Empty wooden bench facing the water */}
            <rect x="165" y="168" width="150" height="14" rx="3" fill="#92400E" />
            <rect x="165" y="186" width="150" height="14" rx="3" fill="#B45309" />
            <rect x="178" y="200" width="10" height="32" fill="#334155" />
            <rect x="292" y="200" width="10" height="32" fill="#334155" />
          </g>
        )}

        {sceneId === 'airport-gate' && (
          <g>
            <rect width="480" height="260" fill="#F1F5F9" />
            {/* Hanging Gate Sign */}
            <line x1="210" y1="0" x2="210" y2="28" stroke="#475569" strokeWidth="3" />
            <line x1="340" y1="0" x2="340" y2="28" stroke="#475569" strokeWidth="3" />
            <rect x="180" y="26" width="190" height="42" rx="6" fill="#0F172A" />
            <text x="275" y="53" textAnchor="middle" fill="#FDE047" fontSize="18" fontWeight="700">GATE B12</text>
            {/* Floor */}
            <rect x="0" y="188" width="480" height="72" fill="#E2E8F0" />
            {/* Boarding counter */}
            <rect x="355" y="138" width="95" height="65" rx="4" fill="#0F766E" />
            {/* Queue of travelers with rolling suitcases */}
            {[95, 175, 255].map((x, idx) => (
              <g key={x}>
                <circle cx={x} cy="116" r="14" fill="#F1C7A2" />
                <rect x={x - 13} y="132" width="26" height="48" rx="7" fill={idx === 1 ? '#0D9488' : '#334155'} />
                <line x1={x - 6} y1="180" x2={x - 8} y2="218" stroke="#1E293B" strokeWidth="7" strokeLinecap="round" />
                <line x1={x + 6} y1="180" x2={x + 8} y2="218" stroke="#1E293B" strokeWidth="7" strokeLinecap="round" />
                {/* Suitcase */}
                <rect x={x - 36} y="168" width="22" height="36" rx="4" fill={idx === 0 ? '#D97706' : '#475569'} />
                <line x1={x - 25} y1="150" x2={x - 25} y2="168" stroke="#64748B" strokeWidth="3" />
              </g>
            ))}
          </g>
        )}

        {sceneId === 'kitchen-chef' && (
          <g>
            <rect width="480" height="260" fill="#F8FAFC" />
            {/* Tile wall */}
            <line x1="0" y1="60" x2="480" y2="60" stroke="#E2E8F0" strokeWidth="2" />
            <line x1="0" y1="115" x2="480" y2="115" stroke="#E2E8F0" strokeWidth="2" />
            {/* Chef */}
            <path d="M180 42c0-18 52-18 52 0v18h-52z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <circle cx="206" cy="76" r="18" fill="#F1C7A2" />
            <path d="M168 170c4-46 72-46 76 0z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            {/* Stainless prep table */}
            <rect x="0" y="165" width="480" height="95" fill="#CBD5E1" />
            <rect x="0" y="160" width="480" height="10" fill="#94A3B8" />
            {/* Cutting board + vegetables + knife */}
            <rect x="145" y="154" width="128" height="16" rx="3" fill="#D4A373" />
            <circle cx="176" cy="152" r="8" fill="#16A34A" />
            <rect x="195" y="146" width="28" height="10" rx="4" fill="#EA580C" />
            <polygon points="212,132 256,144 252,150 212,144" fill="#64748B" />
            {/* Steaming pot */}
            <rect x="335" y="128" width="66" height="38" rx="4" fill="#475569" />
            <path d="M352 118 Q348 106 355 96 M375 118 Q371 106 378 96" stroke="#94A3B8" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        )}

        {sceneId === 'store-display' && (
          <g>
            <rect width="480" height="260" fill="#FAF7F2" />
            {/* Clothing rack */}
            <line x1="60" y1="62" x2="265" y2="62" stroke="#475569" strokeWidth="5" />
            <line x1="68" y1="62" x2="68" y2="215" stroke="#475569" strokeWidth="5" />
            <line x1="257" y1="62" x2="257" y2="215" stroke="#475569" strokeWidth="5" />
            {/* Hanging coats */}
            <rect x="86" y="76" width="38" height="90" rx="6" fill="#0F766E" />
            <rect x="134" y="76" width="38" height="90" rx="6" fill="#D97706" />
            <rect x="182" y="76" width="40" height="90" rx="6" fill="#334155" />
            {/* Price tag being inspected */}
            <rect x="225" y="114" width="16" height="22" rx="2" fill="#FFFFFF" stroke="#64748B" />
            {/* Shopper examining clothing */}
            <circle cx="322" cy="86" r="18" fill="#F1C7A2" />
            <path d="M294 185c4-50 52-50 56 0z" fill="#475569" />
            <line x1="302" y1="126" x2="240" y2="124" stroke="#475569" strokeWidth="11" strokeLinecap="round" />
            {/* Display shelf for shoes */}
            <rect x="70" y="212" width="340" height="12" fill="#D6C5B3" />
          </g>
        )}

        {sceneId === 'repair-ladder' && (
          <g>
            <rect width="480" height="260" fill="#EFF6FF" />
            {/* Building wall */}
            <rect x="0" y="0" width="290" height="215" fill="#E2E8F0" />
            <rect x="0" y="215" width="480" height="45" fill="#94A3B8" />
            {/* Wall light fixture */}
            <rect x="278" y="54" width="22" height="28" rx="4" fill="#334155" />
            <circle cx="292" cy="70" r="12" fill="#FDE047" opacity="0.8" />
            {/* Ladder standing against wall */}
            <line x1="286" y1="45" x2="342" y2="218" stroke="#B45309" strokeWidth="7" />
            <line x1="322" y1="45" x2="378" y2="218" stroke="#B45309" strokeWidth="7" />
            {[78, 108, 138, 168, 198].map((y, idx) => (
              <line
                key={y}
                x1={295 + idx * 10}
                y1={y}
                x2={331 + idx * 10}
                y2={y}
                stroke="#D97706"
                strokeWidth="5"
              />
            ))}
            {/* Technician with hard hat on ladder */}
            <path d="M320 62c4-14 28-14 32 0z" fill="#F59E0B" />
            <circle cx="336" cy="72" r="14" fill="#F1C7A2" />
            <rect x="322" y="88" width="28" height="48" rx="7" fill="#0F766E" />
            <line x1="324" y1="100" x2="294" y2="74" stroke="#0F766E" strokeWidth="9" strokeLinecap="round" />
            <line x1="330" y1="136" x2="326" y2="170" stroke="#1E293B" strokeWidth="9" strokeLinecap="round" />
            <line x1="344" y1="136" x2="348" y2="170" stroke="#1E293B" strokeWidth="9" strokeLinecap="round" />
          </g>
        )}

        {sceneId === 'conference-hall' && (
          <g>
            <rect width="480" height="260" fill="#F1F5F9" />
            {/* Projection screen */}
            <rect x="135" y="18" width="210" height="86" rx="4" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="4" />
            {/* Stage & podium */}
            <rect x="75" y="114" width="330" height="26" fill="#94A3B8" />
            <rect x="224" y="86" width="32" height="36" rx="3" fill="#475569" />
            {/* Neat rows of EMPTY chairs facing the stage */}
            {[164, 196, 228].map((y) => (
              <g key={y}>
                {[80, 128, 176, 264, 312, 360].map((x) => (
                  <g key={`${y}-${x}`}>
                    <rect x={x} y={y} width="34" height="20" rx="5" fill="#0F766E" />
                    <rect x={x + 4} y={y - 6} width="26" height="8" rx="3" fill="#14B8A6" />
                  </g>
                ))}
              </g>
            ))}
          </g>
        )}

        {sceneId === 'office-copier' && (
          <g>
            <rect width="480" height="260" fill="#F4F6F8" />
            <rect x="0" y="210" width="480" height="50" fill="#CBD5E1" />
            {/* Copier machine */}
            <rect x="235" y="96" width="145" height="122" rx="8" fill="#E2E8F0" stroke="#64748B" strokeWidth="3" />
            <rect x="245" y="138" width="125" height="24" rx="3" fill="#FFFFFF" stroke="#94A3B8" />
            <rect x="245" y="172" width="125" height="32" rx="3" fill="#FFFFFF" stroke="#94A3B8" />
            {/* Open copier lid */}
            <polygon points="240,96 365,96 340,60 235,74" fill="#94A3B8" />
            <rect x="258" y="91" width="52" height="5" fill="#FFFFFF" />
            {/* Man standing beside copier holding papers */}
            <circle cx="176" cy="76" r="18" fill="#F1C7A2" />
            <rect x="156" y="98" width="40" height="72" rx="10" fill="#1E3A5F" />
            <line x1="194" y1="112" x2="245" y2="96" stroke="#1E3A5F" strokeWidth="10" strokeLinecap="round" />
            <rect x="195" y="122" width="24" height="18" rx="2" fill="#FFFFFF" stroke="#94A3B8" />
            <line x1="168" y1="170" x2="164" y2="232" stroke="#334155" strokeWidth="12" strokeLinecap="round" />
            <line x1="184" y1="170" x2="190" y2="232" stroke="#334155" strokeWidth="12" strokeLinecap="round" />
          </g>
        )}

        {sceneId === 'harbor-boats' && (
          <g>
            <rect width="480" height="105" fill="#DBEAFE" />
            <rect x="0" y="105" width="480" height="155" fill="#60A5FA" />
            {/* Wooden pier */}
            <rect x="0" y="165" width="260" height="24" fill="#92400E" />
            <rect x="35" y="189" width="14" height="55" fill="#78350F" />
            <rect x="145" y="189" width="14" height="55" fill="#78350F" />
            <rect x="235" y="189" width="14" height="55" fill="#78350F" />
            {/* Moored sailboats (empty, tied to dock) */}
            <polygon points="95,158 175,158 162,174 106,174" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
            <line x1="135" y1="78" x2="135" y2="158" stroke="#475569" strokeWidth="3" />
            <polygon points="135,84 170,145 135,145" fill="#F8FAFC" opacity="0.9" />
            <polygon points="285,152 390,152 374,174 298,174" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
            <line x1="335" y1="68" x2="335" y2="152" stroke="#475569" strokeWidth="3" />
            <polygon points="335,74 378,142 335,142" fill="#FEF3C7" opacity="0.95" />
            {/* Rope tied to dock post */}
            <path d="M242 170 Q268 182 292 162" fill="none" stroke="#FEF08A" strokeWidth="3" />
          </g>
        )}

        {sceneId === 'outdoor-patio' && (
          <g>
            <rect width="480" height="135" fill="#E0F2FE" />
            <rect x="0" y="135" width="480" height="125" fill="#D6D3D1" />
            {/* Building awning */}
            <polygon points="0,30 480,30 450,86 30,86" fill="#0F766E" />
            {/* Umbrellas & patio tables (unoccupied) */}
            {[135, 340].map((cx) => (
              <g key={cx}>
                <path d={`M${cx - 65} 125 Q${cx} 75 ${cx + 65} 125 Z`} fill="#F59E0B" />
                <line x1={cx} y1="125" x2={cx} y2="225" stroke="#475569" strokeWidth="4" />
                <ellipse cx={cx} cy="186" rx="52" ry="12" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
                {/* Empty chairs */}
                <rect x={cx - 72} y="180" width="24" height="36" rx="4" fill="#334155" />
                <rect x={cx + 48} y="180" width="24" height="36" rx="4" fill="#334155" />
              </g>
            ))}
          </g>
        )}

        {sceneId === 'construction-site' && (
          <g>
            <rect width="480" height="165" fill="#E2E8F0" />
            <rect x="0" y="165" width="480" height="95" fill="#A8A29E" />
            {/* Steel frame */}
            <rect x="30" y="30" width="165" height="140" fill="none" stroke="#64748B" strokeWidth="5" />
            <line x1="30" y1="95" x2="195" y2="95" stroke="#64748B" strokeWidth="4" />
            <line x1="112" y1="30" x2="112" y2="170" stroke="#64748B" strokeWidth="4" />
            {/* Traffic cones */}
            {[240, 285].map((x) => (
              <polygon key={x} points={`${x},210 ${x + 12},175 ${x + 24},210`} fill="#EA580C" />
            ))}
            {/* Two workers with hard hats looking at blueprint */}
            <path d="M326 88c4-14 26-14 30 0z" fill="#FACC15" />
            <circle cx="341" cy="98" r="14" fill="#F1C7A2" />
            <rect x="327" y="114" width="28" height="54" rx="6" fill="#F97316" />
            <path d="M398 88c4-14 26-14 30 0z" fill="#FACC15" />
            <circle cx="413" cy="98" r="14" fill="#E9BE98" />
            <rect x="399" y="114" width="28" height="54" rx="6" fill="#0F766E" />
            {/* Shared blueprint held between them */}
            <rect x="352" y="128" width="52" height="30" rx="2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
          </g>
        )}

        {sceneId === 'train-platform' && (
          <g>
            <rect width="480" height="165" fill="#F1F5F9" />
            <rect x="0" y="165" width="480" height="95" fill="#94A3B8" />
            <rect x="0" y="165" width="480" height="8" fill="#FACC15" />
            {/* Train stopped at platform */}
            <rect x="20" y="76" width="245" height="90" rx="10" fill="#1E293B" />
            <rect x="40" y="92" width="52" height="34" rx="4" fill="#7DD3FC" />
            <rect x="106" y="92" width="52" height="34" rx="4" fill="#7DD3FC" />
            <rect x="174" y="88" width="42" height="76" rx="3" fill="#CBD5E1" />
            {/* Commuters waiting on platform */}
            {[315, 380].map((x, idx) => (
              <g key={x}>
                <circle cx={x} cy="112" r="14" fill="#F1C7A2" />
                <rect x={x - 14} y="128" width="28" height="52" rx="7" fill={idx === 0 ? '#0F766E' : '#475569'} />
                <rect x={x + 12} y="156" width="16" height="24" rx="3" fill="#78350F" />
              </g>
            ))}
          </g>
        )}

        {sceneId === 'garden-plants' && (
          <g>
            <rect width="480" height="260" fill="#ECFDF5" />
            <rect x="0" y="175" width="480" height="85" fill="#BBF7D0" />
            {/* Wooden display table with potted plants */}
            <rect x="60" y="150" width="220" height="14" rx="3" fill="#92400E" />
            <rect x="78" y="164" width="10" height="54" fill="#78350F" />
            <rect x="252" y="164" width="10" height="54" fill="#78350F" />
            {[95, 155, 215].map((x) => (
              <g key={x}>
                <polygon points={`${x - 16},150 ${x + 16},150 ${x + 12},126 ${x - 12},126`} fill="#C2410C" />
                <circle cx={x} cy="114" r="16" fill="#15803D" />
              </g>
            ))}
            {/* Woman holding a watering can */}
            <circle cx="348" cy="86" r="17" fill="#F1C7A2" />
            <path d="M326 178c4-48 40-48 44 0z" fill="#0F766E" />
            <line x1="330" y1="126" x2="288" y2="122" stroke="#0F766E" strokeWidth="10" strokeLinecap="round" />
            <rect x="266" y="112" width="28" height="20" rx="4" fill="#3B82F6" />
            <line x1="266" y1="122" x2="244" y2="108" stroke="#3B82F6" strokeWidth="5" />
          </g>
        )}

        {sceneId === 'hotel-lobby' && (
          <g>
            <rect width="480" height="260" fill="#FAF6F0" />
            <rect x="0" y="185" width="480" height="75" fill="#E7E0D6" />
            {/* Reception desk */}
            <rect x="145" y="132" width="235" height="68" rx="6" fill="#78350F" />
            <rect x="140" y="126" width="245" height="10" rx="3" fill="#D6C5B3" />
            {/* Clock on wall */}
            <circle cx="262" cy="58" r="20" fill="#FFFFFF" stroke="#64748B" strokeWidth="3" />
            <line x1="262" y1="58" x2="262" y2="46" stroke="#1E293B" strokeWidth="2.5" />
            <line x1="262" y1="58" x2="272" y2="62" stroke="#1E293B" strokeWidth="2.5" />
            {/* Clerk behind desk */}
            <circle cx="262" cy="96" r="15" fill="#F1C7A2" />
            <path d="M242 126c3-16 37-16 40 0z" fill="#1E293B" />
            {/* Guest with luggage at desk */}
            <circle cx="105" cy="98" r="16" fill="#E9BE98" />
            <rect x="90" y="116" width="30" height="64" rx="8" fill="#0F766E" />
            <rect x="52" y="158" width="26" height="44" rx="4" fill="#334155" />
          </g>
        )}

        {sceneId === 'art-gallery' && (
          <g>
            <rect width="480" height="260" fill="#F8FAFC" />
            <rect x="0" y="200" width="480" height="60" fill="#E2E8F0" />
            {/* Framed paintings on wall */}
            {[70, 210, 345].map((x, idx) => (
              <g key={x}>
                <rect x={x} y="38" width="84" height="72" fill="#FFFFFF" stroke="#334155" strokeWidth="5" />
                <rect
                  x={x + 10}
                  y="48"
                  width="64"
                  height="52"
                  fill={idx === 0 ? '#0F766E' : idx === 1 ? '#D97706' : '#3B82F6'}
                  opacity="0.75"
                />
              </g>
            ))}
            {/* Visitor standing with hands behind back looking at center painting */}
            <circle cx="252" cy="128" r="15" fill="#1E293B" />
            <rect x="235" y="146" width="34" height="58" rx="9" fill="#475569" />
            <line x1="244" y1="204" x2="242" y2="242" stroke="#1E293B" strokeWidth="10" strokeLinecap="round" />
            <line x1="260" y1="204" x2="262" y2="242" stroke="#1E293B" strokeWidth="10" strokeLinecap="round" />
          </g>
        )}

        {sceneId === 'bakery-display' && (
          <g>
            <rect width="480" height="260" fill="#FFFBEB" />
            {/* Glass pastry display case */}
            <rect x="55" y="110" width="370" height="118" rx="6" fill="#E0F2FE" fillOpacity="0.45" stroke="#64748B" strokeWidth="3" />
            <line x1="55" y1="156" x2="425" y2="156" stroke="#94A3B8" strokeWidth="3" />
            <line x1="55" y1="196" x2="425" y2="196" stroke="#94A3B8" strokeWidth="3" />
            {/* Trays of pastries */}
            {[95, 165, 235, 305, 375].map((x) => (
              <g key={x}>
                <ellipse cx={x} cy="144" rx="22" ry="10" fill="#D97706" />
                <ellipse cx={x} cy="184" rx="20" ry="10" fill="#B45309" />
              </g>
            ))}
            {/* Price cards */}
            {[115, 255, 355].map((x) => (
              <rect key={`t-${x}`} x={x} y="128" width="16" height="12" rx="2" fill="#FFFFFF" stroke="#475569" />
            ))}
          </g>
        )}

        {sceneId === 'parking-garage' && (
          <g>
            <rect width="480" height="260" fill="#CBD5E1" />
            <rect x="0" y="175" width="480" height="85" fill="#64748B" />
            {/* Parking lines */}
            <line x1="160" y1="175" x2="120" y2="260" stroke="#FFFFFF" strokeWidth="4" />
            <line x1="320" y1="175" x2="360" y2="260" stroke="#FFFFFF" strokeWidth="4" />
            {/* Parked cars in a row (no driver) */}
            {[45, 190, 335].map((x, idx) => (
              <g key={x}>
                <rect x={x} y="142" width="102" height="40" rx="8" fill={idx === 0 ? '#0F766E' : idx === 1 ? '#1E293B' : '#B45309'} />
                <rect x={x + 18} y="122" width="66" height="24" rx="6" fill="#BAE6FD" />
                <circle cx={x + 22} cy="184" r="11" fill="#0F172A" />
                <circle cx={x + 80} cy="184" r="11" fill="#0F172A" />
              </g>
            ))}
          </g>
        )}

        {sceneId === 'laboratory-desk' && (
          <g>
            <rect width="480" height="260" fill="#F0FDFA" />
            <rect x="0" y="172" width="480" height="88" fill="#CBD5E1" />
            {/* Scientist wearing coat looking into microscope */}
            <circle cx="176" cy="84" r="17" fill="#F1C7A2" />
            <path d="M144 172c5-44 60-44 64 0z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
            {/* Microscope */}
            <rect x="236" y="158" width="44" height="12" rx="3" fill="#334155" />
            <path d="M258 158 L258 112 L240 96" fill="none" stroke="#1E293B" strokeWidth="8" strokeLinecap="round" />
            {/* Glass beakers on bench */}
            <rect x="325" y="134" width="26" height="36" rx="3" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
            <rect x="366" y="142" width="24" height="28" rx="3" fill="#99F6E4" stroke="#0F766E" strokeWidth="2" />
          </g>
        )}

        {sceneId === 'stage-musicians' && (
          <g>
            <rect width="480" height="260" fill="#1E293B" />
            <rect x="0" y="185" width="480" height="75" fill="#78350F" />
            {/* Spotlights */}
            <polygon points="140,0 80,185 210,185" fill="#FDE047" opacity="0.12" />
            <polygon points="340,0 270,185 400,185" fill="#FDE047" opacity="0.12" />
            {/* Musicians seated with music stands */}
            {[155, 310].map((x) => (
              <g key={x}>
                <circle cx={x} cy="116" r="14" fill="#F1C7A2" />
                <rect x={x - 14} y="132" width="28" height="46" rx="7" fill="#0F172A" />
                {/* Music stand */}
                <line x1={x + 36} y1="138" x2={x + 36} y2="196" stroke="#CBD5E1" strokeWidth="3" />
                <polygon points={`${x + 22},126 ${x + 50},134 ${x + 48},148 ${x + 20},140`} fill="#FFFFFF" />
              </g>
            ))}
          </g>
        )}
      </svg>
      <div className="absolute right-2.5 top-2.5 rounded-full bg-stone-900/70 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
        Part 1 情境圖
      </div>
    </div>
  );
}
