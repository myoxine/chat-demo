import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import type { Message } from '@chat-demo/shared-types';
import { MessageBubble } from '../../../components/MessageBubble';
import { ChatInput } from '../../../components/ChatInput';
import { fetchHistory, extractMessage } from '../../../lib/api';
import { getUser } from '../../../lib/auth-store';
import { useChatSocket } from '../../../lib/socket';
import { colors, spacing, typography } from '../../../lib/theme';

type ChatMessage = Message & { pending?: boolean; tempId?: string };

export default function ChatScreen() {
  const { userId, name } = useLocalSearchParams<{
    userId: string;
    name?: string;
  }>();
  const navigation = useNavigation();
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const [myId, setMyId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Incoming realtime messages from the other party.
  const handleReceive = useCallback(
    (msg: Message) => {
      if (msg.senderId === userId || msg.receiverId === userId) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
      }
    },
    [userId],
  );

  const { connected, sendMessage } = useChatSocket(handleReceive);

  useEffect(() => {
    navigation.setOptions({ title: name ?? 'Chat' });
  }, [navigation, name]);

  useEffect(() => {
    let active = true;
    (async () => {
      const user = await getUser();
      if (active) setMyId(user?.id ?? null);
      try {
        const history = await fetchHistory(userId);
        if (active) setMessages(history.messages);
      } catch (e) {
        if (active) setError(extractMessage(e));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [userId]);

  const scrollToEnd = useCallback(() => {
    requestAnimationFrame(() =>
      listRef.current?.scrollToEnd({ animated: true }),
    );
  }, []);

  const onSend = useCallback(
    async (content: string) => {
      const tempId = `temp-${messages.length}-${content.length}-${Date.now()}`;
      const optimistic: ChatMessage = {
        id: tempId,
        tempId,
        content,
        senderId: myId ?? 'me',
        receiverId: userId,
        createdAt: new Date().toISOString(),
        pending: true,
      };
      setMessages((prev) => [...prev, optimistic]);
      scrollToEnd();

      try {
        const saved = await sendMessage({ receiverId: userId, content });
        setMessages((prev) =>
          prev.map((m) => (m.tempId === tempId ? saved : m)),
        );
      } catch (e) {
        // Mark the optimistic bubble as failed by removing it and surfacing error.
        setMessages((prev) => prev.filter((m) => m.tempId !== tempId));
        setError(extractMessage(e));
      }
    },
    [messages.length, myId, userId, sendMessage, scrollToEnd],
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {!connected && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>Menyambungkan ulang…</Text>
        </View>
      )}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <MessageBubble
            content={item.content}
            createdAt={item.createdAt}
            mine={item.senderId === myId}
            pending={item.pending}
          />
        )}
        onContentSizeChange={scrollToEnd}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Belum ada pesan. Sapa dia! 👋</Text>
          </View>
        }
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
      <ChatInput onSend={onSend} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  list: { padding: spacing.md, flexGrow: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: spacing.xl },
  emptyText: { ...typography.body, color: colors.textMuted },
  banner: {
    backgroundColor: colors.surface,
    paddingVertical: spacing.xs,
    alignItems: 'center',
  },
  bannerText: { ...typography.caption, color: colors.textMuted },
  error: {
    ...typography.caption,
    color: colors.danger,
    textAlign: 'center',
    paddingVertical: spacing.xs,
  },
});
