import 'package:flutter/material.dart';

import '../ionicons.dart';
import '../services/assistant.dart';
import '../store.dart';
import '../theme.dart';
import '../widgets.dart';

const suggestions = [
  'Hi! 👋',
  'What should I learn this week?',
  'Any new AI tools for students?',
  'Tips for getting an internship',
  'Help me with my resume',
  'How to manage time better?',
];

typedef _Message = ({String text, bool fromUser});

class AssistantScreen extends StatefulWidget {
  const AssistantScreen({super.key});

  @override
  State<AssistantScreen> createState() => _AssistantScreenState();
}

class _AssistantScreenState extends State<AssistantScreen> {
  final _input = TextEditingController();
  final _scroll = ScrollController();
  bool _typing = false;
  final List<_Message> _messages = [
    (
      text:
          'Hello! I am your StudentAI assistant. I can help you with career '
          'advice, learning recommendations, and study strategies. How can I '
          'help you today?',
      fromUser: false,
    ),
  ];

  @override
  void dispose() {
    _input.dispose();
    _scroll.dispose();
    super.dispose();
  }

  Future<void> _send(String raw) async {
    final text = raw.trim();
    if (text.isEmpty || _typing) return;
    final profile = StoreScope.of(context).profile;
    setState(() {
      _messages.add((text: text, fromUser: true));
      _typing = true;
      _input.clear();
    });
    _scrollToLatest();
    // Replies are instant; a short pause lets the question land first.
    await Future<void>.delayed(const Duration(milliseconds: 700));
    if (!mounted) return;
    setState(() {
      _messages.add((
        text: generateSmartResponse(text, profile),
        fromUser: false,
      ));
      _typing = false;
    });
    _scrollToLatest();
  }

  /// The list is reversed, so offset 0 is the newest message.
  void _scrollToLatest() {
    if (_scroll.hasClients) {
      _scroll.animateTo(
        0,
        duration: const Duration(milliseconds: 250),
        curve: Curves.easeOut,
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final items = <Widget>[
      for (final (i, m) in _messages.indexed)
        Entrance(
          key: ValueKey(i),
          offset: Offset(m.fromUser ? 20 : -20, 0),
          duration: const Duration(milliseconds: 300),
          child: _Bubble(m),
        ),
      if (_messages.length == 1) _suggestions(),
      if (_typing) const _TypingBubble(),
    ];
    return Column(
      children: [
        const ScreenHeader(
          icon: Ionicons.sparkles,
          title: 'AI Assistant',
          subtitle: 'Ready to help',
          online: true,
        ),
        Expanded(
          child: ListView(
            controller: _scroll,
            reverse: true,
            padding: const EdgeInsets.fromLTRB(20, 20, 20, 12),
            children: items.reversed.toList(),
          ),
        ),
        _composer(),
      ],
    );
  }

  Widget _suggestions() => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Text(
        'Try asking:',
        style: ts(14, weight: semiBold, color: AppColors.textSecondary),
      ),
      const SizedBox(height: 10),
      for (final suggestion in suggestions)
        Pressable(
          onTap: () => _send(suggestion),
          child: Container(
            margin: const EdgeInsets.only(bottom: 8),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: Colors.white,
              border: Border.all(color: AppColors.borderLight),
              borderRadius: BorderRadius.circular(12),
              boxShadow: shadowSmall,
            ),
            child: Row(
              children: [
                const Icon(
                  Ionicons.arrowForwardCircleOutline,
                  size: 16,
                  color: AppColors.primary,
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(suggestion, style: ts(14, weight: medium)),
                ),
              ],
            ),
          ),
        ),
    ],
  );

  Widget _composer() => Container(
    padding: const EdgeInsets.all(12),
    decoration: const BoxDecoration(
      color: Colors.white,
      border: Border(top: BorderSide(color: AppColors.borderLight)),
    ),
    child: Container(
      padding: const EdgeInsets.fromLTRB(14, 4, 6, 4),
      decoration: BoxDecoration(
        color: AppColors.background,
        border: Border.all(color: AppColors.inputBorder),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          Expanded(
            child: TextField(
              controller: _input,
              minLines: 1,
              maxLines: 4,
              maxLength: 500,
              textInputAction: TextInputAction.send,
              textCapitalization: TextCapitalization.sentences,
              onSubmitted: _send,
              style: ts(16),
              decoration: InputDecoration(
                hintText: 'Ask me anything...',
                hintStyle: ts(16, color: AppColors.textLight),
                border: InputBorder.none,
                counterText: '',
                isDense: true,
                contentPadding: const EdgeInsets.symmetric(vertical: 13),
              ),
            ),
          ),
          const SizedBox(width: 6),
          ValueListenableBuilder(
            valueListenable: _input,
            builder: (_, value, _) {
              final enabled = value.text.trim().isNotEmpty && !_typing;
              return IconButton(
                tooltip: 'Send',
                onPressed: enabled ? () => _send(_input.text) : null,
                style: IconButton.styleFrom(
                  backgroundColor: AppColors.primary,
                  disabledBackgroundColor: AppColors.border,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
                icon: Icon(
                  Ionicons.send,
                  size: 18,
                  color: enabled ? Colors.white : AppColors.textLight,
                ),
              );
            },
          ),
        ],
      ),
    ),
  );
}

class _Bubble extends StatelessWidget {
  const _Bubble(this.message);
  final _Message message;

  @override
  Widget build(BuildContext context) {
    final user = message.fromUser;
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Row(
        mainAxisAlignment: user
            ? MainAxisAlignment.end
            : MainAxisAlignment.start,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (!user)
            const Padding(
              padding: EdgeInsets.only(top: 4, right: 8),
              child: IconTile(
                Ionicons.sparkles,
                size: 28,
                iconSize: 14,
                radius: 8,
              ),
            ),
          Flexible(
            child: Container(
              constraints: BoxConstraints(
                maxWidth: MediaQuery.sizeOf(context).width * 0.75,
              ),
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: user ? AppColors.primary : Colors.white,
                borderRadius: BorderRadius.only(
                  topLeft: const Radius.circular(16),
                  topRight: const Radius.circular(16),
                  bottomLeft: Radius.circular(user ? 16 : 4),
                  bottomRight: Radius.circular(user ? 4 : 16),
                ),
                boxShadow: user ? null : shadowSmall,
              ),
              child: SelectableText(
                message.text,
                style: ts(
                  14,
                  line: 22,
                  color: user ? Colors.white : AppColors.text,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _TypingBubble extends StatefulWidget {
  const _TypingBubble();

  @override
  State<_TypingBubble> createState() => _TypingBubbleState();
}

class _TypingBubbleState extends State<_TypingBubble>
    with SingleTickerProviderStateMixin {
  late final _controller = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 900),
  )..repeat();

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Align(
    alignment: Alignment.centerLeft,
    child: Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: shadowSmall,
      ),
      child: AnimatedBuilder(
        animation: _controller,
        builder: (_, _) => Row(
          mainAxisSize: MainAxisSize.min,
          spacing: 4,
          children: [for (var i = 0; i < 3; i++) _dot(i)],
        ),
      ),
    ),
  );

  Widget _dot(int i) {
    final t = (_controller.value - i * 0.17) % 1;
    final lift = t < 0.5 ? 1 - (t * 4 - 1).abs() : 0.0;
    return Transform.translate(
      offset: Offset(0, -6 * lift),
      child: const SizedBox.square(
        dimension: 8,
        child: DecoratedBox(
          decoration: BoxDecoration(
            color: AppColors.textLight,
            shape: BoxShape.circle,
          ),
        ),
      ),
    );
  }
}
