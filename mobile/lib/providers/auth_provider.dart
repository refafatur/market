import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../config/api_config.dart';
import '../models/user.dart';
import '../services/api_service.dart';

class AuthProvider extends ChangeNotifier {
  User? _user;
  String? _token;
  bool _isLoading = false;
  bool _isInitialized = false;

  User? get user => _user;
  String? get token => _token;
  bool get isLoading => _isLoading;
  bool get isLoggedIn => _token != null && _user != null;
  bool get isInitialized => _isInitialized;

  Future<void> init() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      _token = prefs.getString('auth_token');
      final userData = prefs.getString('user_data');

      if (_token != null && userData != null) {
        _user = User.fromJson(jsonDecode(userData));
        // Verify token is still valid
        try {
          await fetchProfile();
        } catch (e) {
          // Token expired or invalid
          await logout();
        }
      }
    } catch (e) {
      _token = null;
      _user = null;
    }
    _isInitialized = true;
    notifyListeners();
  }

  Future<void> login(String email, String password) async {
    _isLoading = true;
    notifyListeners();

    try {
      final response = await ApiService.post(ApiConfig.login, body: {
        'email': email,
        'password': password,
      });

      final data = response['data'];
      _token = data['token'];
      _user = User.fromJson(data['user']);

      // Save to prefs
      await ApiService.setToken(_token!);
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('user_data', jsonEncode(_user!.toJson()));
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> register(String name, String email, String password) async {
    _isLoading = true;
    notifyListeners();

    try {
      final response = await ApiService.post(ApiConfig.register, body: {
        'name': name,
        'email': email,
        'password': password,
        'role': 'customer',
      });

      final data = response['data'];
      _token = data['token'];
      _user = User.fromJson(data['user']);

      // Save to prefs
      await ApiService.setToken(_token!);
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('user_data', jsonEncode(_user!.toJson()));
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> fetchProfile() async {
    final response = await ApiService.get(ApiConfig.profile);
    _user = User.fromJson(response['data']);
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('user_data', jsonEncode(_user!.toJson()));
    notifyListeners();
  }

  Future<void> logout() async {
    try {
      await ApiService.post(ApiConfig.logout);
    } catch (_) {}

    _token = null;
    _user = null;
    await ApiService.removeToken();
    notifyListeners();
  }
}
