import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { CATEGORIES } from '../constants';

interface CategoryFilterProps {
  selected: string | null;
  onSelect: (id: string | null) => void;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({ selected, onSelect }) => {
  const theme = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      <TouchableOpacity
        style={[
          styles.pill,
          {
            backgroundColor: !selected ? theme.colors.primary : theme.colors.surface,
            borderColor: !selected ? theme.colors.primary : theme.colors.border,
          },
        ]}
        onPress={() => onSelect(null)}
      >
        <Text style={[styles.pillText, { color: !selected ? '#fff' : theme.colors.textMuted }]}>
          All
        </Text>
      </TouchableOpacity>

      {CATEGORIES.filter(c => !['salary', 'transfer'].includes(c.id)).map(cat => {
        const isSelected = selected === cat.id;
        return (
          <TouchableOpacity
            key={cat.id}
            style={[
              styles.pill,
              {
                backgroundColor: isSelected ? cat.color + '20' : theme.colors.surface,
                borderColor: isSelected ? cat.color : theme.colors.border,
              },
            ]}
            onPress={() => onSelect(isSelected ? null : cat.id)}
          >
            <Text style={styles.pillIcon}>{cat.icon}</Text>
            <Text
              style={[
                styles.pillText,
                { color: isSelected ? cat.color : theme.colors.textMuted },
              ]}
            >
              {cat.name.split('&')[0].trim()}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    gap: 4,
  },
  pillIcon: { fontSize: 14 },
  pillText: { fontSize: 12, fontWeight: '600' },
});
