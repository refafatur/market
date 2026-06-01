import 'category.dart';

class Product {
  final int id;
  final int categoryId;
  final String name;
  final String? sku;
  final String? barcode;
  final String? description;
  final int price;
  final int? cost;
  final int stock;
  final String? imagePath;
  final bool isActive;
  final Category? category;
  final DateTime? createdAt;

  Product({
    required this.id,
    required this.categoryId,
    required this.name,
    this.sku,
    this.barcode,
    this.description,
    required this.price,
    this.cost,
    required this.stock,
    this.imagePath,
    this.isActive = true,
    this.category,
    this.createdAt,
  });

  factory Product.fromJson(Map<String, dynamic> json) {
    return Product(
      id: json['id'] ?? 0,
      categoryId: json['category_id'] ?? 0,
      name: json['name'] ?? '',
      sku: json['sku'],
      barcode: json['barcode'],
      description: json['description'],
      price: (json['price'] ?? 0) is int ? json['price'] : (json['price'] as num).toInt(),
      cost: json['cost'] != null ? (json['cost'] is int ? json['cost'] : (json['cost'] as num).toInt()) : null,
      stock: (json['stock'] ?? 0) is int ? json['stock'] : (json['stock'] as num).toInt(),
      imagePath: json['image_path'],
      isActive: json['is_active'] == true || json['is_active'] == 1,
      category: json['category'] != null ? Category.fromJson(json['category']) : null,
      createdAt: json['created_at'] != null ? DateTime.tryParse(json['created_at']) : null,
    );
  }
}
