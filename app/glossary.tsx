import React, { useMemo, useState } from 'react';
import { View, Pressable } from 'react-native';
import { Screen } from '@/components/layout/Screen';
import {
  Badge,
  BodySm,
  Caption,
  Card,
  CloseButton,
  Display,
  Input,
  Label,
  Rule,
} from '@/components/ui';
import { haptic } from '@/lib/haptics';
import {
  GLOSSARY,
  GLOSSARY_CATEGORY_LABELS,
  searchGlossary,
  type GlossaryCategory,
  type GlossaryTerm,
} from '@/data/glossary';

/**
 * Anvil's in-app dictionary. The onboarding glossary was a 10-term primer;
 * this is the full set the lifter can browse and search whenever a term in
 * the app — or the Coach — gets in the way of training.
 *
 * Design choices:
 *   - Searchbar matches term + aliases + definition (substring, case-
 *     insensitive). Same algorithm as `searchGlossary` so /onboarding can
 *     reuse it later if needed.
 *   - Category chips filter without committing to a tab model — easy to
 *     widen later when we ship coach actions per category.
 *   - Terms are flat cards (Brutalist Performance), grouped only when
 *     unfiltered so the section headings don't fragment search results.
 */

const CATEGORY_ORDER: GlossaryCategory[] = [
  'basics',
  'strength',
  'hypertrophy',
  'programming',
  'cardio',
  'mobility',
  'anvil',
];

export default function GlossaryScreen() {
  const [query, setQuery] = useState('');
  const [activeCat, setActiveCat] = useState<GlossaryCategory | 'all'>('all');

  const results = useMemo(() => {
    const base = query.trim().length > 0 ? searchGlossary(query) : GLOSSARY.slice();
    if (activeCat === 'all') return base;
    return base.filter((t) => t.category === activeCat);
  }, [query, activeCat]);

  const grouped = useMemo(() => {
    // When the user is filtering (search OR category), render flat — the
    // section headings would just create empty gaps.
    if (query.trim().length > 0 || activeCat !== 'all') {
      return null;
    }
    const map = new Map<GlossaryCategory, GlossaryTerm[]>();
    for (const cat of CATEGORY_ORDER) map.set(cat, []);
    for (const t of results) {
      map.get(t.category)?.push(t);
    }
    return CATEGORY_ORDER.map((cat) => ({ cat, terms: map.get(cat) ?? [] })).filter(
      (g) => g.terms.length > 0,
    );
  }, [query, activeCat, results]);

  return (
    <Screen>
      <Rule weight="thick" />
      <View className="px-5 py-3 flex-row items-center justify-between">
        <Caption>Reference</Caption>
        <CloseButton label="Close dictionary" />
      </View>
      <Rule />

      <View className="px-5 pt-6 pb-4">
        <Display>Words.</Display>
        <BodySm className="mt-2">
          {`${GLOSSARY.length} lifting, programming, and Anvil-specific terms. Search by name, acronym, or alias.`}
        </BodySm>
      </View>

      <Rule weight="thick" />

      <View className="px-5 py-4">
        <Input
          value={query}
          onChangeText={setQuery}
          placeholder="Search a term, acronym, or alias…"
          accessibilityLabel="Search dictionary"
          autoCorrect={false}
          autoCapitalize="none"
        />
      </View>

      {/* Category filter chips — `all` first so the unfiltered state is
          one tap away when the user lands on a search result. */}
      <View className="px-5 pb-4">
        <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
          {(['all', ...CATEGORY_ORDER] as Array<GlossaryCategory | 'all'>).map((cat) => {
            const selected = activeCat === cat;
            const label = cat === 'all' ? 'All' : GLOSSARY_CATEGORY_LABELS[cat];
            return (
              <Pressable
                key={cat}
                onPress={() => {
                  haptic.selection();
                  setActiveCat(cat);
                }}
                android_ripple={null}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`${label} filter`}
                hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
              >
                <Badge variant={selected ? 'accent' : 'default'}>{label}</Badge>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Rule weight="thick" />

      {results.length === 0 ? (
        <View className="px-5 py-12">
          <Label className="mb-2">Nothing matches.</Label>
          <BodySm className="text-muted-fg dark:text-d-muted-fg">
            Try a shorter query. Acronyms work (RPE, MEV, EMOM). If a term is missing, the Coach can usually explain it.
          </BodySm>
        </View>
      ) : grouped ? (
        // Unfiltered: render grouped by category.
        grouped.map((g) => (
          <View key={g.cat}>
            <View className="px-5 pt-6 pb-3">
              <Caption className="text-accent dark:text-d-accent">
                {GLOSSARY_CATEGORY_LABELS[g.cat].toUpperCase()}
              </Caption>
            </View>
            <View className="px-5 pb-2 gap-3">
              {g.terms.map((t) => (
                <TermCard key={t.term} term={t} />
              ))}
            </View>
            <Rule />
          </View>
        ))
      ) : (
        // Filtered: render flat.
        <View className="px-5 py-5 gap-3">
          {results.map((t) => (
            <TermCard key={t.term} term={t} />
          ))}
        </View>
      )}
    </Screen>
  );
}

function TermCard({ term }: { term: GlossaryTerm }) {
  return (
    <Card variant="default" className="p-3">
      <View className="flex-row items-baseline justify-between mb-1">
        <Label>{term.term}</Label>
        <Caption className="text-muted-fg dark:text-d-muted-fg">
          {GLOSSARY_CATEGORY_LABELS[term.category]}
        </Caption>
      </View>
      <BodySm>{term.definition}</BodySm>
      {term.aliases && term.aliases.length > 0 && (
        <View className="mt-2 flex-row flex-wrap gap-1.5">
          {term.aliases.map((a) => (
            <Badge key={a}>{a}</Badge>
          ))}
        </View>
      )}
    </Card>
  );
}
