List<String> _strings(Object? value) =>
    value is List ? value.whereType<String>().toList() : <String>[];

class Article {
  const Article({
    required this.id,
    required this.title,
    required this.summary,
    required this.studentImpact,
    required this.category,
    required this.tags,
    required this.source,
    required this.sourceUrl,
    this.image = '',
    this.preview = '',
    this.publishedAt,
  });

  factory Article.fromJson(Map<String, dynamic> json) => Article(
    id: json['id'] as String,
    title: json['title'] as String,
    summary: _strings(json['summary']),
    studentImpact: json['studentImpact'] as String? ?? '',
    category: json['category'] as String? ?? 'General',
    tags: _strings(json['tags']),
    source: json['source'] as String? ?? '',
    sourceUrl: json['sourceUrl'] as String? ?? '',
    image: json['image'] as String? ?? '',
    preview: json['preview'] as String? ?? '',
    publishedAt: DateTime.tryParse(json['publishedAt'] as String? ?? ''),
  );

  /// Stable across refreshes (the article URL), so bookmarks keep matching.
  final String id;
  final String title;
  final List<String> summary;
  final String studentImpact;
  final String category;
  final List<String> tags;
  final String source;
  final String sourceUrl;
  final String image;

  /// Opening lines from the news API; the full text comes from the publisher.
  final String preview;
  final DateTime? publishedAt;

  String get description => summary.firstOrNull ?? '';

  Map<String, dynamic> toJson() => {
    'id': id,
    'title': title,
    'summary': summary,
    'studentImpact': studentImpact,
    'category': category,
    'tags': tags,
    'source': source,
    'sourceUrl': sourceUrl,
    'image': image,
    'preview': preview,
    'publishedAt': publishedAt?.toIso8601String(),
  };
}

class Profile {
  const Profile({
    this.name = '',
    this.branch = '',
    this.interests = const [],
    this.goals = const [],
  });

  factory Profile.fromJson(Map<String, dynamic> json) => Profile(
    name: json['name'] as String? ?? '',
    branch: json['branch'] as String? ?? '',
    interests: _strings(json['interests']),
    goals: _strings(json['goals']),
  );

  final String name;
  final String branch;
  final List<String> interests;
  final List<String> goals;

  String get displayName => name.isEmpty ? 'Student' : name;
  String get firstName => displayName.split(' ').first;

  Profile copyWith({
    String? name,
    String? branch,
    List<String>? interests,
    List<String>? goals,
  }) => Profile(
    name: name ?? this.name,
    branch: branch ?? this.branch,
    interests: interests ?? this.interests,
    goals: goals ?? this.goals,
  );

  Map<String, dynamic> toJson() => {
    'name': name,
    'branch': branch,
    'interests': interests,
    'goals': goals,
  };
}
