import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useNavigation } from 'expo-router';
import type { AuthResponse, UserPublic } from '@chat-demo/shared-types';
import { ScreenContainer } from '../../components/ScreenContainer';
import { UserListItem } from '../../components/UserListItem';
import { Avatar } from '../../components/Avatar';
import { fetchUsers, extractMessage } from '../../lib/api';
import { getUser } from '../../lib/auth-store';
import { colors, spacing, typography } from '../../lib/theme';

export default function UsersScreen() {
  const navigation = useNavigation();
  const [users, setUsers] = useState<UserPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [me, setMe] = useState<AuthResponse['user'] | null>(null);

  useEffect(() => {
    getUser().then(setMe);
  }, []);

  const load = useCallback(async () => {
    setError(null);
    try {
      setUsers(await fetchUsers());
    } catch (e) {
      setError(extractMessage(e));
    }
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  useEffect(() => {
    navigation.setOptions({
      headerRight: () =>
        me ? (
          <Pressable
            onPress={() => router.push('/(app)/profile')}
            hitSlop={8}
            style={styles.headerBtn}
          >
            <Avatar name={me.name} size={32} />
          </Pressable>
        ) : null,
    });
  }, [navigation, me]);

  // Never show the current user in their own contact list (backend already
  // excludes self; this is a client-side safety net).
  const visibleUsers = me ? users.filter((u) => u.id !== me.id) : users;

  const openChat = (user: UserPublic) => {
    router.push({
      pathname: '/(app)/chat/[userId]',
      params: { userId: user.id, name: user.name },
    });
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
    <ScreenContainer padded={false}>
      <FlatList
        data={visibleUsers}
        keyExtractor={(u) => u.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <UserListItem user={item} onPress={() => openChat(item)} />
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.center}>
            {error ? (
              <Text style={styles.error}>{error}</Text>
            ) : (
              <>
                <Text style={styles.emptyTitle}>Belum ada pengguna lain</Text>
                <Text style={styles.emptyText}>
                  Ajak teman mendaftar, lalu tarik ke bawah untuk menyegarkan.
                </Text>
              </>
            )}
          </View>
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.sm, flexGrow: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.xs,
  },
  emptyTitle: { ...typography.heading, color: colors.text },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
  error: { ...typography.body, color: colors.danger, textAlign: 'center' },
  headerBtn: { paddingLeft: spacing.sm },
});
