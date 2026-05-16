import React from 'react';
import { Text as RNText, View } from 'react-native';
import { Body, Heading2, NumMono } from './Text';
import { cn } from '@/lib/utils';

/**
 * Lightweight brutalist Markdown renderer for Coach chat replies.
 *
 * Gemini emits markdown (bold, lists, headings, code) by default; previously
 * we rendered it as plain text via `<Body>{content}</Body>`, so the user
 * saw raw asterisks and hash marks. This component parses a small but
 * complete subset of CommonMark and styles each element with Anvil's
 * brutalist typography so replies read cleanly inside the chat surface.
 *
 * Intentional scope (small enough to ship without a dep):
 *   Block: # ## ### headings, paragraphs, - / * / numbered lists, > blockquote, fenced code (```)
 *   Inline: **bold**, *italic*, `code`
 *
 * Out of scope (rare in coach replies, deliberately not handled):
 *   tables, images, links (rendered as plain text), HTML, nested formatting
 */

export type MarkdownProps = {
  children: string;
  /** Optional className passthrough for the outer wrapper. */
  className?: string;
};

export function Markdown({ children, className }: MarkdownProps) {
  const blocks = React.useMemo(() => parseBlocks(children ?? ''), [children]);
  return (
    <View className={cn('gap-3', className)}>
      {blocks.map((b, i) => (
        <BlockRenderer key={i} block={b} />
      ))}
    </View>
  );
}

/**
 * Strip markdown syntax for plain-text previews (e.g. chat-list snippets).
 * Removes ** _ * ` # > marks and collapses fenced code blocks.
 */
export function stripMarkdown(text: string): string {
  return text
    .replace(/```[a-z]*\n?([\s\S]*?)```/gi, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/^[-*]\s+/gm, '')
    .replace(/^\d+\.\s+/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// ─── Block parsing ─────────────────────────────────────────────────────

type Block =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; level: 1 | 2 | 3; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'code'; text: string }
  | { type: 'quote'; text: string };

function parseBlocks(input: string): Block[] {
  const lines = input.replace(/\r\n?/g, '\n').split('\n');
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i]!;

    // Fenced code block — ```lang ... ```
    if (line.trimStart().startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i]!.trimStart().startsWith('```')) {
        codeLines.push(lines[i]!);
        i++;
      }
      blocks.push({ type: 'code', text: codeLines.join('\n') });
      i++; // skip closing ```
      continue;
    }

    // Heading — # / ## / ###
    const hMatch = /^(#{1,6})\s+(.+)$/.exec(line);
    if (hMatch) {
      const level = Math.min(3, hMatch[1]!.length) as 1 | 2 | 3;
      blocks.push({ type: 'heading', level, text: hMatch[2]!.trim() });
      i++;
      continue;
    }

    // Blockquote — collect consecutive `>` lines
    if (/^\s*>/.test(line)) {
      const quoteLines: string[] = [line.replace(/^\s*>\s?/, '')];
      i++;
      while (i < lines.length && /^\s*>/.test(lines[i]!)) {
        quoteLines.push(lines[i]!.replace(/^\s*>\s?/, ''));
        i++;
      }
      blocks.push({ type: 'quote', text: quoteLines.join('\n') });
      continue;
    }

    // List — `-` / `*` or `1.` style. Consecutive matching lines = one block.
    const listMatch = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(line);
    if (listMatch) {
      const ordered = /^\d+\./.test(listMatch[2]!);
      const items: string[] = [listMatch[3]!.trim()];
      i++;
      while (i < lines.length) {
        const m = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(lines[i]!);
        if (!m) break;
        // Mixing ordered/unordered closes the current list.
        const isOrdered = /^\d+\./.test(m[2]!);
        if (isOrdered !== ordered) break;
        items.push(m[3]!.trim());
        i++;
      }
      blocks.push({ type: 'list', ordered, items });
      continue;
    }

    // Blank line — paragraph separator
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Paragraph — accumulate until we hit a block boundary
    const paraLines: string[] = [line];
    i++;
    while (i < lines.length) {
      const next = lines[i]!;
      if (next.trim() === '') break;
      if (/^(#{1,6}\s|```|\s*>|(\s*)([-*]|\d+\.)\s)/.test(next)) break;
      paraLines.push(next);
      i++;
    }
    blocks.push({ type: 'paragraph', text: paraLines.join(' ').trim() });
  }

  return blocks;
}

// ─── Inline parsing ────────────────────────────────────────────────────

type InlineToken =
  | { type: 'plain'; text: string }
  | { type: 'bold'; text: string }
  | { type: 'italic'; text: string }
  | { type: 'code'; text: string };

function parseInline(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  // Order matters: bold (`**`) must come before italic (`*`) so we don't
  // split `**bold**` into `*` `bold` `*`. The regex alternation respects
  // longest-match within a single union though, so we keep the bold pattern
  // first explicitly.
  const re = /(\*\*[^*\n]+\*\*|__[^_\n]+__|`[^`\n]+`|\*[^*\n]+\*|_[^_\n]+_)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) {
      tokens.push({ type: 'plain', text: text.slice(last, m.index) });
    }
    const raw = m[0];
    if (raw.startsWith('**') || raw.startsWith('__')) {
      tokens.push({ type: 'bold', text: raw.slice(2, -2) });
    } else if (raw.startsWith('`')) {
      tokens.push({ type: 'code', text: raw.slice(1, -1) });
    } else {
      // single * or _ → italic
      tokens.push({ type: 'italic', text: raw.slice(1, -1) });
    }
    last = re.lastIndex;
  }
  if (last < text.length) {
    tokens.push({ type: 'plain', text: text.slice(last) });
  }
  return tokens;
}

function InlineRenderer({ text }: { text: string }) {
  const tokens = React.useMemo(() => parseInline(text), [text]);
  return (
    <>
      {tokens.map((t, i) => {
        if (t.type === 'plain') return <RNText key={i}>{t.text}</RNText>;
        if (t.type === 'bold')
          return (
            <RNText key={i} className="font-sans-bold">
              {t.text}
            </RNText>
          );
        if (t.type === 'italic')
          return (
            <RNText key={i} style={{ fontStyle: 'italic' }}>
              {t.text}
            </RNText>
          );
        if (t.type === 'code')
          return (
            <RNText key={i} className="font-mono-medium" style={{ fontVariant: ['tabular-nums'] }}>
              {t.text}
            </RNText>
          );
        return null;
      })}
    </>
  );
}

// ─── Block rendering ───────────────────────────────────────────────────

function BlockRenderer({ block }: { block: Block }) {
  if (block.type === 'heading') {
    return (
      <Heading2 className={block.level === 1 ? 'mt-1 text-heading-1' : 'mt-1'}>
        <InlineRenderer text={block.text} />
      </Heading2>
    );
  }

  if (block.type === 'paragraph') {
    return (
      <Body>
        <InlineRenderer text={block.text} />
      </Body>
    );
  }

  if (block.type === 'list') {
    return (
      <View className="gap-1">
        {block.items.map((item, i) => (
          <View key={i} className="flex-row">
            <Body className="w-6 text-muted-fg dark:text-d-muted-fg">
              {block.ordered ? `${i + 1}.` : '•'}
            </Body>
            <Body className="flex-1">
              <InlineRenderer text={item} />
            </Body>
          </View>
        ))}
      </View>
    );
  }

  if (block.type === 'code') {
    return (
      <View className="border-2 border-fg dark:border-d-fg bg-surface dark:bg-d-surface px-3 py-2">
        <NumMono className="text-num-mono">{block.text}</NumMono>
      </View>
    );
  }

  if (block.type === 'quote') {
    return (
      <View className="border-l-4 border-accent dark:border-d-accent pl-3 py-1">
        <Body className="text-muted-fg dark:text-d-muted-fg">
          <InlineRenderer text={block.text} />
        </Body>
      </View>
    );
  }

  return null;
}
