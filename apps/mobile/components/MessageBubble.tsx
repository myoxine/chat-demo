import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../lib/theme';
import { clockTime } from '../lib/time';

type Props = {
  content: string;
  createdAt: string;
  mine: boolean;
  /** Optimistic message awaiting server ack. */
  pending?: boolean;
};

export function MessageBubble({ content, createdAt, mine, pending }: Props) {
  return (
    <View style={[styles.row, mine ? styles.rowMine : styles.rowTheirs]}>
      <View
        style={[
          styles.bubble,
          mine ? styles.bubbleMine : styles.bubbleTheirs,
          pending && styles.pending,
        ]}
      >
        <Text style={[styles.text, mine ? styles.textMine : styles.textTheirs]}>
          {content}
        </Text>
        <Text style={[styles.time, mine ? styles.timeMine : styles.timeTheirs]}>
          {pending ? 'mengirim…' : clockTime(createdAt)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginVertical: spacing.xs / 2 },
  rowMine: { justifyContent: 'flex-end' },
  rowTheirs: { justifyContent: 'flex-start' },
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
  },
  bubbleMine: {
    backgroundColor: colors.bubbleSent,
    borderBottomRightRadius: radius.sm,
  },
  bubbleTheirs: {
    backgroundColor: colors.bubbleReceived,
    borderBottomLeftRadius: radius.sm,
  },
  pending: { opacity: 0.7 },
  text: { ...typography.body },
  textMine: { color: colors.bubbleSentText },
  textTheirs: { color: colors.bubbleReceivedText },
  time: { ...typography.caption, marginTop: 2, alignSelf: 'flex-end' },
  timeMine: { color: 'rgba(255,255,255,0.75)' },
  timeTheirs: { color: colors.textMuted },
});
