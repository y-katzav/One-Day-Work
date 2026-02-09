import React, { useState, useEffect, useRef } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { COLORS, SPACING, RADIUS } from '../../constants/theme';
import { chatAPI } from '../../api/profiles';
import { useAuthStore } from '../../store/authStore';

export default function ChatScreen({ route }: { route: any }) {
  const { shiftMatchId, otherName } = route.params;
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const userId = useAuthStore((s) => s.user?.id);
  const flatListRef = useRef<FlatList>(null);

  const fetchMessages = async () => {
    try {
      const { data } = await chatAPI.getMessages(shiftMatchId);
      setMessages(Array.isArray(data) ? data : []);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchMessages(); const interval = setInterval(fetchMessages, 5000); return () => clearInterval(interval); }, []);

  const sendMessage = async () => {
    if (!input.trim() || sending) return;
    setSending(true);
    try {
      await chatAPI.sendMessage(shiftMatchId, input.trim());
      setInput('');
      fetchMessages();
    } catch (err) { console.error(err); }
    finally { setSending(false); }
  };

  const renderMessage = ({ item }: { item: any }) => {
    const isMe = item.senderId === userId;
    return (
      <View style={[styles.msgRow, isMe && styles.msgRowMe]}>
        <View style={[styles.msgBubble, isMe ? styles.msgBubbleMe : styles.msgBubbleOther]}>
          <Text style={[styles.msgText, isMe && { color: COLORS.white }]}>{item.content}</Text>
          <Text style={[styles.msgTime, isMe && { color: 'rgba(255,255,255,0.7)' }]}>
            {new Date(item.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
      />
      <View style={styles.inputBar}>
        <TextInput
          style={styles.textInput}
          value={input}
          onChangeText={setInput}
          placeholder="Type a message..."
          placeholderTextColor={COLORS.textLight}
          multiline
          maxLength={2000}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage} disabled={!input.trim()}>
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  list: { padding: SPACING.md, paddingBottom: SPACING.lg },
  msgRow: { marginBottom: SPACING.sm, flexDirection: 'row' },
  msgRowMe: { justifyContent: 'flex-end' },
  msgBubble: { maxWidth: '75%', padding: SPACING.sm, borderRadius: RADIUS.lg },
  msgBubbleMe: { backgroundColor: COLORS.primary, borderBottomRightRadius: 4 },
  msgBubbleOther: { backgroundColor: COLORS.white, borderBottomLeftRadius: 4 },
  msgText: { fontSize: 15, color: COLORS.text, lineHeight: 20 },
  msgTime: { fontSize: 10, color: COLORS.textLight, marginTop: 4, alignSelf: 'flex-end' },
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', padding: SPACING.sm,
    backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  textInput: {
    flex: 1, fontSize: 15, color: COLORS.text, maxHeight: 100,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    backgroundColor: COLORS.gray[100], borderRadius: RADIUS.lg,
  },
  sendBtn: {
    marginLeft: SPACING.sm, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    backgroundColor: COLORS.primary, borderRadius: RADIUS.lg,
  },
  sendText: { color: COLORS.white, fontWeight: '600', fontSize: 14 },
});
