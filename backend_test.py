#!/usr/bin/env python3
"""
Backend API Testing for Al-Fotyan Trading Store
Tests all CRUD operations, authentication, and data persistence
"""

import requests
import sys
import json
from datetime import datetime

class AlFotyanAPITester:
    def __init__(self, base_url="https://alfawzan-electronics.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.created_resources = {
            'users': [],
            'categories': [],
            'products': []
        }

    def log_test(self, name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {name}")
        if details:
            print(f"    {details}")
        
        if success:
            self.tests_passed += 1
        else:
            self.failed_tests.append(f"{name}: {details}")

    def make_request(self, method, endpoint, data=None, files=None, expected_status=200):
        """Make HTTP request with proper headers"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'
        
        if files:
            headers.pop('Content-Type', None)  # Let requests set it for multipart

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                if files:
                    response = requests.post(url, headers=headers, files=files, timeout=30)
                else:
                    response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)
            else:
                return False, f"Unsupported method: {method}"

            success = response.status_code == expected_status
            response_data = {}
            
            try:
                response_data = response.json()
            except:
                response_data = {"text": response.text}

            return success, response_data, response.status_code

        except requests.exceptions.RequestException as e:
            return False, f"Request failed: {str(e)}", 0

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, data, status = self.make_request('GET', '')
        expected_message = "مرحباً بكم في محلات الفوتيان للتجارة والتوكيلات"
        
        if success and data.get('message') == expected_message:
            self.log_test("Root endpoint", True, f"Status: {status}")
            return True
        else:
            self.log_test("Root endpoint", False, f"Status: {status}, Data: {data}")
            return False

    def test_seed_data(self):
        """Test seeding default data"""
        success, data, status = self.make_request('POST', 'seed')
        
        if success:
            self.log_test("Seed default data", True, f"Status: {status}")
            return True
        else:
            self.log_test("Seed default data", False, f"Status: {status}, Data: {data}")
            return False

    def test_login(self):
        """Test admin login"""
        login_data = {
            "username": "admin",
            "password": "admin123"
        }
        
        success, data, status = self.make_request('POST', 'auth/login', login_data)
        
        if success and 'access_token' in data:
            self.token = data['access_token']
            user_info = data.get('user', {})
            self.log_test("Admin login", True, f"User: {user_info.get('full_name')}, Role: {user_info.get('role')}")
            return True
        else:
            self.log_test("Admin login", False, f"Status: {status}, Data: {data}")
            return False

    def test_get_me(self):
        """Test getting current user info"""
        if not self.token:
            self.log_test("Get current user", False, "No token available")
            return False
            
        success, data, status = self.make_request('GET', 'auth/me')
        
        if success and data.get('username') == 'admin':
            self.log_test("Get current user", True, f"Username: {data.get('username')}")
            return True
        else:
            self.log_test("Get current user", False, f"Status: {status}, Data: {data}")
            return False

    def test_get_categories(self):
        """Test getting categories"""
        success, data, status = self.make_request('GET', 'categories')
        
        if success and isinstance(data, list):
            categories_found = len(data)
            expected_categories = ['الإلكترونيات', 'الكهربائيات', 'مواد البناء']
            found_names = [cat.get('name_ar', '') for cat in data]
            
            all_found = all(name in found_names for name in expected_categories)
            
            if all_found:
                self.log_test("Get categories", True, f"Found {categories_found} categories including all expected ones")
                return True, data
            else:
                self.log_test("Get categories", False, f"Missing expected categories. Found: {found_names}")
                return False, data
        else:
            self.log_test("Get categories", False, f"Status: {status}, Data: {data}")
            return False, []

    def test_create_category(self):
        """Test creating a new category"""
        if not self.token:
            self.log_test("Create category", False, "No token available")
            return False, None
            
        category_data = {
            "name": "test_category",
            "name_ar": "قسم تجريبي",
            "description": "قسم للاختبار",
            "icon": "Smartphone",
            "image_url": ""
        }
        
        success, data, status = self.make_request('POST', 'categories', category_data, expected_status=200)
        
        if success and data.get('name_ar') == category_data['name_ar']:
            category_id = data.get('id')
            self.created_resources['categories'].append(category_id)
            self.log_test("Create category", True, f"Created category: {data.get('name_ar')}")
            return True, data
        else:
            self.log_test("Create category", False, f"Status: {status}, Data: {data}")
            return False, None

    def test_get_products(self):
        """Test getting products"""
        success, data, status = self.make_request('GET', 'products')
        
        if success and isinstance(data, list):
            self.log_test("Get products", True, f"Found {len(data)} products")
            return True, data
        else:
            self.log_test("Get products", False, f"Status: {status}, Data: {data}")
            return False, []

    def test_create_product(self, category_id):
        """Test creating a new product"""
        if not self.token or not category_id:
            self.log_test("Create product", False, "No token or category_id available")
            return False, None
            
        product_data = {
            "name": "test_product",
            "name_ar": "منتج تجريبي",
            "description": "منتج للاختبار",
            "price": 100.0,
            "category_id": category_id,
            "image_url": "",
            "stock": 10,
            "is_active": True
        }
        
        success, data, status = self.make_request('POST', 'products', product_data, expected_status=200)
        
        if success and data.get('name_ar') == product_data['name_ar']:
            product_id = data.get('id')
            self.created_resources['products'].append(product_id)
            self.log_test("Create product", True, f"Created product: {data.get('name_ar')}")
            return True, data
        else:
            self.log_test("Create product", False, f"Status: {status}, Data: {data}")
            return False, None

    def test_create_user(self):
        """Test creating a new user"""
        if not self.token:
            self.log_test("Create user", False, "No token available")
            return False, None
            
        user_data = {
            "username": "test_employee",
            "full_name": "موظف تجريبي",
            "password": "test123",
            "role": "employee"
        }
        
        success, data, status = self.make_request('POST', 'users', user_data, expected_status=200)
        
        if success and data.get('username') == user_data['username']:
            user_id = data.get('id')
            self.created_resources['users'].append(user_id)
            self.log_test("Create user", True, f"Created user: {data.get('full_name')}")
            return True, data
        else:
            self.log_test("Create user", False, f"Status: {status}, Data: {data}")
            return False, None

    def test_get_users(self):
        """Test getting users list"""
        if not self.token:
            self.log_test("Get users", False, "No token available")
            return False
            
        success, data, status = self.make_request('GET', 'users')
        
        if success and isinstance(data, list):
            self.log_test("Get users", True, f"Found {len(data)} users")
            return True
        else:
            self.log_test("Get users", False, f"Status: {status}, Data: {data}")
            return False

    def test_get_stats(self):
        """Test getting dashboard stats"""
        if not self.token:
            self.log_test("Get stats", False, "No token available")
            return False
            
        success, data, status = self.make_request('GET', 'stats')
        
        if success and 'products_count' in data and 'categories_count' in data and 'users_count' in data:
            self.log_test("Get stats", True, f"Products: {data['products_count']}, Categories: {data['categories_count']}, Users: {data['users_count']}")
            return True
        else:
            self.log_test("Get stats", False, f"Status: {status}, Data: {data}")
            return False

    def test_update_product(self, product_id):
        """Test updating a product"""
        if not self.token or not product_id:
            self.log_test("Update product", False, "No token or product_id available")
            return False
            
        update_data = {
            "price": 150.0,
            "stock": 20
        }
        
        success, data, status = self.make_request('PUT', f'products/{product_id}', update_data)
        
        if success and data.get('price') == update_data['price']:
            self.log_test("Update product", True, f"Updated price to {data.get('price')}")
            return True
        else:
            self.log_test("Update product", False, f"Status: {status}, Data: {data}")
            return False

    def test_delete_product(self, product_id):
        """Test deleting a product"""
        if not self.token or not product_id:
            self.log_test("Delete product", False, "No token or product_id available")
            return False
            
        success, data, status = self.make_request('DELETE', f'products/{product_id}')
        
        if success:
            self.log_test("Delete product", True, "Product deleted successfully")
            return True
        else:
            self.log_test("Delete product", False, f"Status: {status}, Data: {data}")
            return False

    def cleanup_resources(self):
        """Clean up created test resources"""
        print("\n🧹 Cleaning up test resources...")
        
        # Delete test products
        for product_id in self.created_resources['products']:
            success, _, _ = self.make_request('DELETE', f'products/{product_id}')
            if success:
                print(f"   Deleted product: {product_id}")
        
        # Delete test categories
        for category_id in self.created_resources['categories']:
            success, _, _ = self.make_request('DELETE', f'categories/{category_id}')
            if success:
                print(f"   Deleted category: {category_id}")
        
        # Delete test users
        for user_id in self.created_resources['users']:
            success, _, _ = self.make_request('DELETE', f'users/{user_id}')
            if success:
                print(f"   Deleted user: {user_id}")

    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting Al-Fotyan Trading Store Backend API Tests")
        print(f"📡 Testing API at: {self.base_url}")
        print("=" * 60)
        
        # Basic connectivity tests
        if not self.test_root_endpoint():
            print("❌ Cannot connect to API. Stopping tests.")
            return False
        
        # Seed data
        self.test_seed_data()
        
        # Authentication tests
        if not self.test_login():
            print("❌ Login failed. Cannot continue with authenticated tests.")
            return False
        
        self.test_get_me()
        
        # Categories tests
        categories_success, categories = self.test_get_categories()
        category_created, new_category = self.test_create_category()
        
        # Products tests
        self.test_get_products()
        
        # Create product using existing or new category
        category_id = None
        if categories:
            category_id = categories[0].get('id')
        elif new_category:
            category_id = new_category.get('id')
        
        product_created = False
        product_id = None
        if category_id:
            product_created, product_data = self.test_create_product(category_id)
            if product_data:
                product_id = product_data.get('id')
        
        # Product CRUD tests
        if product_id:
            self.test_update_product(product_id)
            # Don't delete immediately, we'll clean up later
        
        # User management tests
        self.test_create_user()
        self.test_get_users()
        
        # Stats test
        self.test_get_stats()
        
        # Cleanup
        self.cleanup_resources()
        
        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.failed_tests:
            print("\n❌ Failed Tests:")
            for failure in self.failed_tests:
                print(f"   - {failure}")
        
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"✨ Success Rate: {success_rate:.1f}%")
        
        return self.tests_passed == self.tests_run

def main():
    """Main test execution"""
    tester = AlFotyanAPITester()
    
    try:
        success = tester.run_all_tests()
        return 0 if success else 1
    except KeyboardInterrupt:
        print("\n⚠️  Tests interrupted by user")
        return 1
    except Exception as e:
        print(f"\n💥 Unexpected error: {str(e)}")
        return 1

if __name__ == "__main__":
    sys.exit(main())