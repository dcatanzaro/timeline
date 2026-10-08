import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BackButton from "@/components/BackButton";
import MarkdownWithTweets from "@/components/MarkdownWithTweets";
import ImageGallery from "@/components/ImageGallery";
import TweetEmbed from "@/components/TweetEmbed";
import { calculateAge, formatDate } from "@/lib/dates";
import { getMilestones, getPost, getPostNavigation } from "@/lib/posts";
import { getSiteUrl, site } from "@/lib/site";

type PostPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getMilestones().flatMap((item) => item.slug ? [{ slug: item.slug }] : []);
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const { title, description, date } = post.milestone;
  const summary = description || `${title}: un hito en el recorrido de ${site.name}.`;
  const url = getSiteUrl();
  return {
    title,
    description: summary,
    alternates: url ? { canonical: new URL(`/posts/${slug}`, url).href } : undefined,
    openGraph: {
      title,
      description: summary,
      type: "article",
      locale: "es_AR",
      siteName: site.name,
      ...(url ? { url: new URL(`/posts/${slug}`, url).href, images: [new URL("/opengraph-image", url).href] } : {}),
      // The milestone date is the event date, not the publication date.
      tags: [formatDate(date)],
    },
    twitter: { card: "summary_large_image", title, description: summary },
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const { milestone, content, frontmatter } = post;
  const { previous, next } = getPostNavigation(slug);

  return (
    <main id="main-content" className="min-h-screen py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <BackButton milestoneId={milestone.id} />
        <article className="bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 sm:p-8 shadow-lg">
          <header className="mb-6">
            <div className="text-sm text-blue-400 font-semibold mb-4">
              <time dateTime={milestone.date}>{formatDate(milestone.date)}</time> • {calculateAge(milestone.date)} años
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold">{milestone.title}</h1>
          </header>
          {frontmatter.tweets.map((tweetId) => <TweetEmbed key={tweetId} tweetId={tweetId} />)}
          <MarkdownWithTweets content={content} title={milestone.title} />
          {frontmatter.gallery.length > 0 && <ImageGallery images={frontmatter.gallery} title={milestone.title} />}
        </article>
        {(previous || next) && (
          <nav aria-label="Otros hitos" className="mt-8 flex flex-col sm:flex-row justify-between gap-4">
            {previous?.slug && (
              <Link href={`/posts/${previous.slug}`} rel="prev" className="flex-1 bg-gray-800/80 rounded-xl p-6 shadow-lg hover:bg-gray-700/80 transition-colors text-left">
                <div className="text-blue-400 text-sm mb-1">← Anterior</div>
                <div className="text-white font-semibold">{previous.title}</div>
              </Link>
            )}
            {next?.slug && (
              <Link href={`/posts/${next.slug}`} rel="next" className="flex-1 bg-gray-800/80 rounded-xl p-6 shadow-lg hover:bg-gray-700/80 transition-colors text-right">
                <div className="text-blue-400 text-sm mb-1">Siguiente →</div>
                <div className="text-white font-semibold">{next.title}</div>
              </Link>
            )}
          </nav>
        )}
      </div>
    </main>
  );
}
