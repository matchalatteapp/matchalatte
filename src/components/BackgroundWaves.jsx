// Фоновые волны (DESIGN.md, раздел 9). Декоративный слой без данных:
// fixed — не двигается при прокрутке; -z-10 и pointer-events-none — под всем контентом и не мешает нажатиям.
// Цвета — только токены --wave-1…3, без обводок, теней и анимации.
// Высота фиксирована в пикселях, по ширине волна растягивается (preserveAspectRatio="none") и остаётся пологой.
export default function BackgroundWaves() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Сверху: светлая лаванда, под текстом можно */}
      <svg
        className="absolute top-0 left-0 h-[190px] w-full md:h-[240px]"
        viewBox="0 0 480 190"
        preserveAspectRatio="none"
      >
        <path
          d="M0 0H480V152C432 178 372 188 306 170C246 154 186 138 124 152C72 164 32 178 0 172Z"
          style={{ fill: 'var(--wave-1)' }}
        />
      </svg>

      {/* Снизу: насыщенная лаванда, только в зоне без текста (под вкладками и полосой над ними) */}
      <svg
        className="absolute bottom-0 left-0 h-[110px] w-full md:h-[140px]"
        viewBox="0 0 480 110"
        preserveAspectRatio="none"
      >
        <path
          d="M0 40C60 18 120 10 182 26C250 44 312 58 380 40C424 28 456 24 480 28V110H0Z"
          style={{ fill: 'var(--wave-2)' }}
        />
      </svg>
      <svg
        className="absolute bottom-0 left-0 h-[84px] w-full md:h-[104px]"
        viewBox="0 0 480 84"
        preserveAspectRatio="none"
      >
        <path
          d="M0 30C70 48 140 52 210 36C280 20 340 10 400 22C440 30 466 38 480 40V84H0Z"
          style={{ fill: 'var(--wave-3)' }}
        />
      </svg>
    </div>
  )
}
