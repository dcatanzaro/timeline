import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import TweetEmbed from "./TweetEmbed";
import ImageGallery from "./ImageGallery";
import Image from "next/image";
import { getImageAsset } from "@/lib/images";
import { omitTitle, parseContent } from "@/lib/markdown";

interface MarkdownWithTweetsProps {
  content: string;
  title: string;
}

export default function MarkdownWithTweets({ content, title }: MarkdownWithTweetsProps) {
  const parts = parseContent(omitTitle(content, title));

  return (
    <>
      {parts.map((part, index) => {
        if (part.type === "tweet") {
          return <TweetEmbed key={index} tweetId={part.id} />;
        }

        if (part.type === "gallery") {
          return <ImageGallery key={index} images={part.images} title={title} />;
        }

        return (
          <ReactMarkdown
            key={index}
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ children }) => (
                <h1 className="text-4xl font-bold text-white mb-6">
                  {children}
                </h1>
              ),
              h2: ({ children }) => (
                <h2 className="text-2xl font-bold text-white mt-8 mb-4 pb-2 border-b border-gray-700">
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 className="text-xl font-semibold text-gray-200 mt-6 mb-3">
                  {children}
                </h3>
              ),
              p: ({ children }) => (
                <p className="text-gray-300 leading-relaxed mb-4">
                  {children}
                </p>
              ),
              ul: ({ children }) => (
                <ul className="list-disc list-inside space-y-2 mb-4 text-gray-300">
                  {children}
                </ul>
              ),
              li: ({ children }) => (
                <li className="leading-relaxed">{children}</li>
              ),
              strong: ({ children }) => (
                <strong className="font-semibold text-blue-400">
                  {children}
                </strong>
              ),
              code: ({ children }) => (
                <code className="bg-purple-900/50 text-purple-300 px-2 py-1 rounded text-sm font-mono">
                  {children}
                </code>
              ),
              img: ({ src, alt }) => {
                if (typeof src !== "string" || !src.startsWith("/images_opt/")) return null;
                return <Image {...getImageAsset(src.slice("/images_opt/".length))} alt={alt || title} sizes="(min-width: 768px) 704px, calc(100vw - 80px)" className="h-auto w-full rounded-lg" />;
              },
              a: ({ href, children }) => (
                <a href={href} className="text-blue-400 underline underline-offset-4 hover:text-blue-300">{children}</a>
              ),
              hr: () => <hr className="my-8 border-t border-gray-700" />,
            }}
          >
            {part.content}
          </ReactMarkdown>
        );
      })}
    </>
  );
}
