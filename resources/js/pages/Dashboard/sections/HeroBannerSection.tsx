import React, { useState } from 'react';

export function HeroBannerSection() {
  const [selectedSlide, setSelectedSlide] = useState(0);

  return (
    <section className="relative w-full bg-white rounded-2xl p-1.5 shadow-xs border border-blue-200/80 overflow-hidden flex flex-col justify-center shrink-0">
      <div className="relative w-full h-[135px] sm:h-[165px] md:h-[195px] lg:h-[215px] xl:h-[230px] rounded-xl overflow-hidden bg-gradient-to-r from-blue-900 via-blue-800 to-sky-700">
        <img
          src="/mockup/banners/hero-banner.png"
          alt="SAPA Samsat: Sahabat Pelayanan dan Aduan Samsat Jawa Timur"
          className="w-full h-full object-cover object-center select-none"
          loading="eager"
        />
      </div>

      {/* Floating Capsule Dots di Bagian Bawah Tengah */}
      <div className="absolute bottom-2.5 sm:bottom-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-white/95 backdrop-blur-md border border-blue-200/90 shadow-xs flex items-center gap-1.5 z-10">
        {[0, 1, 2, 3].map((dot) => (
          <button
            key={dot}
            type="button"
            onClick={() => setSelectedSlide(dot)}
            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
              selectedSlide === dot ? 'w-5 sm:w-6 bg-[#0074CC]' : 'w-1.5 sm:w-2 bg-blue-200 hover:bg-blue-300'
            }`}
            aria-label={`Slide ${dot + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
