import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { UserPublic } from '@chat-demo/shared-types';
import { Avatar } from './Avatar';
import { colors, radius, spacing, typography } from '../lib/theme';

type Props = {
  user: UserPublic;
  onPress: () => void;
};

export function UserListItem({ user, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Avatar name={user.name} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {user.name}
        </Text>
        <Text style={styles.email} numberOfLines={1}>
          {user.email}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
  },
  pressed: { backgroundColor: colors.surface },
  info: { flex: 1, gap: 2 },
  name: { ...typography.body, fontWeight: '600', color: colors.text },
  email: { ...typography.caption, color: colors.textMuted },
});
