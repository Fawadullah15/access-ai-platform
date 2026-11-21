import React from 'react';

/**
 * HeroBg — A rich vector illustration of the Islamabad landscape at sunset,
 * featuring the Margalla hills, the glowing Faisal Mosque with its four iconic minarets,
 * twilight sky transitioning from dark indigo to fiery sunset amber, and scattered city lights.
 */
export const HeroBg: React.FC = () => {
  return (
    <div className="hero-bg-canvas" aria-hidden="true">
      <svg
        viewBox="0 0 1440 700"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        className="hero-svg"
      >
        <defs>
          {/* Main Twilight Sky Gradient */}
          <linearGradient id="skyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#080C1E" />
            <stop offset="35%" stopColor="#0F172A" />
            <stop offset="65%" stopColor="#1E1B4B" />
            <stop offset="85%" stopColor="#31103F" />
            <stop offset="100%" stopColor="#1A0B2E" />
          </linearGradient>

          {/* Sunset Horizon Glow on the Right */}
          <radialGradient id="sunsetGlow" cx="85%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.85" />
            <stop offset="25%" stopColor="#EA580C" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#9333EA" stopOpacity="0.3" />
            <stop offset="75%" stopColor="#312E81" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#0B0F19" stopOpacity="0" />
          </radialGradient>

          {/* Deep Violet Center Cloud Glow */}
          <radialGradient id="violetGlow" cx="45%" cy="30%" r="40%">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.25" />
            <stop offset="50%" stopColor="#7C3AED" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#0B0F19" stopOpacity="0" />
          </radialGradient>

          {/* Mountain Silhouettes Gradients */}
          <linearGradient id="mountainsBack" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#312E81" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0.95" />
          </linearGradient>

          <linearGradient id="mountainsMid" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#1E1B4B" />
            <stop offset="100%" stopColor="#090D1A" />
          </linearGradient>

          <linearGradient id="mountainsFront" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#111827" />
            <stop offset="100%" stopColor="#030712" />
          </linearGradient>

          {/* Faisal Mosque Glow */}
          <radialGradient id="mosqueWarmth" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.9" />
            <stop offset="30%" stopColor="#F59E0B" stopOpacity="0.6" />
            <stop offset="60%" stopColor="#D97706" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#B45309" stopOpacity="0" />
          </radialGradient>

          {/* Mosque Roof Facet Lighting */}
          <linearGradient id="roofLit" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#FDE68A" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#D97706" stopOpacity="0.7" />
          </linearGradient>

          <linearGradient id="roofShadow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#78350F" stopOpacity="0.9" />
          </linearGradient>

          {/* Soft Blur Filters */}
          <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          <filter id="cloudBlur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="15" />
          </filter>
        </defs>

        {/* 1. Sky Base */}
        <rect width="1440" height="700" fill="url(#skyGrad)" />
        <rect width="1440" height="700" fill="url(#sunsetGlow)" />
        <rect width="1440" height="700" fill="url(#violetGlow)" />

        {/* 2. Sunset Clouds */}
        <g opacity="0.65" filter="url(#cloudBlur)">
          <ellipse cx="1200" cy="180" rx="260" ry="45" fill="#F97316" />
          <ellipse cx="1100" cy="220" rx="300" ry="40" fill="#EA580C" />
          <ellipse cx="980" cy="150" rx="180" ry="30" fill="#FB923C" />
          <ellipse cx="750" cy="190" rx="220" ry="35" fill="#8B5CF6" />
          <ellipse cx="550" cy="140" rx="240" ry="40" fill="#4C1D95" />
          <ellipse cx="300" cy="160" rx="200" ry="30" fill="#312E81" />
        </g>

        {/* Delicate Golden Cloud Filaments */}
        <path
          d="M850 170 C950 160 1100 185 1250 165 C1320 155 1380 160 1440 150"
          stroke="#FDE68A"
          strokeWidth="3"
          strokeOpacity="0.4"
          strokeLinecap="round"
          filter="url(#softGlow)"
        />
        <path
          d="M920 200 C1040 190 1180 215 1320 195 C1380 185 1410 190 1440 180"
          stroke="#F59E0B"
          strokeWidth="4"
          strokeOpacity="0.5"
          strokeLinecap="round"
        />

        {/* 3. Margalla Hills (Layer 1 - Distant) */}
        <path
          d="M0 380 Q160 330 350 360 T750 320 T1100 290 Q1260 260 1440 280 L1440 700 L0 700 Z"
          fill="url(#mountainsBack)"
        />

        {/* 4. Margalla Hills (Layer 2 - Mid Range) */}
        <path
          d="M0 420 Q220 370 480 400 T950 340 Q1120 310 1280 330 Q1380 345 1440 335 L1440 700 L0 700 Z"
          fill="url(#mountainsMid)"
        />

        {/* 5. Margalla Foothills & Valley Base (Layer 3 - Front Range) */}
        <path
          d="M0 460 Q180 420 380 445 T820 405 Q980 385 1160 410 Q1300 425 1440 400 L1440 700 L0 700 Z"
          fill="url(#mountainsFront)"
        />

        {/* 6. Islamabad Valley Twilight City Lights (Scattered Dots on Left & Mid Ground) */}
        <g opacity="0.75">
          {/* Subtle valley glow */}
          <ellipse cx="380" cy="460" rx="260" ry="30" fill="#FBBF24" opacity="0.12" filter="url(#softGlow)" />
          <ellipse cx="680" cy="440" rx="180" ry="25" fill="#F59E0B" opacity="0.08" filter="url(#softGlow)" />

          {/* Twinkling points */}
          <circle cx="80" cy="460" r="1.5" fill="#FDE68A" />
          <circle cx="120" cy="468" r="1.2" fill="#FBBF24" />
          <circle cx="160" cy="455" r="1.8" fill="#FFF" />
          <circle cx="210" cy="470" r="1.2" fill="#FDE68A" />
          <circle cx="240" cy="462" r="1.5" fill="#60A5FA" />
          <circle cx="280" cy="475" r="2.0" fill="#FDE68A" />
          <circle cx="310" cy="465" r="1.4" fill="#FBBF24" />
          <circle cx="360" cy="458" r="1.8" fill="#FFF" />
          <circle cx="400" cy="472" r="1.2" fill="#FDE68A" />
          <circle cx="440" cy="460" r="1.5" fill="#60A5FA" />
          <circle cx="490" cy="468" r="1.8" fill="#FBBF24" />
          <circle cx="530" cy="455" r="1.4" fill="#FFF" />
          <circle cx="580" cy="465" r="1.2" fill="#FDE68A" />
          <circle cx="630" cy="450" r="1.6" fill="#FBBF24" />
          <circle cx="670" cy="462" r="1.4" fill="#FFF" />
          <circle cx="720" cy="448" r="1.2" fill="#FDE68A" />
          <circle cx="760" cy="458" r="1.6" fill="#60A5FA" />
          <circle cx="810" cy="442" r="1.5" fill="#FBBF24" />
          <circle cx="850" cy="452" r="1.2" fill="#FFF" />
        </g>

        {/* 7. Faisal Mosque Complex (Right Side - x: 1140..1360, y: 300..490) */}
        <g id="faisalMosque">
          {/* Mosque Radiant Ambient Glow */}
          <ellipse
            cx="1260"
            cy="410"
            rx="160"
            ry="100"
            fill="url(#mosqueWarmth)"
            opacity="0.8"
            filter="url(#softGlow)"
          />

          {/* Elevated Podium / Marble Courtyard Base */}
          <polygon
            points="1140,465 1380,465 1350,478 1165,478"
            fill="#FDE68A"
            opacity="0.9"
          />
          <polygon
            points="1130,478 1390,478 1375,492 1145,492"
            fill="#D97706"
            opacity="0.85"
          />
          <rect x="1140" y="474" width="240" height="2" fill="#FFF" opacity="0.7" />

          {/* Mosque Main Architectural Tent Hall (Distinctive 8-sided tent facets) */}
          {/* Back Wall/Shadow */}
          <polygon points="1200,465 1260,360 1320,465" fill="#92400E" />

          {/* Main Triangular Center Ridge (Glowing lit marble) */}
          <polygon
            points="1260,345 1205,465 1260,455"
            fill="url(#roofLit)"
          />
          <polygon
            points="1260,345 1315,465 1260,455"
            fill="url(#roofShadow)"
          />

          {/* Wing Triangular Facets */}
          <polygon
            points="1260,345 1205,465 1170,440"
            fill="url(#roofShadow)"
            opacity="0.9"
          />
          <polygon
            points="1260,345 1315,465 1350,440"
            fill="url(#roofLit)"
            opacity="0.9"
          />

          {/* Central Golden Crescent Spire */}
          <line x1="1260" y1="345" x2="1260" y2="330" stroke="#FEF08A" strokeWidth="2.5" />
          <circle cx="1260" cy="328" r="3" fill="#FEF08A" filter="url(#softGlow)" />

          {/* Arched Portico Glows & Inner Lights */}
          <g fill="#FEF08A" opacity="0.95">
            <ellipse cx="1245" cy="455" rx="6" ry="10" />
            <ellipse cx="1260" cy="454" rx="7" ry="12" />
            <ellipse cx="1275" cy="455" rx="6" ry="10" />
            <ellipse cx="1225" cy="458" rx="5" ry="7" />
            <ellipse cx="1295" cy="458" rx="5" ry="7" />
          </g>

          {/* 4 Turkish-Style Needle Minarets (Thin, elegant, sharply pointed with balconies) */}
          {/* Minaret 1: Far Left (x: 1140, height: y 240..465) */}
          <g>
            {/* Shaft */}
            <polygon points="1138,465 1142,465 1141,250 1139,250" fill="#FEF08A" />
            {/* Balconies */}
            <rect x="1136" y="320" width="8" height="3" rx="1" fill="#FEF08A" />
            <rect x="1137" y="380" width="6" height="3" rx="1" fill="#FEF08A" />
            {/* Needle Spire */}
            <polygon points="1138,250 1142,250 1140,215" fill="#FEF08A" />
            <circle cx="1140" cy="214" r="1.5" fill="#FFF" filter="url(#softGlow)" />
          </g>

          {/* Minaret 2: Front Left (x: 1185, height: y 225..465) */}
          <g>
            <polygon points="1183,465 1187,465 1186,238 1184,238" fill="#FFFBEB" />
            <rect x="1181" y="305" width="8" height="3.5" rx="1" fill="#FEF08A" />
            <rect x="1182" y="370" width="7" height="3.5" rx="1" fill="#FEF08A" />
            <polygon points="1183,238 1187,238 1185,200" fill="#FEF08A" />
            <circle cx="1185" cy="198" r="2" fill="#FFF" filter="url(#softGlow)" />
          </g>

          {/* Minaret 3: Front Right (x: 1335, height: y 225..465) */}
          <g>
            <polygon points="1333,465 1337,465 1336,238 1334,238" fill="#FFFBEB" />
            <rect x="1331" y="305" width="8" height="3.5" rx="1" fill="#FEF08A" />
            <rect x="1332" y="370" width="7" height="3.5" rx="1" fill="#FEF08A" />
            <polygon points="1333,238 1337,238 1335,200" fill="#FEF08A" />
            <circle cx="1335" cy="198" r="2" fill="#FFF" filter="url(#softGlow)" />
          </g>

          {/* Minaret 4: Far Right (x: 1380, height: y 240..465) */}
          <g>
            <polygon points="1378,465 1382,465 1381,250 1379,250" fill="#FEF08A" />
            <rect x="1376" y="320" width="8" height="3" rx="1" fill="#FEF08A" />
            <rect x="1377" y="380" width="6" height="3" rx="1" fill="#FEF08A" />
            <polygon points="1378,250 1382,250 1380,215" fill="#FEF08A" />
            <circle cx="1380" cy="214" r="1.5" fill="#FFF" filter="url(#softGlow)" />
          </g>
        </g>

        {/* 8. Foreground Framing Foliage (Rich dark silhouettes on corners) */}
        {/* Top-Right Hanging Leaves & Tree Silhouette */}
        <g fill="#060914" opacity="0.9">
          <path d="M1320 0 C1350 40 1380 60 1440 70 L1440 0 Z" />
          <path d="M1240 0 C1280 60 1340 100 1440 120 L1440 0 Z" />
          <circle cx="1280" cy="40" r="30" />
          <circle cx="1340" cy="65" r="35" />
          <circle cx="1400" cy="85" r="40" />
          <circle cx="1310" cy="70" r="22" />
          <circle cx="1370" cy="95" r="25" />
        </g>

        {/* Left Side Tree & Ridge Contour */}
        <g fill="#04060E" opacity="0.95">
          <path d="M0 320 Q60 300 100 340 T160 410 Q180 470 200 520 L0 520 Z" />
          <circle cx="70" cy="330" r="28" />
          <circle cx="110" cy="360" r="32" />
          <circle cx="140" cy="410" r="35" />
          <circle cx="165" cy="460" r="30" />
        </g>
      </svg>

      {/* Atmospheric Overlays for crisp text contrast */}
      <div className="hero-dark-overlay" />
    </div>
  );
};
