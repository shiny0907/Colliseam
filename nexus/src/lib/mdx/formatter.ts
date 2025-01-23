import { remark } from 'remark';
import type { Processor } from 'unified';
import remarkMdx from 'remark-mdx';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkPrism from 'remark-prism';
import type { Root } from 'mdast';

export interface MDXFormatterOptions {
  codeHighlight?: boolean;
  mathSupport?: boolean;
  gfmSupport?: boolean;
}

export async function formatToMDX(content: string, options: MDXFormatterOptions = {}): Promise<string> {
  const {
    codeHighlight = true,
    mathSupport = true,
    gfmSupport = true,
  } = options;

  let processor = remark()
    .use(remarkMdx) as unknown as Processor<Root, Root, Root, Root, string>;

  if (gfmSupport) {
    processor = processor.use(remarkGfm);
  }

  if (mathSupport) {
    processor = processor.use(remarkMath);
  }

  if (codeHighlight) {
    processor = processor.use(remarkPrism as any);
  }

  const result = await processor.process(content);
  return result.toString();
}

export function wrapWithMDXComponents(content: string): string {
  return `
import { CodeBlock } from '@/components/mdx/CodeBlock';
import { MathBlock } from '@/components/mdx/MathBlock';
import { Alert } from '@/components/mdx/Alert';

<MDXContent>
${content}
</MDXContent>
`;
}
