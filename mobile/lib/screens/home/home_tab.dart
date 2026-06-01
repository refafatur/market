import 'package:flutter/material.dart';
import '../../config/app_theme.dart';
import '../../config/api_config.dart';
import '../../models/product.dart';
import '../../models/category.dart';
import '../../services/api_service.dart';
import '../product/product_detail_screen.dart';
import '../../widgets/product_card.dart';
import 'package:shimmer/shimmer.dart';

class HomeTab extends StatefulWidget {
  const HomeTab({super.key});

  @override
  State<HomeTab> createState() => _HomeTabState();
}

class _HomeTabState extends State<HomeTab> {
  List<Product> _featuredProducts = [];
  List<Category> _categories = [];
  bool _isLoading = true;
  final _searchController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _loadData() async {
    setState(() => _isLoading = true);
    try {
      final results = await Future.wait([
        ApiService.get(ApiConfig.featuredProducts),
        ApiService.get(ApiConfig.customerCategories),
      ]);

      final productsData = results[0]['data'] as List;
      final categoriesData = results[1]['data'] as List;

      setState(() {
        _featuredProducts = productsData.map((e) => Product.fromJson(e)).toList();
        _categories = categoriesData.map((e) => Category.fromJson(e)).toList();
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
    }
  }

  void _onSearch() {
    final query = _searchController.text.trim();
    if (query.isEmpty) return;
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => _SearchResultsScreen(query: query),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.primaryBg,
      body: SafeArea(
        child: RefreshIndicator(
          onRefresh: _loadData,
          color: AppTheme.accentPurple,
          backgroundColor: AppTheme.cardBg,
          child: CustomScrollView(
            slivers: [
              // Header
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(20, 20, 20, 0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text('Halo!', style: AppTheme.bodyMedium),
                              const SizedBox(height: 4),
                              Text('Mau belanja apa hari ini?', style: AppTheme.headingMedium),
                            ],
                          ),
                          Container(
                            padding: const EdgeInsets.all(10),
                            decoration: BoxDecoration(
                              color: AppTheme.cardBg,
                              borderRadius: BorderRadius.circular(AppTheme.radiusMedium),
                            ),
                            child: const Icon(Icons.notifications_outlined, color: AppTheme.textSecondary),
                          ),
                        ],
                      ),
                      const SizedBox(height: 20),

                      // Search Bar
                      Container(
                        decoration: BoxDecoration(
                          color: AppTheme.cardBg,
                          borderRadius: BorderRadius.circular(AppTheme.radiusMedium),
                          border: Border.all(color: AppTheme.cardBgLight, width: 1),
                        ),
                        child: TextField(
                          controller: _searchController,
                          style: AppTheme.bodyLarge,
                          onSubmitted: (_) => _onSearch(),
                          decoration: InputDecoration(
                            hintText: 'Cari produk...',
                            hintStyle: AppTheme.bodyMedium,
                            prefixIcon: const Icon(Icons.search, color: AppTheme.textMuted),
                            suffixIcon: IconButton(
                              icon: const Icon(Icons.arrow_forward_ios, color: AppTheme.textMuted, size: 18),
                              onPressed: _onSearch,
                            ),
                            border: InputBorder.none,
                            contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),

              // Promo Banner
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(20, 20, 20, 0),
                  child: Container(
                    height: 150,
                    decoration: BoxDecoration(
                      gradient: const LinearGradient(
                        colors: [Color(0xFF6366F1), Color(0xFF8B5CF6), Color(0xFFa855f7)],
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                      ),
                      borderRadius: BorderRadius.circular(AppTheme.radiusLarge),
                      boxShadow: [
                        BoxShadow(
                          color: AppTheme.accentPurple.withOpacity(0.3),
                          blurRadius: 15,
                          offset: const Offset(0, 6),
                        ),
                      ],
                    ),
                    child: Padding(
                      padding: const EdgeInsets.all(20),
                      child: Row(
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Text('Selamat Belanja! 🎉',
                                    style: AppTheme.headingSmall.copyWith(color: Colors.white)),
                                const SizedBox(height: 6),
                                Text('Dapatkan produk terbaik\ndengan harga bersahabat',
                                    style: AppTheme.bodySmall.copyWith(color: Colors.white.withOpacity(0.9))),
                              ],
                            ),
                          ),
                          const Icon(Icons.local_offer_rounded, size: 60, color: Colors.white24),
                        ],
                      ),
                    ),
                  ),
                ),
              ),

              // Categories
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(20, 24, 20, 0),
                  child: Text('Kategori', style: AppTheme.headingSmall),
                ),
              ),
              SliverToBoxAdapter(
                child: _isLoading ? _buildCategoryShimmer() : _buildCategoryList(),
              ),

              // Featured Products
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(20, 24, 20, 12),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text('Produk Terbaru', style: AppTheme.headingSmall),
                      TextButton(
                        onPressed: () {
                          // Switch to explore tab - handled by parent
                        },
                        child: Text('Lihat Semua',
                            style: AppTheme.bodySmall.copyWith(color: AppTheme.accentPurple)),
                      ),
                    ],
                  ),
                ),
              ),

              // Products Grid
              _isLoading
                  ? SliverToBoxAdapter(child: _buildProductShimmer())
                  : _featuredProducts.isEmpty
                      ? SliverToBoxAdapter(
                          child: Center(
                            child: Padding(
                              padding: const EdgeInsets.all(40),
                              child: Column(
                                children: [
                                  const Icon(Icons.inventory_2_outlined, size: 60, color: AppTheme.textMuted),
                                  const SizedBox(height: 12),
                                  Text('Belum ada produk', style: AppTheme.bodyMedium),
                                ],
                              ),
                            ),
                          ),
                        )
                      : SliverPadding(
                          padding: const EdgeInsets.symmetric(horizontal: 20),
                          sliver: SliverGrid(
                            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                              crossAxisCount: 2,
                              childAspectRatio: 0.7,
                              crossAxisSpacing: 12,
                              mainAxisSpacing: 12,
                            ),
                            delegate: SliverChildBuilderDelegate(
                              (context, index) {
                                final product = _featuredProducts[index];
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
                              childCount: _featuredProducts.length,
                            ),
                          ),
                        ),

              const SliverToBoxAdapter(child: SizedBox(height: 20)),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildCategoryList() {
    if (_categories.isEmpty) {
      return Padding(
        padding: const EdgeInsets.all(20),
        child: Text('Belum ada kategori', style: AppTheme.bodyMedium),
      );
    }

    final icons = [
      Icons.fastfood_rounded,
      Icons.local_drink_rounded,
      Icons.cleaning_services_rounded,
      Icons.favorite_rounded,
      Icons.devices_rounded,
      Icons.checkroom_rounded,
      Icons.sports_esports_rounded,
      Icons.auto_awesome_rounded,
    ];
    final colors = [
      AppTheme.accentOrange,
      AppTheme.accentBlue,
      AppTheme.accentGreen,
      AppTheme.accentPink,
      AppTheme.accentCyan,
      AppTheme.accentPurple,
      AppTheme.accentRed,
      AppTheme.accentIndigo,
    ];

    return SizedBox(
      height: 100,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
        itemCount: _categories.length,
        itemBuilder: (context, index) {
          final cat = _categories[index];
          final color = colors[index % colors.length];
          final icon = icons[index % icons.length];

          return GestureDetector(
            onTap: () {
              Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (_) => _SearchResultsScreen(categoryId: cat.id, categoryName: cat.name),
                ),
              );
            },
            child: Container(
              width: 80,
              margin: const EdgeInsets.only(right: 12),
              child: Column(
                children: [
                  Container(
                    width: 52,
                    height: 52,
                    decoration: BoxDecoration(
                      color: color.withOpacity(0.15),
                      borderRadius: BorderRadius.circular(AppTheme.radiusMedium),
                    ),
                    child: Icon(icon, color: color, size: 26),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    cat.name,
                    style: AppTheme.bodySmall.copyWith(color: AppTheme.textPrimary),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    textAlign: TextAlign.center,
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _buildCategoryShimmer() {
    return SizedBox(
      height: 100,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
        itemCount: 5,
        itemBuilder: (context, index) {
          return Shimmer.fromColors(
            baseColor: AppTheme.cardBg,
            highlightColor: AppTheme.cardBgLight,
            child: Container(
              width: 80,
              margin: const EdgeInsets.only(right: 12),
              child: Column(
                children: [
                  Container(
                    width: 52,
                    height: 52,
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(AppTheme.radiusMedium),
                    ),
                  ),
                  const SizedBox(height: 6),
                  Container(height: 10, width: 50, color: Colors.white),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _buildProductShimmer() {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 20),
      child: GridView.builder(
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: 2,
          childAspectRatio: 0.7,
          crossAxisSpacing: 12,
          mainAxisSpacing: 12,
        ),
        itemCount: 4,
        itemBuilder: (context, index) {
          return Shimmer.fromColors(
            baseColor: AppTheme.cardBg,
            highlightColor: AppTheme.cardBgLight,
            child: Container(
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(AppTheme.radiusMedium),
              ),
            ),
          );
        },
      ),
    );
  }
}

// Search Results Screen
class _SearchResultsScreen extends StatefulWidget {
  final String? query;
  final int? categoryId;
  final String? categoryName;

  const _SearchResultsScreen({this.query, this.categoryId, this.categoryName});

  @override
  State<_SearchResultsScreen> createState() => _SearchResultsScreenState();
}

class _SearchResultsScreenState extends State<_SearchResultsScreen> {
  List<Product> _products = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadProducts();
  }

  Future<void> _loadProducts() async {
    setState(() => _isLoading = true);
    try {
      final params = <String, String>{};
      if (widget.query != null) params['search'] = widget.query!;
      if (widget.categoryId != null) params['category_id'] = widget.categoryId.toString();
      params['per_page'] = '50';

      final response = await ApiService.get(ApiConfig.customerProducts, queryParams: params);
      final data = response['data']['data'] as List;

      setState(() {
        _products = data.map((e) => Product.fromJson(e)).toList();
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final title = widget.categoryName ?? 'Hasil: "${widget.query}"';
    return Scaffold(
      backgroundColor: AppTheme.primaryBg,
      appBar: AppBar(
        title: Text(title),
        backgroundColor: AppTheme.primaryDark,
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator(color: AppTheme.accentPurple))
          : _products.isEmpty
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const Icon(Icons.search_off, size: 60, color: AppTheme.textMuted),
                      const SizedBox(height: 12),
                      Text('Produk tidak ditemukan', style: AppTheme.bodyMedium),
                    ],
                  ),
                )
              : GridView.builder(
                  padding: const EdgeInsets.all(16),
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
    );
  }
}
