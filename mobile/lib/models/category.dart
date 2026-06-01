class Category {
  final int id;
  final String name;
  final String? description;
  final int? productsCount;

  Category({
    required this.id,
    required this.name,
    this.description,
    this.productsCount,
  });

  factory Category.fromJson(Map<String, dynamic> json) {
    return Category(
      id: json['id'] ?? 0,
      name: json['name'] ?? '',
      description: json['description'],
      productsCount: json['products_count'],
    );
  }
}
