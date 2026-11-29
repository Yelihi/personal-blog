import { getImage } from 'astro:assets';
import type { InferEntrySchema } from 'astro:content';
import type { Article } from '@/components/react/interface';

/**
 * 래스터 커버를 webp 또는 avif로 변환하고 SVG 커버는 원본 포맷을 유지합니다.
 * (제네릭을 사용하지 않는 이유는 현 프로젝트에서 article 형식이 고정되어있기 때문입니다.)
 * @param articles - 변환할 article 배열
 * @param format - 변환할 포맷 (webp 또는 avif)
 * @returns 변환된 article 배열
 */
export const transferImagesFormat = async (
  articles: Article[],
  format: 'webp' | 'avif' = 'webp'
) => {
  return await Promise.all(
    articles.map(async (article) => {
      if (article.data.coverImage) {
        const image = await getImage({
          src: article.data.coverImage,
          format: article.data.coverImage.format === 'svg' ? 'svg' : format,
        });
        return {
          ...article,
          data: {
            ...article.data,
            unsplashCover: undefined,
            coverImage: {
              src: image.src,
              width: image.rawOptions.width,
              height: image.rawOptions.height,
              format: image.rawOptions.format,
            },
          } as InferEntrySchema<'articles'>,
        };
      }
      if (article.data.unsplashCover) {
        const { src, width, height } = article.data.unsplashCover;
        // Unsplash API photos must retain their CDN hotlink and attribution.
        return {
          ...article,
          data: {
            ...article.data,
            coverImage: { src, width, height, format: 'jpg' as const },
          },
        };
      }
      return article;
    })
  );
};
