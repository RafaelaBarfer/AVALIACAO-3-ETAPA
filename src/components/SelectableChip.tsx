import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export const SelectableChip: React.FC<Props> = ({ label, selected, onPress }) => {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      style={[
        styles.chip,
        selected ? styles.chipSelected : styles.chipDefault,
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.text,
          selected ? styles.textSelected : styles.textDefault,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999, // Formato pílula da sua imagem
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1.5,
  },
  chipDefault: {
    backgroundColor: COLORS.chipDefaultBg,
    borderColor: COLORS.chipDefaultBorder,
  },
  chipSelected: {
    backgroundColor: COLORS.chipActiveBg,
    borderColor: COLORS.chipActiveBorder,
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
  },
  textDefault: {
    color: COLORS.chipDefaultText,
  },
  textSelected: {
    color: COLORS.chipActiveText,
  },
});