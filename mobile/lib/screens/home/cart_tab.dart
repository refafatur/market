import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import '../../config/app_theme.dart';
import '../../config/api_config.dart';
import '../../providers/cart_provider.dart';
import '../../services/api_service.dart';

class CartTab extends StatefulWidget {
  const CartTab({super.key});

  @override
  State<CartTab> createState() => _CartTabState();
}

class _CartTabState extends State<CartTab> {
  bool _isCheckingOut = false;
  final _currencyFormat =
      NumberFormat.currency(locale: 'id_ID', symbol: 'Rp ', decimalDigits: 0);

  Future<void> _handleCheckout() async {
    final cartProvider = Provider.of<CartProvider>(context, listen: false);
    if (cartProvider.items.isEmpty) return;

    // Show payment method dialog
    final paymentMethod = await showDialog<String>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppTheme.cardBg,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: Text('Metode Pembayaran', style: AppTheme.headingSmall),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            _paymentOption(ctx, 'cash', Icons.money_rounded, 'Tunai',
                AppTheme.accentGreen),
            const SizedBox(height: 8),
            _paymentOption(ctx, 'card', Icons.credit_card_rounded, 'Kartu',
                AppTheme.accentBlue),
            const SizedBox(height: 8),
            _paymentOption(ctx, 'transfer', Icons.account_balance_rounded,
                'Transfer', AppTheme.accentPurple),
          ],
        ),
      ),
    );

    if (paymentMethod == null) return;

    setState(() => _isCheckingOut = true);
    try {
      await ApiService.post(ApiConfig.customerOrders, body: {
        'payment_method': paymentMethod,
        'items': cartProvider.toOrderItems(),
      });

      cartProvider.clearCart();

      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Row(
            children: [
              const Icon(Icons.check_circle, color: AppTheme.accentGreen),
              const SizedBox(width: 8),
              Text('Pesanan berhasil! 🎉', style: AppTheme.labelMedium),
            ],
          ),
          backgroundColor: AppTheme.cardBg,
        ),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(e.toString().replaceFirst('Exception: ', '')),
          backgroundColor: AppTheme.accentRed,
        ),
      );
    }
    setState(() => _isCheckingOut = false);
  }

  Widget _paymentOption(BuildContext ctx, String value, IconData icon,
      String label, Color color) {
    return InkWell(
      onTap: () => Navigator.pop(ctx, value),
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        decoration: BoxDecoration(
          color: color.withOpacity(0.1),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: color.withOpacity(0.3)),
        ),
        child: Row(
          children: [
            Icon(icon, color: color, size: 24),
            const SizedBox(width: 12),
            Text(label, style: AppTheme.labelMedium.copyWith(color: color)),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final cartProvider = Provider.of<CartProvider>(context);

    return Scaffold(
      backgroundColor: AppTheme.primaryBg,
      body: SafeArea(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 20, 20, 0),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text('Keranjang', style: AppTheme.headingMedium),
                  if (cartProvider.items.isNotEmpty)
                    TextButton(
                      onPressed: () {
                        cartProvider.clearCart();
                      },
                      child: Text('Hapus Semua',
                          style: AppTheme.bodySmall
                              .copyWith(color: AppTheme.accentRed)),
                    ),
                ],
              ),
            ),
            const SizedBox(height: 12),

            // Cart Items
            Expanded(
              child: cartProvider.items.isEmpty
                  ? Center(
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Container(
                            width: 100,
                            height: 100,
                            decoration: BoxDecoration(
                              color: AppTheme.cardBg,
                              borderRadius: BorderRadius.circular(50),
                            ),
                            child: const Icon(Icons.shopping_cart_outlined,
                                size: 50, color: AppTheme.textMuted),
                          ),
                          const SizedBox(height: 16),
                          Text('Keranjang kosong',
                              style: AppTheme.headingSmall),
                          const SizedBox(height: 8),
                          Text('Yuk mulai belanja!',
                              style: AppTheme.bodyMedium),
                        ],
                      ),
                    )
                  : ListView.builder(
                      padding: const EdgeInsets.symmetric(horizontal: 20),
                      itemCount: cartProvider.items.length,
                      itemBuilder: (context, index) {
                        final item = cartProvider.items[index];
                        final imageUrl =
                            ApiService.getImageUrl(item.product.imagePath);

                        return Container(
                          margin: const EdgeInsets.only(bottom: 12),
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: AppTheme.cardBg,
                            borderRadius:
                                BorderRadius.circular(AppTheme.radiusMedium),
                            border: Border.all(
                                color: AppTheme.cardBgLight.withOpacity(0.5)),
                          ),
                          child: Row(
                            children: [
                              // Product Image
                              Container(
                                width: 70,
                                height: 70,
                                decoration: BoxDecoration(
                                  color: AppTheme.surfaceBg,
                                  borderRadius: BorderRadius.circular(10),
                                ),
                                child: imageUrl.isNotEmpty
                                    ? ClipRRect(
                                        borderRadius: BorderRadius.circular(10),
                                        child: Image.network(
                                          imageUrl,
                                          fit: BoxFit.cover,
                                          errorBuilder: (_, __, ___) =>
                                              const Icon(Icons.image,
                                                  color: AppTheme.textMuted),
                                        ),
                                      )
                                    : const Icon(Icons.shopping_bag,
                                        color: AppTheme.textMuted),
                              ),
                              const SizedBox(width: 12),

                              // Product Info
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      item.product.name,
                                      style: AppTheme.labelMedium,
                                      maxLines: 2,
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                    const SizedBox(height: 4),
                                    Text(
                                      _currencyFormat
                                          .format(item.product.price),
                                      style: AppTheme.priceSmall,
                                    ),
                                  ],
                                ),
                              ),

                              // Quantity Controls
                              Column(
                                children: [
                                  // Delete
                                  GestureDetector(
                                    onTap: () => cartProvider
                                        .removeFromCart(item.product.id),
                                    child: const Icon(Icons.delete_outline,
                                        color: AppTheme.accentRed, size: 20),
                                  ),
                                  const SizedBox(height: 8),
                                  Container(
                                    decoration: BoxDecoration(
                                      color: AppTheme.surfaceBg,
                                      borderRadius: BorderRadius.circular(8),
                                    ),
                                    child: Row(
                                      mainAxisSize: MainAxisSize.min,
                                      children: [
                                        GestureDetector(
                                          onTap: () =>
                                              cartProvider.decrementQuantity(
                                                  item.product.id),
                                          child: Container(
                                            padding: const EdgeInsets.all(6),
                                            child: const Icon(Icons.remove,
                                                size: 16,
                                                color: AppTheme.textSecondary),
                                          ),
                                        ),
                                        Container(
                                          padding: const EdgeInsets.symmetric(
                                              horizontal: 10),
                                          child: Text('${item.quantity}',
                                              style: AppTheme.labelMedium),
                                        ),
                                        GestureDetector(
                                          onTap: () =>
                                              cartProvider.incrementQuantity(
                                                  item.product.id),
                                          child: Container(
                                            padding: const EdgeInsets.all(6),
                                            child: const Icon(Icons.add,
                                                size: 16,
                                                color: AppTheme.accentPurple),
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        );
                      },
                    ),
            ),

            // Bottom Checkout Bar
            if (cartProvider.items.isNotEmpty)
              Container(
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
                  child: Column(
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text('Total (${cartProvider.totalQuantity} item)',
                              style: AppTheme.bodyMedium
                                  .copyWith(color: AppTheme.textPrimary)),
                          Text(
                            _currencyFormat.format(cartProvider.totalPrice),
                            style: AppTheme.priceLarge,
                          ),
                        ],
                      ),
                      const SizedBox(height: 14),
                      SizedBox(
                        width: double.infinity,
                        height: 52,
                        child: Container(
                          decoration: BoxDecoration(
                            gradient: AppTheme.primaryGradient,
                            borderRadius:
                                BorderRadius.circular(AppTheme.radiusMedium),
                            boxShadow: [
                              BoxShadow(
                                color: AppTheme.accentPurple.withOpacity(0.3),
                                blurRadius: 12,
                                offset: const Offset(0, 4),
                              ),
                            ],
                          ),
                          child: ElevatedButton(
                            onPressed: _isCheckingOut ? null : _handleCheckout,
                            style: ElevatedButton.styleFrom(
                              backgroundColor: Colors.transparent,
                              shadowColor: Colors.transparent,
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(
                                    AppTheme.radiusMedium),
                              ),
                            ),
                            child: _isCheckingOut
                                ? const SizedBox(
                                    width: 24,
                                    height: 24,
                                    child: CircularProgressIndicator(
                                        strokeWidth: 2, color: Colors.white),
                                  )
                                : Row(
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      const Icon(Icons.shopping_bag_outlined,
                                          size: 20),
                                      const SizedBox(width: 8),
                                      Text('Checkout',
                                          style: AppTheme.labelMedium
                                              .copyWith(color: Colors.white)),
                                    ],
                                  ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
