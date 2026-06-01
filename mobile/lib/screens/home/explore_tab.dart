import 'package:flutter/material.dart';
import '../../config/app_theme.dart';
import '../../config/api_config.dart';
import '../../models/product.dart';
import '../../models/category.dart';
import '../../services/api_service.dart';
import '../product/product_detail_screen.dart';
import '../../widgets/product_card.dart';

class ExploreTab extends StatefulWidget {
  const ExploreTab({super.key});

  @override
  State<ExploreTab> createState() => _ExploreTabState();
}

class _ExploreTabState extends State<ExploreTab> {
  List<Category> _categories = [];
  List<Product> _products = [];
  int? _selectedCategoryId;
  bool _isLoading = true;
  bool _isLoadingProducts = false;
  String _sortBy = 'name';

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    setState(() => _isLoading = true);
    try {
      final results = await Future.wait([
        ApiService.get(ApiConfig.customerCategories),
        ApiService.get(ApiConfig.customerProducts, queryParams: {'per_page': '50'}),
      ]);

      final catData = results[0]['data'] as List;
      final prodData = results[1]['data']['data'] as List;

      setState(() {
        _categories = catData.map((e) => Category.fromJson(e)).toList();
        _products = prodData.map((e) => Product.fromJson(e)).toList();
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
    }
  }

  Future<void> _loadProducts() async {
    setState(() => _isLoadingProducts = true);
    try {
      final params = <String, String>{'per_page': '50', 'sort': _sortBy};
      if (_selectedCategoryId != null) {
        params['category_id'] = _selectedCategoryId.toString();
      }

      final response = await ApiService.get(ApiConfig.customerProducts, queryParams: params);
      final data = response['data']['data'] as List;

      setState(() {
        _products = data.map((e) => Product.fromJson(e)).toList();
        _isLoadingProducts = false;
      });
    } catch (e) {
      setState(() => _isLoadingProducts = false);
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
            // Header
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 20, 20, 0),
              child: Text('Jelajahi Produk', style: AppTheme.headingMedium),
            ),

            // Category Chips
            SizedBox(
              height: 56,
              child: _isLoading
                  ? const SizedBox()
                  : ListView(
                      scrollDirection: Axis.horizontal,
                      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
                      children: [
                        _buildChip('Semua', null),
                        ..._categories.map((cat) => _buildChip(cat.name, cat.id)),
                      ],
                    ),
            ),

            // Sort row
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    '${_products.length} produk',
                    style: AppTheme.bodySmall,
                  ),
                  PopupMenuButton<String>(
                    onSelected: (value) {
                      setState(() => _sortBy = value);
                      _loadProducts();
                    },
                    color: AppTheme.cardBg,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    child: Row(
                      children: [
                        const Icon(Icons.sort, size: 18, color: AppTheme.textSecondary),
                        const SizedBox(width: 4),
                        Text('Urutkan', style: AppTheme.bodySmall.copyWith(color: AppTheme.accentPurple)),
                      ],
                    ),
                    itemBuilder: (_) => [
                      const PopupMenuItem(value: 'name', child: Text('Nama A-Z')),
                      const PopupMenuItem(value: 'price_low', child: Text('Harga Terendah')),
                      const PopupMenuItem(value: 'price_high', child: Text('Harga Tertinggi')),
                      const PopupMenuItem(value: 'newest', child: Text('Terbaru')),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 8),

            // Products Grid
            Expanded(
              child: _isLoading || _isLoadingProducts
                  ? const Center(child: CircularProgressIndicator(color: AppTheme.accentPurple))
                  : _products.isEmpty
                      ? Center(
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              const Icon(Icons.inventory_2_outlined, size: 60, color: AppTheme.textMuted),
                              const SizedBox(height: 12),
                              Text('Tidak ada produk', style: AppTheme.bodyMedium),
                            ],
                          ),
                        )
                      : RefreshIndicator(
                          onRefresh: _loadProducts,
                          color: AppTheme.accentPurple,
                          backgroundColor: AppTheme.cardBg,
                          child: GridView.builder(
                            padding: const EdgeInsets.symmetric(horizontal: 20),
                            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                              crossAxisCount: 2,
                              childAspectRatio: 0.7,
                              crossAxisSpacing: 12,
                              mainAxisSpacing: 12,
                            ),
                            itemCount: _products.length,
                            itemBuilder: (context, index) {
                              final product = _products[index];
                              return ProductCard(
                                product: product,
                                onTap: () {
                                  Navigator.push(
                                    context,
                                    MaterialPageRoute(
                                      builder: (_) => ProductDetailScreen(product: product),
                                    ),
                                  );
                                },
                              );
                            },
                          ),
                        ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildChip(String label, int? categoryId) {
    final isSelected = _selectedCategoryId == categoryId;
    return GestureDetector(
      onTap: () {
        setState(() => _selectedCategoryId = categoryId);
        _loadProducts();
      },
      child: Container(
        margin: const EdgeInsets.only(right: 8),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        decoration: BoxDecoration(
          gradient: isSelected ? AppTheme.primaryGradient : null,
          color: isSelected ? null : AppTheme.cardBg,
          borderRadius: BorderRadius.circular(20),
          border: isSelected ? null : Border.all(color: AppTheme.cardBgLight),
        ),
        child: Text(
          label,
          style: AppTheme.bodySmall.copyWith(
            color: isSelected ? Colors.white : AppTheme.textSecondary,
            fontWeight: isSelected ? FontWeight.w600 : FontWeight.w400,
          ),
        ),
      ),
    );
  }
}
