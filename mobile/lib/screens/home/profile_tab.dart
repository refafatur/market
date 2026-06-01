import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../config/app_theme.dart';
import '../../providers/auth_provider.dart';

class ProfileTab extends StatelessWidget {
  const ProfileTab({super.key});

  @override
  Widget build(BuildContext context) {
    final authProvider = Provider.of<AuthProvider>(context);
    final user = authProvider.user;

    return Scaffold(
      backgroundColor: AppTheme.primaryBg,
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Column(
            children: [
              const SizedBox(height: 20),
              // Profile Avatar
              Container(
                width: 100,
                height: 100,
                decoration: BoxDecoration(
                  gradient: AppTheme.primaryGradient,
                  borderRadius: BorderRadius.circular(50),
                  boxShadow: [
                    BoxShadow(
                      color: AppTheme.accentPurple.withOpacity(0.3),
                      blurRadius: 20,
                      spreadRadius: 2,
                    ),
                  ],
                ),
                child: Center(
                  child: Text(
                    user?.name.isNotEmpty == true
                        ? user!.name[0].toUpperCase()
                        : '?',
                    style: AppTheme.headingLarge
                        .copyWith(fontSize: 40, color: Colors.white),
                  ),
                ),
              ),
              const SizedBox(height: 16),

              // User Info
              Text(user?.name ?? 'User', style: AppTheme.headingMedium),
              const SizedBox(height: 4),
              Text(user?.email ?? '', style: AppTheme.bodyMedium),
              const SizedBox(height: 6),
              Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                decoration: BoxDecoration(
                  color: AppTheme.accentPurple.withOpacity(0.15),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(
                  'Customer',
                  style: AppTheme.bodySmall.copyWith(
                      color: AppTheme.accentPurple,
                      fontWeight: FontWeight.w600),
                ),
              ),
              const SizedBox(height: 36),

              // Menu Items
              _buildMenuItem(
                context: context,
                icon: Icons.person_outline,
                title: 'Informasi Akun',
                subtitle: 'Lihat detail akun Anda',
                color: AppTheme.accentBlue,
                onTap: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                        content: Text('Fitur Informasi Akun akan segera hadir'),
                        duration: Duration(seconds: 1)),
                  );
                },
              ),
              _buildMenuItem(
                context: context,
                icon: Icons.receipt_long_outlined,
                title: 'Riwayat Pesanan',
                subtitle: 'Lihat semua pesanan',
                color: AppTheme.accentGreen,
                onTap: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                        content:
                            Text('Fitur Riwayat Pesanan akan segera hadir'),
                        duration: Duration(seconds: 1)),
                  );
                },
              ),
              _buildMenuItem(
                context: context,
                icon: Icons.favorite_outline,
                title: 'Wishlist',
                subtitle: 'Produk yang Anda simpan',
                color: AppTheme.accentPink,
                onTap: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                        content: Text('Fitur Wishlist akan segera hadir'),
                        duration: Duration(seconds: 1)),
                  );
                },
              ),
              _buildMenuItem(
                context: context,
                icon: Icons.settings_outlined,
                title: 'Pengaturan',
                subtitle: 'Atur preferensi Anda',
                color: AppTheme.accentOrange,
                onTap: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                        content: Text('Fitur Pengaturan akan segera hadir'),
                        duration: Duration(seconds: 1)),
                  );
                },
              ),
              _buildMenuItem(
                context: context,
                icon: Icons.help_outline,
                title: 'Bantuan',
                subtitle: 'FAQ dan hubungi kami',
                color: AppTheme.accentCyan,
                onTap: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                        content: Text('Fitur Bantuan akan segera hadir'),
                        duration: Duration(seconds: 1)),
                  );
                },
              ),

              const SizedBox(height: 16),

              // Logout
              SizedBox(
                width: double.infinity,
                child: OutlinedButton.icon(
                  onPressed: () async {
                    final confirm = await showDialog<bool>(
                      context: context,
                      builder: (ctx) => AlertDialog(
                        backgroundColor: AppTheme.cardBg,
                        shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(16)),
                        title: Text('Keluar', style: AppTheme.headingSmall),
                        content: Text('Yakin ingin keluar dari akun?',
                            style: AppTheme.bodyMedium),
                        actions: [
                          TextButton(
                            onPressed: () => Navigator.pop(ctx, false),
                            child: const Text('Batal',
                                style:
                                    TextStyle(color: AppTheme.textSecondary)),
                          ),
                          TextButton(
                            onPressed: () => Navigator.pop(ctx, true),
                            child: const Text('Keluar',
                                style: TextStyle(color: AppTheme.accentRed)),
                          ),
                        ],
                      ),
                    );

                    if (confirm == true) {
                      await authProvider.logout();
                      if (context.mounted) {
                        Navigator.pushReplacementNamed(context, '/login');
                      }
                    }
                  },
                  icon: const Icon(Icons.logout, color: AppTheme.accentRed),
                  label: Text('Keluar',
                      style: AppTheme.labelMedium
                          .copyWith(color: AppTheme.accentRed)),
                  style: OutlinedButton.styleFrom(
                    side: const BorderSide(color: AppTheme.accentRed, width: 1),
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    shape: RoundedRectangleBorder(
                      borderRadius:
                          BorderRadius.circular(AppTheme.radiusMedium),
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 20),

              // App Version
              Text('Market v1.0.0', style: AppTheme.bodySmall),
              const SizedBox(height: 20),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildMenuItem({
    required BuildContext context,
    required IconData icon,
    required String title,
    required String subtitle,
    required Color color,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        margin: const EdgeInsets.only(bottom: 10),
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: AppTheme.cardBg,
          borderRadius: BorderRadius.circular(AppTheme.radiusMedium),
        ),
        child: Row(
          children: [
            Container(
              width: 44,
              height: 44,
              decoration: BoxDecoration(
                color: color.withOpacity(0.12),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(icon, color: color, size: 22),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: AppTheme.labelMedium),
                  const SizedBox(height: 2),
                  Text(subtitle, style: AppTheme.bodySmall),
                ],
              ),
            ),
            const Icon(Icons.arrow_forward_ios,
                size: 16, color: AppTheme.textMuted),
          ],
        ),
      ),
    );
  }
}
