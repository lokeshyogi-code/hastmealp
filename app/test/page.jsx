"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import { Navigation } from "swiper/modules";

export default function TestimonialSlider() {
  return (
    <div className="max-w-3xl mx-auto py-10">
      <h2 className="text-center text-2xl font-bold mb-6">What Our Users Say</h2>

      <Swiper
        modules={[Navigation]}
        navigation
        spaceBetween={20}
        slidesPerView={1}
        loop
      >
        <SwiperSlide>
          <div className="p-6 shadow-lg rounded-xl bg-white flex flex-col items-center text-center">
            <img
              src="https://randomuser.me/api/portraits/women/45.jpg"
              alt="User"
              className="w-16 h-16 rounded-full mb-4"
            />
            <p className="text-gray-700 mb-3">
              HRTailor AI transformed how we manage HR documents. What took
              hours now takes minutes.
            </p>
            <h4 className="font-semibold">Maria L.</h4>
            <p className="text-sm text-gray-500">HR Manager, USA</p>
          </div>
        </SwiperSlide>

        <SwiperSlide>
          <div className="p-6 shadow-lg rounded-xl bg-white flex flex-col items-center text-center">
            <img
              src="https://randomuser.me/api/portraits/men/32.jpg"
              alt="User"
              className="w-16 h-16 rounded-full mb-4"
            />
            <p className="text-gray-700 mb-3">
              This tool is a lifesaver! Saved us so much time managing tasks.
            </p>
            <h4 className="font-semibold">John D.</h4>
            <p className="text-sm text-gray-500">Project Manager, UK</p>
          </div>
        </SwiperSlide>
      </Swiper>
    </div>
  );
}
