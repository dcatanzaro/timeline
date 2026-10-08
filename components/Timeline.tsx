import { Milestone } from "@/types";
import Image from "next/image";
import Link from "next/link";
import { calculateAge, formatDate } from "@/lib/dates";
import { getImageAsset } from "@/lib/images";

interface TimelineProps {
  milestones: Milestone[];
}

export default function Timeline({ milestones }: TimelineProps) {
  return (
    <div className="relative">
      <div className="absolute left-4 md:left-1/2 h-full w-0.5 bg-slate-700 transform -translate-x-1/2" />

      {milestones.map((milestone, index) => (
        <div
          key={milestone.id}
          id={`milestone-${milestone.id}`}
          className={`relative flex items-center justify-between mb-12 md:mb-16 ${
            index % 2 === 0 ? "md:flex-row-reverse" : ""
          }`}
        >
          <div
            className={`flex-1 ${
              index % 2 === 0 ? "md:text-right" : "md:text-left"
            } md:px-8 pl-12`}
          >
            <div className="bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="text-sm text-blue-400 font-semibold mb-2">
                <time dateTime={milestone.date}>{formatDate(milestone.date)}</time> • {calculateAge(milestone.date)}{" "}
                años
              </div>
              <h2 className="text-xl font-bold text-white mb-3">
                {milestone.slug ? (
                  <Link href={`/posts/${milestone.slug}`}>{milestone.title}</Link>
                ) : milestone.title}
              </h2>
              {milestone.description && (
              <p className="text-gray-300 leading-relaxed [word-break:break-word]">
                {milestone.description}
              </p>
              )}
              {milestone.slug && (
                <Link
                  href={`/posts/${milestone.slug}`}
                  aria-label={`Leer más: ${milestone.title}`}
                  className="inline-block mt-4 text-blue-400 hover:text-blue-300 font-medium transition-colors"
                >
                  Leer más →
                </Link>
              )}
              {milestone.image && (
                <div className="mt-4 rounded-lg overflow-hidden">
                  <Image
                    {...getImageAsset(milestone.image)}
                    alt={milestone.title}
                    sizes="(min-width: 1024px) 448px, (min-width: 768px) calc(50vw - 80px), calc(100vw - 128px)"
                    className="w-full h-auto object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="absolute left-4 md:left-1/2 w-4 h-4 bg-blue-400 rounded-full border-4 border-gray-900 shadow-lg transform -translate-x-1/2 z-10" />

          <div className="hidden md:block flex-1 md:px-8" />
        </div>
      ))}
    </div>
  );
}
