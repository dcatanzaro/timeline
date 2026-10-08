export interface Milestone {
  id: number;
  date: string;
  title: string;
  description: string;
  image?: string;
  slug?: string;
}

export interface PostFrontmatter {
  gallery: string[];
  tweets: string[];
}

export interface Post {
  milestone: Milestone;
  content: string;
  frontmatter: PostFrontmatter;
}

export interface ImageAsset {
  src: string;
  width: number;
  height: number;
}
