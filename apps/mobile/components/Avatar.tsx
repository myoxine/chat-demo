import { StyleSheet, Text, View } from 'react-native';
import { avatarColor, colors, initials } from '../lib/theme';

type Props = {
  name: string;
  size?: number;
};

export function Avatar({ name, size = 44 }: Props) {
  return (
    <View
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: avatarColor(name),
        },
      ]}
    >
      <Text style={[styles.text, { fontSize: size * 0.4 }]}>
        {initials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
  text: { color: colors.primaryText, fontWeight: '700' },
});
