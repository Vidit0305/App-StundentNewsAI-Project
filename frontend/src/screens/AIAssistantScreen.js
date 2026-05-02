import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';
import { aiAPI } from '../services/api';

const SUGGESTIONS = [
  'Hi! 👋',
  'What should I learn this week?',
  'Any new AI tools for students?',
  'Tips for getting an internship',
  'Help me with my resume',
  'How to manage time better?',
];

const AIAssistantScreen = () => {
  const [messages, setMessages] = useState([
    {
      id: '0',
      text: 'Hello! I am your StudentAI assistant. I can help you with career advice, learning recommendations, and staying updated with the latest trends. How can I help you today?',
      sender: 'ai',
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const flatListRef = useRef(null);

  const sendMessage = async (text) => {
    const messageText = text || inputText.trim();
    if (!messageText) return;

    const userMessage = {
      id: Date.now().toString(),
      text: messageText,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setLoading(true);

    try {
      const response = await aiAPI.chat({ message: messageText });
      const aiMessage = {
        id: (Date.now() + 1).toString(),
        text: response.data.reply,
        sender: 'ai',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        text: 'I apologize, but I am having trouble connecting right now. Please try again in a moment.',
        sender: 'ai',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const renderMessage = ({ item, index }) => {
    const isUser = item.sender === 'user';
    return (
      <MessageBubble message={item} isUser={isUser} index={index} />
    );
  };

  return (
    <View style={styles.container}>
      {/* Clean Header — no blue box */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerAvatar}>
            <Ionicons name="sparkles" size={20} color={COLORS.primary} />
          </View>
          <View>
            <Text style={styles.headerTitle}>AI Assistant</Text>
            <View style={styles.statusRow}>
              <View style={styles.statusDot} />
              <Text style={styles.headerStatus}>Online - Ready to help</Text>
            </View>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
          ListFooterComponent={
            messages.length <= 1 ? (
              <View style={styles.suggestionsContainer}>
                <Text style={styles.suggestionsLabel}>Try asking:</Text>
                {SUGGESTIONS.map((suggestion, idx) => (
                  <Pressable
                    key={idx}
                    style={({ hovered, pressed }) => [
                      styles.suggestionChip,
                      hovered && styles.suggestionChipHover,
                      pressed && styles.suggestionChipPressed,
                    ]}
                    onPress={() => sendMessage(suggestion)}
                  >
                    <Ionicons
                      name="arrow-forward-circle-outline"
                      size={16}
                      color={COLORS.primary}
                      style={{ marginRight: 8 }}
                    />
                    <Text style={styles.suggestionText}>{suggestion}</Text>
                  </Pressable>
                ))}
              </View>
            ) : null
          }
        />

        {/* Typing indicator */}
        {loading && (
          <View style={styles.typingContainer}>
            <View style={styles.typingBubble}>
              <TypingDots />
            </View>
          </View>
        )}

        {/* Input area */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Ask me anything..."
              placeholderTextColor={COLORS.textLight}
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
              editable={!loading}
              onSubmitEditing={() => sendMessage()}
            />
            <Pressable
              style={({ hovered }) => [
                styles.sendButton,
                (!inputText.trim() || loading) && styles.sendButtonDisabled,
                hovered && inputText.trim() && !loading && styles.sendButtonHover,
              ]}
              onPress={() => sendMessage()}
              disabled={!inputText.trim() || loading}
            >
              <LinearGradient
                colors={
                  inputText.trim() && !loading
                    ? [COLORS.primary, COLORS.primaryDark]
                    : [COLORS.border, COLORS.border]
                }
                style={styles.sendGradient}
              >
                <Ionicons
                  name="send"
                  size={18}
                  color={
                    inputText.trim() && !loading
                      ? COLORS.white
                      : COLORS.textLight
                  }
                />
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

// Message bubble component
const MessageBubble = ({ message, isUser, index }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(isUser ? 20 : -20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.messageBubbleContainer,
        isUser ? styles.userBubbleContainer : styles.aiBubbleContainer,
        {
          opacity: fadeAnim,
          transform: [{ translateX: slideAnim }],
        },
      ]}
    >
      {!isUser && (
        <View style={styles.aiAvatar}>
          <Ionicons name="sparkles" size={14} color={COLORS.primary} />
        </View>
      )}
      <View
        style={[
          styles.bubble,
          isUser ? styles.userBubble : styles.aiBubble,
        ]}
      >
        <Text
          style={[
            styles.bubbleText,
            isUser ? styles.userBubbleText : styles.aiBubbleText,
          ]}
        >
          {message.text}
        </Text>
      </View>
    </Animated.View>
  );
};

// Typing dots animation
const TypingDots = () => {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animateDot = (dot, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(dot, {
            toValue: -6,
            duration: 300,
            delay,
            useNativeDriver: true,
          }),
          Animated.timing(dot, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ])
      );

    const a1 = animateDot(dot1, 0);
    const a2 = animateDot(dot2, 150);
    const a3 = animateDot(dot3, 300);

    a1.start();
    a2.start();
    a3.start();

    return () => {
      a1.stop();
      a2.stop();
      a3.stop();
    };
  }, []);

  return (
    <View style={styles.typingDots}>
      {[dot1, dot2, dot3].map((dot, idx) => (
        <Animated.View
          key={idx}
          style={[
            styles.dot,
            { transform: [{ translateY: dot }] },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  // Clean white header
  header: {
    paddingTop: 56,
    paddingBottom: 16,
    paddingHorizontal: SIZES.screenPadding,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    ...SHADOWS.small,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTitle: {
    fontSize: SIZES.h4,
    ...FONTS.bold,
    color: COLORS.text,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.success,
    marginRight: 6,
  },
  headerStatus: {
    fontSize: SIZES.caption,
    ...FONTS.regular,
    color: COLORS.textSecondary,
  },
  chatContainer: {
    flex: 1,
  },
  messagesList: {
    padding: SIZES.screenPadding,
    paddingBottom: 12,
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  // Suggestions
  suggestionsContainer: {
    marginBottom: 16,
  },
  suggestionsLabel: {
    fontSize: SIZES.bodySmall,
    ...FONTS.semiBold,
    color: COLORS.textSecondary,
    marginBottom: 10,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.small,
    ...(Platform.OS === 'web' ? { transition: 'all 0.2s ease', cursor: 'pointer' } : {}),
  },
  suggestionChipHover: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary + '40',
    transform: [{ scale: 1.02 }],
    shadowOpacity: 0.12,
  },
  suggestionChipPressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.9,
  },
  suggestionText: {
    fontSize: SIZES.bodySmall,
    ...FONTS.medium,
    color: COLORS.text,
  },
  // Messages
  messageBubbleContainer: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  userBubbleContainer: {
    justifyContent: 'flex-end',
  },
  aiBubbleContainer: {
    justifyContent: 'flex-start',
  },
  aiAvatar: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    marginTop: 4,
  },
  bubble: {
    maxWidth: '75%',
    borderRadius: SIZES.radiusMd,
    padding: 14,
  },
  userBubble: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    backgroundColor: COLORS.white,
    borderBottomLeftRadius: 4,
    ...SHADOWS.small,
  },
  bubbleText: {
    fontSize: SIZES.bodySmall,
    lineHeight: 22,
  },
  userBubbleText: {
    color: COLORS.white,
    ...FONTS.regular,
  },
  aiBubbleText: {
    color: COLORS.text,
    ...FONTS.regular,
  },
  // Typing
  typingContainer: {
    paddingHorizontal: SIZES.screenPadding,
    paddingBottom: 8,
  },
  typingBubble: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radiusMd,
    borderBottomLeftRadius: 4,
    padding: 14,
    alignSelf: 'flex-start',
    ...SHADOWS.small,
  },
  typingDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.textLight,
  },
  // Input
  inputContainer: {
    padding: SIZES.md,
    paddingBottom: Platform.OS === 'ios' ? 32 : 24,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: COLORS.inputBg,
    borderRadius: SIZES.radiusMd,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 4,
  },
  input: {
    flex: 1,
    fontSize: SIZES.body,
    color: COLORS.text,
    ...FONTS.regular,
    maxHeight: 100,
    paddingVertical: 10,
    outlineStyle: 'none',
  },
  sendButton: {
    marginLeft: 6,
    marginBottom: 4,
    ...(Platform.OS === 'web' ? { transition: 'all 0.15s ease', cursor: 'pointer' } : {}),
  },
  sendButtonDisabled: {
    ...(Platform.OS === 'web' ? { cursor: 'not-allowed' } : {}),
  },
  sendButtonHover: {
    transform: [{ scale: 1.1 }],
  },
  sendGradient: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default AIAssistantScreen;
