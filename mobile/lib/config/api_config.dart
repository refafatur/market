class ApiConfig {
  // Use this for your actual machine IP when testing on a real Android device
  // Get your machine IP using: ipconfig (Windows) or ifconfig (Mac/Linux)
  // Example: static const String deviceIp = '192.168.x.x';
  static const String deviceIp =
      '10.0.2.2'; // Change this to your machine IP for physical devices

  static const String baseUrl = 'http://$deviceIp:8000/api';
  static const String webBaseUrl = 'http://localhost:8000/api';
  static const String storageUrl = 'http://$deviceIp:8000/storage';
  static const String webStorageUrl = 'http://localhost:8000/storage';

  // Customer endpoints
  static const String login = '/auth/login';
  static const String register = '/auth/register';
  static const String logout = '/auth/logout';
  static const String profile = '/auth/profile';
  static const String customerProducts = '/customer/products';
  static const String featuredProducts = '/customer/products/featured';
  static const String customerCategories = '/customer/categories';
  static const String customerOrders = '/customer/orders';
}
