import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import type { AuthResponse } from '@chat-demo/shared-types';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { getUser, clearSession } from '../../lib/auth-store';
import { disconnectSocket } from '../../lib/socket';
import { colors, spacing, typography } from '../../lib/theme';

type StoredUser = AuthResponse['user'];

export default function ProfileScreen() {
  const [user, setUser] = useState<StoredUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUser()
      .then(setUser)
      .finally(() => setLoading(false));
  }, []);

  const onLogout = async () => {
    disconnectSocket();
    await clearSession();
    router.replace('/(auth)/login');
  };

  if (loading) {
    return (
      <ScreenContainer>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.content}>
        <View style={styles.header}>
          <Avatar name={user?.name ?? '?'} size={88} />
          <Text style={styles.name}>{user?.name ?? '-'}</Text>
          <Text style={styles.email}>{user?.email ?? '-'}</Text>
        </View>

        <View style={styles.card}>
          <Field label="Nama" value={user?.name ?? '-'} />
          <View style={styles.divider} />
          <Field label="Email" value={user?.email ?? '-'} />
        </View>
      </View>

      <Button title="Keluar" variant="ghost" onPress={onLogout} />
    </ScreenContainer>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.fieldValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1, gap: spacing.xl },
  header: { alignItems: 'center', gap: spacing.sm, marginTop: spacing.lg },
  name: { ...typography.title, color: colors.text },
  email: { ...typography.body, color: colors.textMuted },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    overflow: 'hidden',
  },
  field: { paddingHorizontal: spacing.md, paddingVertical: spacing.md, gap: 2 },
  fieldLabel: { ...typography.caption, color: colors.textMuted, fontWeight: '600' },
  fieldValue: { ...typography.body, color: colors.text },
  divider: { height: 1, backgroundColor: colors.border },
});
