<?php
require 'vendor/autoload.php';

$app = require 'bootstrap/app.php';
$kernel = $app->make('Illuminate\Contracts\Http\Kernel');
$kernel->handle($request = Illuminate\Http\Request::capture());

$users = \App\Models\User::all(['id', 'name', 'email', 'is_active', 'role']);
echo json_encode($users, JSON_PRETTY_PRINT);
