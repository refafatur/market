import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import '../../config/app_theme.dart';
import '../../models/product.dart';
import '../../providers/cart_provider.dart';
import '../../services/api_service.dart';

class ProductDetailScreen extends StatelessWidget {
  final Product product;
  const ProductDetailScreen({super.key, required this.product});

  @override
  Widget build(BuildContext context) {
    final cartProvider = Provider.of<CartProvider>(context);
    final currencyFormat =
        NumberFormat.currency(locale: 'id_ID', symbol: 'Rp ', decimalDigits: 0);
    final imageUrl = ApiService.getImageUrl(product.imagePath);
    final inCart = cartProvider.hasProduct(product.id);

    return Scaffold(
      backgroundColor: AppTheme.primaryBg,
      body: CustomScrollView(
        slivers: [
          // App Bar with Image
          SliverAppBar(
            expandedHeight: 300,
            pinned: true,
            backgroundColor: AppTheme.primaryDark,
            leading: GestureDetector(
              onTap: () => Navigator.pop(context),
              child: Container(
                margin: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: AppTheme.primaryDark.withOpacity(0.7),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Icon(Icons.arrow_back_ios_new,
                    color: Colors.white, size: 18),
              ),
            ),
            flexibleSpace: FlexibleSpaceBar(
              background: Container(
                color: AppTheme.surfaceBg,
                child: imageUrl.isNotEmpty
                    ? Image.network(
                        imageUrl,
                        fit: BoxFit.cover,
                        errorBuilder: (_, __, ___) => const Center(
                          child: Icon(Icons.shopping_bag_rounded,
                              size: 80, color: AppTheme.textMuted),
                        ),
                      )
                    : Center(
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(Icons.shopping_bag_rounded,
                                size: 80,
                                color: AppTheme.accentPurple.withOpacity(0.3)),
                            const SizedBox(height: 10),
                            Text('No Image', style: AppTheme.bodySmall),
                          ],
                        ),
                      ),
              ),
            ),
          ),

          // Product Details
          SliverToBoxAdapter(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Name and Price
                Container(
                  padding: const EdgeInsets.all(20),
                  decoration: const BoxDecoration(
                    color: AppTheme.primaryBg,
                    borderRadius:
                        BorderRadius.vertical(top: Radius.circular(24)),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Category badge
                      if (product.category != null)
                        Container(
                          padding: const EdgeInsets.symmetric(
                              horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(
                            color: AppTheme.accentIndigo.withOpacity(0.15),
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Text(
                            product.category!.name,
                            style: AppTheme.bodySmall.copyWith(
                                color: AppTheme.accentIndigo,
                                fontWeight: FontWeight.w500),
                          ),
                        ),
                      const SizedBox(height: 12),

                      // Name
                      Text(product.name, style: AppTheme.headingMedium),
                      const SizedBox(height: 8),

                      // Price
                      Text(currencyFormat.format(product.price),
                          style: AppTheme.priceLarge.copyWith(fontSize: 26)),
                      const SizedBox(height: 16),

                      // Stock Info
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(
                                horizontal: 10, vertical: 6),
                            decoration: BoxDecoration(
                              color: product.stock > 0
                                  ? AppTheme.accentGreen.withOpacity(0.12)
                                  : AppTheme.accentRed.withOpacity(0.12),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Row(
                              children: [
                                Icon(
                                  product.stock > 0
                                      ? Icons.check_circle
                                      : Icons.cancel,
                                  size: 16,
                                  color: product.stock > 0
                                      ? AppTheme.accentGreen
                                      : AppTheme.accentRed,
                                ),
                                const SizedBox(width: 6),
                                Text(
                                  product.stock > 0
                                      ? 'Stok: ${product.stock}'
                                      : 'Stok Habis',
                                  style: TextStyle(
                                    color: product.stock > 0
                                        ? AppTheme.accentGreen
                                        : AppTheme.accentRed,
                                    fontSize: 13,
                                    fontWeight: FontWeight.w500,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(width: 10),
                          if (product.sku != null)
                            Text('SKU: ${product.sku}',
                                style: AppTheme.bodySmall),
                        ],
                      ),

                      // Divider
                      const Padding(
                        padding: EdgeInsets.symmetric(vertical: 20),
                        child: Divider(color: AppTheme.cardBgLight),
                      ),

                      // Description
                      Text('Deskripsi', style: AppTheme.headingSmall),
                      const SizedBox(height: 10),
                      Text(
                        product.description ??
                            'Tidak ada deskripsi untuk produk ini.',
                        style: AppTheme.bodyMedium.copyWith(height: 1.6),
                      ),
                      const SizedBox(height: 100), // Space for bottom bar
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),

      // Bottom Add to Cart Bar
      bottomNavigationBar: Container(
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: Colors.white,
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.3),
              blurRadius: 10,
              offset: const Offset(0, -2),
            ),
          ],
        ),
        child: SafeArea(
          top: false,
          child: Row(
            children: [
              // Price
              Expanded(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Harga',
                        style: AppTheme.bodySmall
                            .copyWith(color: AppTheme.textPrimary)),
                    Text(currencyFormat.format(product.price),
                        style: AppTheme.priceLarge),
                  ],
                ),
              ),
              const SizedBox(width: 16),

              // Add to Cart Button
              Expanded(
                child: SizedBox(
                  height: 52,
                  child: Container(
                    decoration: BoxDecoration(
                      gradient: inCart ? null : AppTheme.primaryGradient,
                      color: inCart ? AppTheme.cardBg : null,
                      borderRadius:
                          BorderRadius.circular(AppTheme.radiusMedium),
                      border: inCart
                          ? Border.all(color: AppTheme.accentPurple)
                          : null,
                      boxShadow: inCart
                          ? null
                          : [
                              BoxShadow(
                                color: AppTheme.accentPurple.withOpacity(0.3),
                                blurRadius: 12,
                                offset: const Offset(0, 4),
                              ),
                            ],
                    ),
                    child: ElevatedButton.icon(
                      onPressed: product.stock > 0
                          ? () {
                              if (inCart) {
                                cartProvider.removeFromCart(product.id);
                                ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(
                                    content: Text('Dihapus dari keranjang',
                                        style: AppTheme.labelMedium),
                                    backgroundColor: AppTheme.cardBg,
                                    duration: const Duration(seconds: 1),
                                  ),
                                );
                              } else {
                                cartProvider.addToCart(product);
                                ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(
                                    content: Row(
                                      children: [
                                        const Icon(Icons.check_circle,
                                            color: AppTheme.accentGreen,
                                            size: 18),
                                        const SizedBox(width: 8),
                                        Text('Ditambahkan ke keranjang!',
                                            style: AppTheme.labelMedium),
                                      ],
                                    ),
                                    backgroundColor: AppTheme.cardBg,
                                    duration: const Duration(seconds: 1),
                                  ),
                                );
                              }
                            }
                          : null,
                      icon: Icon(
                        inCart
                            ? Icons.remove_shopping_cart
                            : Icons.add_shopping_cart,
                        size: 20,
                      ),
                      label: Text(
                        inCart ? 'Hapus' : 'Keranjang',
                        style: const TextStyle(fontWeight: FontWeight.w600),
                      ),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Colors.transparent,
                        shadowColor: Colors.transparent,
                        foregroundColor:
                            inCart ? AppTheme.accentPurple : Colors.white,
                        shape: RoundedRectangleBorder(
                          borderRadius:
                              BorderRadius.circular(AppTheme.radiusMedium),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
