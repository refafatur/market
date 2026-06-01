import 'product.dart';

class Order {
  final int id;
  final String referenceNumber;
  final String type;
  final String? customerName;
  final int subtotal;
  final int tax;
  final int discount;
  final int total;
  final String paymentMethod;
  final String status;
  final String? notes;
  final List<OrderItem> items;
  final DateTime? createdAt;

  Order({
    required this.id,
    required this.referenceNumber,
    required this.type,
    this.customerName,
    required this.subtotal,
    required this.tax,
    required this.discount,
    required this.total,
    required this.paymentMethod,
    required this.status,
    this.notes,
    this.items = const [],
    this.createdAt,
  });

  factory Order.fromJson(Map<String, dynamic> json) {
    return Order(
      id: json['id'] ?? 0,
      referenceNumber: json['reference_number'] ?? '',
      type: json['type'] ?? 'sale',
      customerName: json['customer_name'],
      subtotal: (json['subtotal'] ?? 0) is int ? json['subtotal'] : (json['subtotal'] as num).toInt(),
      tax: (json['tax'] ?? 0) is int ? json['tax'] : (json['tax'] as num).toInt(),
      discount: (json['discount'] ?? 0) is int ? json['discount'] : (json['discount'] as num).toInt(),
      total: (json['total'] ?? 0) is int ? json['total'] : (json['total'] as num).toInt(),
      paymentMethod: json['payment_method'] ?? 'cash',
      status: json['status'] ?? 'completed',
      notes: json['notes'],
      items: json['items'] != null
          ? (json['items'] as List).map((e) => OrderItem.fromJson(e)).toList()
          : [],
      createdAt: json['created_at'] != null ? DateTime.tryParse(json['created_at']) : null,
    );
  }
}

class OrderItem {
  final int id;
  final int productId;
  final int quantity;
  final int unitPrice;
  final int discount;
  final int subtotal;
  final Product? product;

  OrderItem({
    required this.id,
    required this.productId,
    required this.quantity,
    required this.unitPrice,
    required this.discount,
    required this.subtotal,
    this.product,
  });

  factory OrderItem.fromJson(Map<String, dynamic> json) {
    return OrderItem(
      id: json['id'] ?? 0,
      productId: json['product_id'] ?? 0,
      quantity: (json['quantity'] ?? 0) is int ? json['quantity'] : (json['quantity'] as num).toInt(),
      unitPrice: (json['unit_price'] ?? 0) is int ? json['unit_price'] : (json['unit_price'] as num).toInt(),
      discount: (json['discount'] ?? 0) is int ? json['discount'] : (json['discount'] as num).toInt(),
      subtotal: (json['subtotal'] ?? 0) is int ? json['subtotal'] : (json['subtotal'] as num).toInt(),
      product: json['product'] != null ? Product.fromJson(json['product']) : null,
    );
  }
}
