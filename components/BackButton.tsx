import Link from "next/link";

export default function BackButton({ milestoneId }: { milestoneId: number }) {
  return (
    <Link
      href={`/#milestone-${milestoneId}`}
      className="inline-flex items-center text-blue-400 hover:text-blue-300 mb-6 font-medium"
    >
      ← Volver
    </Link>
  );
}
