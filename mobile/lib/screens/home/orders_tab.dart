import 'dart:async';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../config/app_theme.dart';
import '../../config/api_config.dart';
import '../../models/order.dart';
import '../../services/api_service.dart';

class OrdersTab extends StatefulWidget {
  const OrdersTab({super.key});

  @override
  State<OrdersTab> createState() => _OrdersTabState();
}

class _OrdersTabState extends State<OrdersTab> {
  List<Order> _orders = [];
  bool _isLoading = true;
  String? _error;
  bool _isLoadingMore = false;
  int _retryCount = 0;
  static const _maxRetries = 3;
  static const _requestTimeout = Duration(seconds: 15);

  final _currencyFormat =
      NumberFormat.currency(locale: 'id_ID', symbol: 'Rp ', decimalDigits: 0);
  final _dateFormat = DateFormat('dd MMM yyyy, HH:mm');

  @override
  void initState() {
    super.initState();
    _initializeOrders();
  }

  Future<void> _initializeOrders() async {
    await _loadOrders();
  }

  Future<void> _loadOrders({bool isRefresh = false}) async {
    if (_isLoadingMore) return;

    if (!isRefresh) {
      setState(() {
        _isLoading = true;
        _error = null;
        _retryCount = 0;
      });
    }

    await _fetchOrdersWithRetry();
  }

  Future<void> _fetchOrdersWithRetry() async {
    try {
      final response = await ApiService.get(ApiConfig.customerOrders)
          .timeout(_requestTimeout, onTimeout: () {
        throw TimeoutException('Request timeout. Please try again.');
      });

      final data = response['data']['data'] as List;

      if (mounted) {
        setState(() {
          _orders = data.map((e) => Order.fromJson(e)).toList();
          _isLoading = false;
          _isLoadingMore = false;
          _error = null;
          _retryCount = 0;
        });
      }
    } on TimeoutException catch (e) {
      _handleError(e.message ?? 'Request timeout');
    } catch (e) {
      if (_retryCount < _maxRetries) {
        _retryCount++;
        await Future.delayed(Duration(milliseconds: 500 * _retryCount));
        await _fetchOrdersWithRetry();
      } else {
        _handleError('Gagal memuat pesanan. Periksa koneksi internet Anda.');
      }
    }
  }

  void _handleError(String errorMessage) {
    if (mounted) {
      setState(() {
        _isLoading = false;
        _isLoadingMore = false;
        _error = errorMessage;
      });
    }
  }

  Color _getStatusColor(String status) {
    switch (status) {
      case 'completed':
        return AppTheme.accentGreen;
      case 'pending':
        return AppTheme.accentOrange;
      case 'cancelled':
        return AppTheme.accentRed;
      default:
        return AppTheme.textMuted;
    }
  }

  String _getStatusLabel(String status) {
    switch (status) {
      case 'completed':
        return 'Selesai';
      case 'pending':
        return 'Menunggu';
      case 'cancelled':
        return 'Dibatalkan';
      default:
        return status;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.primaryBg,
      body: SafeArea(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 20, 20, 12),
              child: Text('Riwayat Pesanan', style: AppTheme.headingMedium),
            ),
            if (_error != null)
              Container(
                margin:
                    const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: AppTheme.accentRed.withOpacity(0.15),
                  borderRadius: BorderRadius.circular(8),
                  border:
                      Border.all(color: AppTheme.accentRed.withOpacity(0.3)),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.error_outline,
                        color: AppTheme.accentRed, size: 20),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        _error!,
                        style: const TextStyle(
                            color: AppTheme.accentRed, fontSize: 13),
                      ),
                    ),
                    GestureDetector(
                      onTap: () => _loadOrders(isRefresh: true),
                      child: const Icon(Icons.refresh,
                          color: AppTheme.accentRed, size: 20),
                    ),
                  ],
                ),
              ),
            Expanded(
              child: _isLoading
                  ? const Center(
                      child: CircularProgressIndicator(
                          color: AppTheme.accentPurple))
                  : _orders.isEmpty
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
                                child: const Icon(Icons.receipt_long_outlined,
                                    size: 50, color: AppTheme.textMuted),
                              ),
                              const SizedBox(height: 16),
                              Text('Belum ada pesanan',
                                  style: AppTheme.headingSmall),
                              const SizedBox(height: 8),
                              Text('Pesanan Anda akan muncul di sini',
                                  style: AppTheme.bodyMedium),
                            ],
                          ),
                        )
                      : RefreshIndicator(
                          onRefresh: () => _loadOrders(isRefresh: true),
                          color: AppTheme.accentPurple,
                          backgroundColor: AppTheme.cardBg,
                          child: ListView.builder(
                            padding: const EdgeInsets.symmetric(horizontal: 20),
                            itemCount:
                                _orders.length + (_isLoadingMore ? 1 : 0),
                            itemBuilder: (context, index) {
                              if (index == _orders.length && _isLoadingMore) {
                                return const Padding(
                                  padding: EdgeInsets.symmetric(vertical: 16),
                                  child: Center(
                                    child: CircularProgressIndicator(
                                        color: AppTheme.accentPurple),
                                  ),
                                );
                              }
                              final order = _orders[index];
                              return _buildOrderCard(order);
                            },
                          ),
                        ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildOrderCard(Order order) {
    final statusColor = _getStatusColor(order.status);

    return GestureDetector(
      onTap: () => _showOrderDetail(order),
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: AppTheme.cardBg,
          borderRadius: BorderRadius.circular(AppTheme.radiusMedium),
          border: Border.all(color: AppTheme.cardBgLight.withOpacity(0.5)),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Text(
                    order.referenceNumber,
                    style: AppTheme.labelMedium.copyWith(fontSize: 13),
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: statusColor.withOpacity(0.15),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    _getStatusLabel(order.status),
                    style: TextStyle(
                      color: statusColor,
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 10),
            Row(
              children: [
                const Icon(Icons.calendar_today_outlined,
                    size: 14, color: AppTheme.textMuted),
                const SizedBox(width: 6),
                Text(
                  order.createdAt != null
                      ? _dateFormat.format(order.createdAt!)
                      : '-',
                  style: AppTheme.bodySmall,
                ),
              ],
            ),
            const SizedBox(height: 6),
            Row(
              children: [
                const Icon(Icons.shopping_bag_outlined,
                    size: 14, color: AppTheme.textMuted),
                const SizedBox(width: 6),
                Text('${order.items.length} produk', style: AppTheme.bodySmall),
                const Spacer(),
                Text(_currencyFormat.format(order.total),
                    style: AppTheme.priceSmall),
              ],
            ),
          ],
        ),
      ),
    );
  }

  void _showOrderDetail(Order order) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) {
        return Container(
          height: MediaQuery.of(context).size.height * 0.7,
          decoration: const BoxDecoration(
            color: AppTheme.primaryBg,
            borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
          ),
          child: Column(
            children: [
              // Handle
              Center(
                child: Container(
                  width: 40,
                  height: 4,
                  margin: const EdgeInsets.only(top: 12),
                  decoration: BoxDecoration(
                    color: AppTheme.textMuted,
                    borderRadius: BorderRadius.circular(2),
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.all(20),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('Detail Pesanan', style: AppTheme.headingSmall),
                    IconButton(
                      icon: const Icon(Icons.close,
                          color: AppTheme.textSecondary),
                      onPressed: () => Navigator.pop(context),
                    ),
                  ],
                ),
              ),
              Expanded(
                child: ListView(
                  padding: const EdgeInsets.symmetric(horizontal: 20),
                  children: [
                    _detailRow('No. Referensi', order.referenceNumber),
                    _detailRow('Status', _getStatusLabel(order.status)),
                    _detailRow('Pembayaran', order.paymentMethod.toUpperCase()),
                    _detailRow(
                        'Tanggal',
                        order.createdAt != null
                            ? _dateFormat.format(order.createdAt!)
                            : '-'),
                    const Divider(color: AppTheme.cardBgLight, height: 24),
                    Text('Item Pesanan', style: AppTheme.labelMedium),
                    const SizedBox(height: 10),
                    ...order.items.map((item) => Container(
                          margin: const EdgeInsets.only(bottom: 8),
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color: AppTheme.cardBg,
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      item.product?.name ??
                                          'Produk #${item.productId}',
                                      style: AppTheme.bodyMedium.copyWith(
                                          color: AppTheme.textPrimary),
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                    Text(
                                      '${item.quantity}x ${_currencyFormat.format(item.unitPrice)}',
                                      style: AppTheme.bodySmall,
                                    ),
                                  ],
                                ),
                              ),
                              Text(
                                _currencyFormat.format(item.subtotal),
                                style: AppTheme.priceSmall,
                              ),
                            ],
                          ),
                        )),
                    const Divider(color: AppTheme.cardBgLight, height: 24),
                    _detailRow(
                        'Subtotal', _currencyFormat.format(order.subtotal)),
                    _detailRow('Pajak', _currencyFormat.format(order.tax)),
                    _detailRow(
                        'Diskon', _currencyFormat.format(order.discount)),
                    const SizedBox(height: 8),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text('Total', style: AppTheme.headingSmall),
                        Text(_currencyFormat.format(order.total),
                            style: AppTheme.priceLarge),
                      ],
                    ),
                    const SizedBox(height: 20),
                  ],
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _detailRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: AppTheme.bodyMedium),
          Text(value, style: AppTheme.labelMedium),
        ],
      ),
    );
  }
}
